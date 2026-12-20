import { useCallback, useEffect, useRef, useState } from 'react';

export type MotionPermissionState =
  | 'idle'
  | 'granted'
  | 'denied'
  | 'unsupported'
  | 'not-needed';

interface DeviceOrientationEventConstructorWithPermission {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

function getOrientationConstructor(): DeviceOrientationEventConstructorWithPermission | null {
  if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
    return null;
  }
  return window.DeviceOrientationEvent as unknown as DeviceOrientationEventConstructorWithPermission;
}

export function needsIosMotionPermission(): boolean {
  const ctor = getOrientationConstructor();
  return typeof ctor?.requestPermission === 'function';
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function getScreenAngle(): number {
  if (typeof window === 'undefined') return 0;
  if (typeof window.screen?.orientation?.angle === 'number') {
    return window.screen.orientation.angle;
  }
  const legacy = (window as Window & { orientation?: number }).orientation;
  return typeof legacy === 'number' ? legacy : 0;
}

function isDesktopHoverPointer(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    setReduced(mq.matches);
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    return undefined;
  }, []);

  return reduced;
}

export interface UseCardTiltOptions {
  enabled: boolean;
  maxTiltDeg?: number;
  maxShiftPx?: number;
}

export interface UseCardTiltResult {
  cardRef: React.RefObject<HTMLElement | null>;
  wrapperRef: React.RefObject<HTMLDivElement | null>;
  prefersReducedMotion: boolean;
  permissionState: MotionPermissionState;
  gyroActive: boolean;
  needsPermissionPrompt: boolean;
  requestMotionPermission: () => Promise<MotionPermissionState>;
  resetTilt: () => void;
}

/**
 * Drives physically damped 3D card tilt and specular highlight using:
 * 1. DeviceOrientationEvent (gamma/beta) on mobile devices with neutral baseline
 *    calibration, gentle drift recentering, and explicit iOS requestPermission() trigger.
 * 2. Smooth pointer/hover parallax strictly as a desktop fallback when fine hover
 *    pointers are present and live gyroscope input is inactive.
 * Writes CSS custom properties directly inside requestAnimationFrame (zero per-frame React renders).
 */
export function useCardTilt({
  enabled,
  maxTiltDeg = 8.5,
  maxShiftPx = 5.5,
}: UseCardTiltOptions): UseCardTiltResult {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const [permissionState, setPermissionState] = useState<MotionPermissionState>(() => {
    const ctor = getOrientationConstructor();
    if (!ctor) return 'unsupported';
    return typeof ctor.requestPermission === 'function' ? 'idle' : 'not-needed';
  });

  const [gyroActive, setGyroActive] = useState(false);

  const targetRef = useRef({ nx: 0, ny: 0 });
  const currentRef = useRef({ nx: 0, ny: 0 });
  const baselineRef = useRef<{ beta: number; gamma: number } | null>(null);
  const lastGyroAtRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const active = enabled && !prefersReducedMotion;

  const applyVars = useCallback(
    (nx: number, ny: number) => {
      const el = cardRef.current;
      if (!el) return;
      const rx = clamp(-ny * maxTiltDeg, -maxTiltDeg, maxTiltDeg).toFixed(3);
      const ry = clamp(nx * maxTiltDeg, -maxTiltDeg, maxTiltDeg).toFixed(3);
      const sx = (nx * maxShiftPx).toFixed(2);
      const sy = (ny * maxShiftPx).toFixed(2);
      const gx = (50 + nx * 42).toFixed(2);
      const gy = (50 + ny * 42).toFixed(2);
      const intensity = clamp(Math.hypot(nx, ny), 0, 1);

      el.style.setProperty('--tilt-rx', `${rx}deg`);
      el.style.setProperty('--tilt-ry', `${ry}deg`);
      el.style.setProperty('--tilt-sx', `${sx}px`);
      el.style.setProperty('--tilt-sy', `${sy}px`);
      el.style.setProperty('--glare-x', `${gx}%`);
      el.style.setProperty('--glare-y', `${gy}%`);
      el.style.setProperty('--glare-opacity', (0.04 + intensity * 0.96).toFixed(3));
    },
    [maxTiltDeg, maxShiftPx],
  );

  const resetTilt = useCallback(() => {
    targetRef.current = { nx: 0, ny: 0 };
    currentRef.current = { nx: 0, ny: 0 };
    baselineRef.current = null;
    const el = cardRef.current;
    if (el) {
      el.style.setProperty('--tilt-rx', '0deg');
      el.style.setProperty('--tilt-ry', '0deg');
      el.style.setProperty('--tilt-sx', '0px');
      el.style.setProperty('--tilt-sy', '0px');
      el.style.setProperty('--glare-x', '50%');
      el.style.setProperty('--glare-y', '50%');
      el.style.setProperty('--glare-opacity', '0');
    }
  }, []);

  // Reset cleanly when paused or reduced motion is enabled
  useEffect(() => {
    if (!active) {
      setGyroActive(false);
      resetTilt();
    } else {
      // Recalibrate neutral holding angle whenever motion is turned back on
      baselineRef.current = null;
    }
  }, [active, resetTilt]);

  // Smooth spring-damped animation loop (requestAnimationFrame)
  useEffect(() => {
    if (!active) return;

    let alive = true;
    const step = () => {
      if (!alive) return;
      const cur = currentRef.current;
      const tgt = targetRef.current;
      const easing = 0.13;
      cur.nx += (tgt.nx - cur.nx) * easing;
      cur.ny += (tgt.ny - cur.ny) * easing;

      if (Math.abs(cur.nx) < 0.0008 && Math.abs(tgt.nx) < 0.0008) cur.nx = 0;
      if (Math.abs(cur.ny) < 0.0008 && Math.abs(tgt.ny) < 0.0008) cur.ny = 0;

      applyVars(cur.nx, cur.ny);
      rafRef.current = window.requestAnimationFrame(step);
    };

    rafRef.current = window.requestAnimationFrame(step);
    return () => {
      alive = false;
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [active, applyVars]);

  // Mobile Gyroscope listener (Android attaches automatically; iOS attaches immediately after grant)
  useEffect(() => {
    if (!active) return;
    if (permissionState !== 'granted' && permissionState !== 'not-needed') {
      return;
    }
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      return;
    }

    let heardValidReading = false;

    const handleOrientation = (event: DeviceOrientationEvent) => {
      if (event.beta === null || event.gamma === null) return;
      if (!Number.isFinite(event.beta) || !Number.isFinite(event.gamma)) return;

      const angle = ((getScreenAngle() % 360) + 360) % 360;
      let rawGamma = event.gamma;
      let rawBeta = event.beta;

      if (angle === 90) {
        rawGamma = event.beta;
        rawBeta = -event.gamma;
      } else if (angle === 270) {
        rawGamma = -event.beta;
        rawBeta = event.gamma;
      } else if (angle === 180) {
        rawGamma = -event.gamma;
        rawBeta = -event.beta;
      }

      if (!baselineRef.current) {
        baselineRef.current = { beta: rawBeta, gamma: rawGamma };
      }

      // Very gentle drift recentering so holding the phone tilted stays responsive,
      // while gradually adapting if the viewer shifts posture.
      const base = baselineRef.current;
      base.beta += (rawBeta - base.beta) * 0.002;
      base.gamma += (rawGamma - base.gamma) * 0.002;

      const deltaGamma = rawGamma - base.gamma;
      const deltaBeta = rawBeta - base.beta;

      // Map comfortable ±20° wrist tilt smoothly to [-1, 1] (clamped by maxTiltDeg ±8.5°)
      targetRef.current = {
        nx: clamp(deltaGamma / 20, -1, 1),
        ny: clamp(deltaBeta / 20, -1, 1),
      };

      lastGyroAtRef.current = performance.now();
      if (!heardValidReading) {
        heardValidReading = true;
        setGyroActive(true);
      }
    };

    const handleScreenRotate = () => {
      baselineRef.current = null;
    };

    window.addEventListener('deviceorientation', handleOrientation, { passive: true });
    window.addEventListener('orientationchange', handleScreenRotate, { passive: true });
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
      window.removeEventListener('orientationchange', handleScreenRotate);
    };
  }, [active, permissionState]);

  // Desktop-only pointer/hover fallback (never overrides touch scrolling or live gyroscope)
  useEffect(() => {
    if (!active) return;
    if (!isDesktopHoverPointer()) return;

    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      if (performance.now() - lastGyroAtRef.current < 1500) return;

      const rect = wrapper.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const relX = (event.clientX - rect.left) / rect.width;
      const relY = (event.clientY - rect.top) / rect.height;
      targetRef.current = {
        nx: clamp((relX - 0.5) * 2, -1, 1),
        ny: clamp((relY - 0.5) * 2, -1, 1),
      };
    };

    const onPointerLeave = () => {
      if (performance.now() - lastGyroAtRef.current > 1500) {
        targetRef.current = { nx: 0, ny: 0 };
      }
    };

    wrapper.addEventListener('pointermove', onPointerMove, { passive: true });
    wrapper.addEventListener('pointerleave', onPointerLeave, { passive: true });

    return () => {
      wrapper.removeEventListener('pointermove', onPointerMove);
      wrapper.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [active]);

  const requestMotionPermission = useCallback(async (): Promise<MotionPermissionState> => {
    const ctor = getOrientationConstructor();
    if (!ctor) {
      setPermissionState('unsupported');
      return 'unsupported';
    }

    if (typeof ctor.requestPermission !== 'function') {
      baselineRef.current = null;
      setPermissionState('not-needed');
      return 'not-needed';
    }

    try {
      const result = await ctor.requestPermission();
      const next: MotionPermissionState = result === 'granted' ? 'granted' : 'denied';
      if (next === 'granted') {
        baselineRef.current = null;
      }
      setPermissionState(next);
      return next;
    } catch {
      setPermissionState('denied');
      return 'denied';
    }
  }, []);

  return {
    cardRef,
    wrapperRef,
    prefersReducedMotion,
    permissionState,
    gyroActive,
    needsPermissionPrompt: needsIosMotionPermission() && permissionState === 'idle',
    requestMotionPermission,
    resetTilt,
  };
}
