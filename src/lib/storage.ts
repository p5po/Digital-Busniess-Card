import type { BusinessCardData, Language, SavedDraft } from '../types/card';

const ACTIVE_CARD_KEY = 'monogram.activeCard.v1';
const SAVED_DRAFTS_KEY = 'monogram.savedDrafts.v1';
const LANGUAGE_KEY = 'monogram.language.v1';
const PINNED_APP_CARD_KEY = 'monogram.pinnedAppCard.v1';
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

export function savePinnedAppCard(card: BusinessCardData, lang: Language): void {
  try {
    const payload: PinnedAppCard = {
      card,
      lang,
      pinnedAt: Date.now(),
    };
    localStorage.setItem(PINNED_APP_CARD_KEY, JSON.stringify(payload));
  } catch {
    // ignore quota errors
  }
}

export function clearPinnedAppCard(): void {
  try {
    localStorage.removeItem(PINNED_APP_CARD_KEY);
  } catch {
    // ignore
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
