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
}

/**
 * Drives subtle, physically damped 3D card tilt and glare using:
 * 1. DeviceOrientationEvent (gamma/beta) on mobile devices with baseline calibration
 *    and explicit iOS requestPermission() trigger.
 * 2. Smooth pointer/hover parallax fallback on desktop or before sensor permission.
 * Updates DOM CSS custom properties directly inside requestAnimationFrame to stay 60fps+
 * with zero per-frame React re-renders.
 */
export function useCardTilt({
  enabled,
  maxTiltDeg = 7.5,
  maxShiftPx = 5,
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
      const rx = (-ny * maxTiltDeg).toFixed(3);
      const ry = (nx * maxTiltDeg).toFixed(3);
      const sx = (nx * maxShiftPx).toFixed(2);
      const sy = (ny * maxShiftPx).toFixed(2);
      const gx = (50 + nx * 38).toFixed(2);
      const gy = (50 + ny * 38).toFixed(2);
      const intensity = clamp(Math.hypot(nx, ny), 0, 1);

      el.style.setProperty('--tilt-rx', `${rx}deg`);
      el.style.setProperty('--tilt-ry', `${ry}deg`);
      el.style.setProperty('--tilt-sx', `${sx}px`);
      el.style.setProperty('--tilt-sy', `${sy}px`);
      el.style.setProperty('--glare-x', `${gx}%`);
      el.style.setProperty('--glare-y', `${gy}%`);
      el.style.setProperty('--glare-opacity', (intensity * 0.22).toFixed(3));
    },
    [maxTiltDeg, maxShiftPx],
  );

  // Reset cleanly when disabled or reduced motion is enabled
  useEffect(() => {
    if (!active) {
      targetRef.current = { nx: 0, ny: 0 };
      currentRef.current = { nx: 0, ny: 0 };
      baselineRef.current = null;
      setGyroActive(false);
      applyVars(0, 0);
    }
  }, [active, applyVars]);

  // Spring-damped animation loop (stops automatically when settled? No — continuous light lerp while active)
  useEffect(() => {
    if (!active) return;

    let alive = true;
    const step = () => {
      if (!alive) return;
      const cur = currentRef.current;
      const tgt = targetRef.current;
      const easing = 0.14;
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

  // DeviceOrientation listener (Android/non-iOS immediately; iOS after explicit grant)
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

      const beta = event.beta;
      const gamma = event.gamma;

      if (!baselineRef.current) {
        baselineRef.current = { beta, gamma };
      }

      // Gentle drift recentering so changing posture gradually re-zeros the card
      const base = baselineRef.current;
      base.beta += (beta - base.beta) * 0.008;
      base.gamma += (gamma - base.gamma) * 0.008;

      const deltaGamma = gamma - base.gamma;
      const deltaBeta = beta - base.beta;

      // Map comfortable ±22° wrist tilt to full normalized range [-1, 1]
      targetRef.current = {
        nx: clamp(deltaGamma / 22, -1, 1),
        ny: clamp(deltaBeta / 22, -1, 1),
      };

      lastGyroAtRef.current = performance.now();
      if (!heardValidReading) {
        heardValidReading = true;
        setGyroActive(true);
      }
    };

    window.addEventListener('deviceorientation', handleOrientation, { passive: true });
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, [active, permissionState]);

  // Graceful pointer / hover fallback on desktop (or when gyro isn't delivering live events)
  useEffect(() => {
    if (!active) return;
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const onPointerMove = (event: PointerEvent) => {
      // If live gyroscope readings arrived within the last 1.2s from touch device, defer to gyro
      if (event.pointerType === 'touch' && performance.now() - lastGyroAtRef.current < 1200) {
        return;
      }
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
      // If gyroscope isn't active, gently settle back to flat
      if (performance.now() - lastGyroAtRef.current > 1200) {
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
  };
}
