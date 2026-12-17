import type { BusinessCardData, Language, SavedDraft } from '../types/card';

const ACTIVE_CARD_KEY = 'monogram.activeCard.v1';
const SAVED_DRAFTS_KEY = 'monogram.savedDrafts.v1';
const LANGUAGE_KEY = 'monogram.language.v1';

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
