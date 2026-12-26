import type { BusinessCardData, Language } from '../types/card';
import { buildShareableCardUrl } from './share';
import { resolveCardColors, resolvePageBackground } from './themes';
import { isLightHex } from './colors';

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt: () => Promise<void>;
}

export type InstallPlatform =
  | 'standalone'
  | 'ios-safari'
  | 'ios-other'
  | 'android-chrome'
  | 'desktop-chromium'
  | 'other';

type PwaListener = (state: PwaInstallState) => void;

export interface PwaInstallState {
  canPrompt: boolean;
  isStandalone: boolean;
  isInstalled: boolean;
  platform: InstallPlatform;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let installedInSession = false;
let initialized = false;
let currentManifestBlobUrl: string | null = null;
let detachedManifestLink: HTMLLinkElement | null = null;
const listeners = new Set<PwaListener>();

export function isIosDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent || '';
  const platform = window.navigator.platform || '';
  const maxTouchPoints = window.navigator.maxTouchPoints || 0;
  return /iPad|iPhone|iPod/i.test(ua) || (platform === 'MacIntel' && maxTouchPoints > 1);
}

export function isIosPlatform(platform: InstallPlatform): boolean {
  return platform === 'ios-safari' || platform === 'ios-other';
}

export function isStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  const displayModeStandalone =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(display-mode: standalone)').matches;
  return Boolean(nav.standalone || displayModeStandalone);
}

export function detectInstallPlatform(): InstallPlatform {
  if (isStandaloneMode()) return 'standalone';
  if (typeof window === 'undefined') return 'other';

  const ua = window.navigator.userAgent || '';
  const isIOS = isIosDevice();

  if (isIOS) {
    const isOtherIosBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/i.test(ua);
    const isSafari = /Safari/i.test(ua) && !isOtherIosBrowser;
    return isSafari ? 'ios-safari' : 'ios-other';
  }

  const isAndroid = /Android/i.test(ua);
  if (isAndroid) {
    return 'android-chrome';
  }

  const isChromium = /Chrome|Chromium|Edg/i.test(ua) && !/OPR|Opera/i.test(ua);
  if (isChromium) {
    return 'desktop-chromium';
  }

  return 'other';
}

export function getPwaInstallState(): PwaInstallState {
  return {
    canPrompt: Boolean(deferredPrompt),
    isStandalone: isStandaloneMode(),
    isInstalled: installedInSession || isStandaloneMode(),
    platform: detectInstallPlatform(),
  };
}

function notifyListeners(): void {
  const snapshot = getPwaInstallState();
  listeners.forEach((listener) => listener(snapshot));
}

export function subscribePwaInstallState(listener: PwaListener): () => void {
  listeners.add(listener);
  listener(getPwaInstallState());
  return () => {
    listeners.delete(listener);
  };
}

export function initPwaListeners(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    notifyListeners();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    installedInSession = true;
    notifyListeners();
  });

  if (typeof window.matchMedia === 'function') {
    const mq = window.matchMedia('(display-mode: standalone)');
    const onChange = () => notifyListeners();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
    }
  }
}

export async function promptNativeInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  if (!deferredPrompt) return 'unavailable';
  const promptEvent = deferredPrompt;
  deferredPrompt = null;
  try {
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice.outcome === 'accepted') {
      installedInSession = true;
    }
    notifyListeners();
    return choice.outcome;
  } catch {
    notifyListeners();
    return 'unavailable';
  }
}

export function registerServiceWorker(): void {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  if (import.meta.env.DEV) return;

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then(() => precacheCurrentPageAssets())
      .catch(() => {
        // ignore SW registration failure in unsupported/restricted contexts
      });
  });
}

export function precacheCurrentPageAssets(): void {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  if (import.meta.env.DEV) return;

  try {
    const urls = new Set<string>(['/', '/index.html', '/icon.svg', '/icons/apple-touch-icon.png', '/icons/icon-192.png', '/icons/icon-512.png']);
    const origin = window.location.origin;

    document.querySelectorAll<HTMLScriptElement>('script[src]').forEach((el) => {
      try {
        const parsed = new URL(el.src, origin);
        if (parsed.origin === origin) urls.add(`${parsed.pathname}${parsed.search}`);
      } catch {
        // ignore invalid src
      }
    });

    document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"][href], link[rel="modulepreload"][href]').forEach((el) => {
      try {
        const parsed = new URL(el.href, origin);
        if (parsed.origin === origin) urls.add(`${parsed.pathname}${parsed.search}`);
      } catch {
        // ignore invalid href
      }
    });

    const send = (worker: ServiceWorker | null | undefined) => {
      worker?.postMessage({ type: 'PRECACHE_URLS', urls: Array.from(urls) });
    };

    if (navigator.serviceWorker.controller) {
      send(navigator.serviceWorker.controller);
    } else {
      navigator.serviceWorker.ready
        .then((reg) => send(reg.active || reg.waiting || reg.installing))
        .catch(() => undefined);
    }
  } catch {
    // ignore precache errors
  }
}

export function requestPersistentStorage(): void {
  try {
    if (
      typeof navigator !== 'undefined' &&
      navigator.storage &&
      typeof navigator.storage.persist === 'function'
    ) {
      void navigator.storage.persist().catch(() => false);
    }
  } catch {
    // ignore
  }
}

function ensureMetaTag(name: string): HTMLMetaElement | null {
  if (typeof document === 'undefined') return null;
  let meta = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = name;
    document.head.appendChild(meta);
  }
  return meta;
}

export function updateDocumentThemeColor(hexColor: string): void {
  if (typeof document === 'undefined') return;
  const themeMeta = ensureMetaTag('theme-color');
  if (themeMeta) themeMeta.content = hexColor;

  const statusMeta = ensureMetaTag('apple-mobile-web-app-status-bar-style');
  if (statusMeta) {
    statusMeta.content = isLightHex(hexColor) ? 'default' : 'black-translucent';
  }
}

/**
 * Updates the active web app manifest dynamically so installing from either Android Chrome
 * or desktop Chromium launches straight into this specific card in minimal standalone mode.
 * Icons use absolute origin URLs so Blob manifests resolve cleanly.
 */
export function updateDynamicCardManifest(
  card: BusinessCardData,
  lang: Language,
  options?: { isPublicView?: boolean },
): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  let manifestLink = document.querySelector<HTMLLinkElement>('link#app-manifest, link[rel="manifest"]');
  const hasIdentity = Boolean(card.fullName.trim());
  const pageBg = resolvePageBackground(card);
  const cardColors = resolveCardColors(card);

  const appTitle = hasIdentity
    ? card.fullName.trim().slice(0, 32)
    : lang === 'ar'
      ? 'بطاقتي الرقمية'
      : 'Monogram Card';

  const appleTitle = ensureMetaTag('apple-mobile-web-app-title');
  if (appleTitle) appleTitle.content = appTitle;

  const appleCapable = ensureMetaTag('apple-mobile-web-app-capable');
  if (appleCapable) appleCapable.content = 'yes';

  if (options?.isPublicView) {
    updateDocumentThemeColor(pageBg);
    document.title = hasIdentity ? `${card.fullName.trim()} — Monogram` : 'Monogram — Digital Card';
  } else {
    updateDocumentThemeColor('#0e1116');
    document.title = 'Monogram — Executive Digital Business Card';
  }

  // On iOS Safari, both blob: manifests and a static manifest start_url ("/?app=1") can strip
  // the #c=... card fragment when tapping "Add to Home Screen". Detaching the manifest link
  // while a specific card is active makes iOS fall back to apple-mobile-web-app-* meta tags
  // and bake the exact window.location.href (including #c=...) permanently into the WebClip.
  if (isIosDevice() && hasIdentity) {
    if (currentManifestBlobUrl) {
      URL.revokeObjectURL(currentManifestBlobUrl);
      currentManifestBlobUrl = null;
    }
    if (manifestLink && manifestLink.parentNode) {
      detachedManifestLink = manifestLink;
      manifestLink.parentNode.removeChild(manifestLink);
    }
    return;
  }

  if (!manifestLink && detachedManifestLink) {
    document.head.appendChild(detachedManifestLink);
    manifestLink = detachedManifestLink;
    detachedManifestLink = null;
  }

  if (!manifestLink) return;

  if (!hasIdentity) {
    if (currentManifestBlobUrl) {
      URL.revokeObjectURL(currentManifestBlobUrl);
      currentManifestBlobUrl = null;
    }
    manifestLink.href = '/manifest.webmanifest';
    return;
  }

  const origin = window.location.origin;
  const appUrlResult = buildShareableCardUrl(card, lang, {
    appLaunch: true,
    minimal: true,
    maxLength: 8000,
  });

  const manifest = {
    id: `/?app=1&card=${encodeURIComponent(card.id)}`,
    name: hasIdentity ? `${card.fullName.trim()}${card.companyName.trim() ? ` · ${card.companyName.trim()}` : ''}` : 'Monogram Card',
    short_name: appTitle.slice(0, 16),
    description:
      card.jobTitle.trim() ||
      (lang === 'ar'
        ? 'بطاقة أعمال رقمية مستقلة مع حفظ جهة الاتصال ورمز QR.'
        : 'Standalone digital business card with one-tap contact saving and QR code.'),
    lang,
    dir: lang === 'ar' ? 'rtl' : 'ltr',
    categories: ['business', 'productivity'],
    start_url: appUrlResult.url,
    scope: `${origin}/`,
    display: 'standalone',
    orientation: 'portrait',
    background_color: pageBg,
    theme_color: options?.isPublicView ? pageBg : cardColors.primary,
    icons: [
      {
        src: `${origin}/icons/icon-192.png`,
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: `${origin}/icons/icon-512.png`,
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: `${origin}/icons/icon-maskable-512.png`,
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };

  try {
    const blob = new Blob([JSON.stringify(manifest)], {
      type: 'application/manifest+json',
    });
    const nextUrl = URL.createObjectURL(blob);
    manifestLink.href = nextUrl;
    if (currentManifestBlobUrl) {
      URL.revokeObjectURL(currentManifestBlobUrl);
    }
    currentManifestBlobUrl = nextUrl;
  } catch {
    manifestLink.href = '/manifest.webmanifest';
  }
}
