import type { BusinessCardData, Language, SavedDraft } from '../types/card';

const ACTIVE_CARD_KEY = 'monogram.activeCard.v1';
const SAVED_DRAFTS_KEY = 'monogram.savedDrafts.v1';
const LANGUAGE_KEY = 'monogram.language.v1';
const PINNED_APP_CARD_KEY = 'monogram.pinnedAppCard.v1';
const PINNED_CACHE_NAME = 'monogram-pinned-card-v1';
const PINNED_CACHE_KEY = '/__monogram_pinned_card__.json';
const MOTION_ENABLED_KEY = 'monogram.motionEnabled.v1';

export interface PinnedAppCard {
  card: BusinessCardData;
  lang: Language;
  pinnedAt: number;
}

export function loadSavedLanguage(): Language {
  try {
    const stored = localStorage.getItem(LANGUAGE_KEY);
    if (stored === 'ar' || stored === 'en') return stored;
    if (typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('ar')) {
      return 'ar';
    }
  } catch {
    // ignore storage failures
  }
  return 'en';
}

export function saveLanguage(lang: Language): void {
  try {
    localStorage.setItem(LANGUAGE_KEY, lang);
  } catch {
    // ignore
  }
}

export function loadActiveCard(): BusinessCardData | null {
  try {
    const raw = localStorage.getItem(ACTIVE_CARD_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as BusinessCardData;
  } catch {
    return null;
  }
}

export function saveActiveCard(card: BusinessCardData): void {
  try {
    localStorage.setItem(ACTIVE_CARD_KEY, JSON.stringify(card));
  } catch {
    // ignore quota errors
  }
}

export function loadDrafts(): SavedDraft[] {
  try {
    const raw = localStorage.getItem(SAVED_DRAFTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedDraft[]) : [];
  } catch {
    return [];
  }
}

export function saveDrafts(drafts: SavedDraft[]): void {
  try {
    localStorage.setItem(SAVED_DRAFTS_KEY, JSON.stringify(drafts));
  } catch {
    // ignore
  }
}

export function loadPinnedAppCard(): PinnedAppCard | null {
  try {
    const raw = localStorage.getItem(PINNED_APP_CARD_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PinnedAppCard;
    if (!parsed?.card || typeof parsed.card !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

async function writePinnedCardCache(payload: PinnedAppCard): Promise<void> {
  if (typeof window === 'undefined' || !('caches' in window)) return;
  try {
    const cache = await window.caches.open(PINNED_CACHE_NAME);
    const response = new Response(JSON.stringify(payload), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'max-age=31536000, immutable',
      },
    });
    await cache.put(PINNED_CACHE_KEY, response);
  } catch {
    // ignore Cache API errors in restricted contexts
  }
}

export async function loadPinnedAppCardAsync(): Promise<PinnedAppCard | null> {
  const local = loadPinnedAppCard();
  if (local) return local;

  if (typeof window === 'undefined' || !('caches' in window)) return null;
  try {
    const cache = await window.caches.open(PINNED_CACHE_NAME);
    const response = await cache.match(PINNED_CACHE_KEY);
    if (!response) return null;
    const parsed = (await response.json()) as PinnedAppCard;
    if (!parsed?.card || typeof parsed.card !== 'object') return null;

    // Re-mirror into localStorage when restored from durable Cache Storage
    try {
      localStorage.setItem(PINNED_APP_CARD_KEY, JSON.stringify(parsed));
    } catch {
      // ignore quota errors
    }
    return parsed;
  } catch {
    return null;
  }
}

export function savePinnedAppCard(card: BusinessCardData, lang: Language): void {
  const payload: PinnedAppCard = {
    card,
    lang,
    pinnedAt: Date.now(),
  };
  try {
    localStorage.setItem(PINNED_APP_CARD_KEY, JSON.stringify(payload));
  } catch {
    // ignore quota errors
  }

  // Persist durably in Cache Storage (exempt from SW shell cleanup and handles larger photos)
  void writePinnedCardCache(payload);

  // Ask the browser to treat storage as persistent where supported (iOS 15.2+ / Safari / Chromium)
  try {
    if (typeof navigator !== 'undefined' && navigator.storage && typeof navigator.storage.persist === 'function') {
      void navigator.storage.persist().catch(() => false);
    }
  } catch {
    // ignore
  }
}

export function clearPinnedAppCard(): void {
  try {
    localStorage.removeItem(PINNED_APP_CARD_KEY);
  } catch {
    // ignore
  }
  if (typeof window !== 'undefined' && 'caches' in window) {
    void window.caches
      .open(PINNED_CACHE_NAME)
      .then((cache) => cache.delete(PINNED_CACHE_KEY))
      .catch(() => undefined);
  }
}

export function loadMotionEnabled(): boolean {
  try {
    const stored = localStorage.getItem(MOTION_ENABLED_KEY);
    if (stored === '0') return false;
    if (stored === '1') return true;
  } catch {
    // ignore
  }
  return true;
}

export function saveMotionEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(MOTION_ENABLED_KEY, enabled ? '1' : '0');
  } catch {
    // ignore
  }
}
