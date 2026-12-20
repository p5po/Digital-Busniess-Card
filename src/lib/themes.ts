import type { BusinessCardData, CardColorTriad, CardThemeId } from '../types/card';
import {
  buildAdaptivePalette,
  buildOuterPagePalette,
  normalizeHex,
  type AdaptiveSurfacePalette,
  type OuterPagePalette,
} from './colors';

export interface CardThemePreset {
  id: CardThemeId;
  colors: CardColorTriad;
}

export const CARD_THEME_ORDER: CardThemeId[] = [
  'classic-dark',
  'clean-white',
  'corporate-blue',
  'emerald-sovereign',
  'burgundy-exec',
  'warm-sand',
  'slate-graphite',
  'midnight-indigo',
  'forest-olive',
  'espresso-copper',
  'platinum-mist',
  'royal-plum',
  'teal-horizon',
  'crimson-ink',
];

export const CARD_THEME_PRESETS: Record<CardThemeId, CardThemePreset> = {
  'classic-dark': {
    id: 'classic-dark',
    colors: { primary: '#0e1116', secondary: '#181e28', accent: '#e2e8f0' },
  },
  'clean-white': {
    id: 'clean-white',
    colors: { primary: '#ffffff', secondary: '#f1f5f9', accent: '#0f172a' },
  },
  'corporate-blue': {
    id: 'corporate-blue',
    colors: { primary: '#0b2242', secondary: '#12386b', accent: '#60a5fa' },
  },
  'emerald-sovereign': {
    id: 'emerald-sovereign',
    colors: { primary: '#06241c', secondary: '#0d3b2e', accent: '#34d399' },
  },
  'burgundy-exec': {
    id: 'burgundy-exec',
    colors: { primary: '#2b0b15', secondary: '#451222', accent: '#fda4af' },
  },
  'warm-sand': {
    id: 'warm-sand',
    colors: { primary: '#f8f4ec', secondary: '#ece3d3', accent: '#854d0e' },
  },
  'slate-graphite': {
    id: 'slate-graphite',
    colors: { primary: '#1e242c', secondary: '#2c3440', accent: '#94a3b8' },
  },
  'midnight-indigo': {
    id: 'midnight-indigo',
    colors: { primary: '#121338', secondary: '#1e225c', accent: '#a5b4fc' },
  },
  'forest-olive': {
    id: 'forest-olive',
    colors: { primary: '#1c2419', secondary: '#2b3626', accent: '#bef264' },
  },
  'espresso-copper': {
    id: 'espresso-copper',
    colors: { primary: '#201410', secondary: '#34221a', accent: '#f59e0b' },
  },
  'platinum-mist': {
    id: 'platinum-mist',
    colors: { primary: '#eef2f6', secondary: '#dde5ee', accent: '#1e293b' },
  },
  'royal-plum': {
    id: 'royal-plum',
    colors: { primary: '#20112c', secondary: '#341c47', accent: '#d8b4fe' },
  },
  'teal-horizon': {
    id: 'teal-horizon',
    colors: { primary: '#09272e', secondary: '#11404b', accent: '#5eead4' },
  },
  'crimson-ink': {
    id: 'crimson-ink',
    colors: { primary: '#16161a', secondary: '#26262c', accent: '#f87171' },
  },
};

export const QUICK_COLOR_SWATCHES: string[] = [
  '#0e1116',
  '#ffffff',
  '#0b2242',
  '#06241c',
  '#2b0b15',
  '#f8f4ec',
  '#1e242c',
  '#121338',
  '#201410',
  '#3b82f6',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#a855f7',
];

export function isValidThemeId(value: string | undefined): value is CardThemeId {
  return Boolean(value && value in CARD_THEME_PRESETS);
}

export function resolveCardColors(
  card: Pick<BusinessCardData, 'theme' | 'customColors'>,
): CardColorTriad {
  const preset = CARD_THEME_PRESETS[isValidThemeId(card.theme) ? card.theme : 'classic-dark'];
  const custom = card.customColors;
  return {
    primary: custom?.primary ? normalizeHex(custom.primary, preset.colors.primary) : preset.colors.primary,
    secondary: custom?.secondary
      ? normalizeHex(custom.secondary, preset.colors.secondary)
      : preset.colors.secondary,
    accent: custom?.accent ? normalizeHex(custom.accent, preset.colors.accent) : preset.colors.accent,
  };
}

export const DEFAULT_PAGE_BACKGROUND = '#f2f4f7';

export const PAGE_BACKGROUND_SWATCHES: string[] = [
  '#f2f4f7',
  '#ffffff',
  '#ebe6dd',
  '#e4ebf3',
  '#dce8e3',
  '#0b0d12',
  '#111827',
  '#091926',
  '#061c16',
  '#241016',
  '#1d1424',
  '#1f1712',
];

export function resolveCardPalette(
  card: Pick<BusinessCardData, 'theme' | 'customColors'>,
): AdaptiveSurfacePalette {
  return buildAdaptivePalette(resolveCardColors(card));
}

export function resolvePageBackground(
  card: Pick<BusinessCardData, 'pageBackground'>,
): string {
  return card.pageBackground
    ? normalizeHex(card.pageBackground, DEFAULT_PAGE_BACKGROUND)
    : DEFAULT_PAGE_BACKGROUND;
}

export function resolveOuterPagePalette(
  card: Pick<BusinessCardData, 'pageBackground'>,
): OuterPagePalette {
  return buildOuterPagePalette(resolvePageBackground(card));
}
