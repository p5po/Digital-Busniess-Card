import type { CardColorTriad } from '../types/card';

export function normalizeHex(input: string, fallback = '#0e1116'): string {
  const cleaned = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const r = cleaned[0];
    const g = cleaned[1];
    const b = cleaned[2];
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toLowerCase()}`;
  }
  return fallback;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const full = normalizeHex(hex);
  const num = parseInt(full.slice(1), 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function hexToRgbCss(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgb(${r}, ${g}, ${b})`;
}

export function hexWithAlpha(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function mixHex(hexA: string, hexB: string, weightB: number): string {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const w = Math.max(0, Math.min(1, weightB));
  const r = Math.round(a.r * (1 - w) + b.r * w);
  const g = Math.round(a.g * (1 - w) + b.g * w);
  const bl = Math.round(a.b * (1 - w) + b.b * w);
  return `#${[r, g, bl].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

function linearizeChannel(channel: number): number {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return (
    0.2126 * linearizeChannel(r) +
    0.7152 * linearizeChannel(g) +
    0.0722 * linearizeChannel(b)
  );
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const lumA = getRelativeLuminance(hexA);
  const lumB = getRelativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

export function isLightHex(hex: string): boolean {
  return getRelativeLuminance(hex) >= 0.36;
}

export interface AdaptiveSurfacePalette {
  colors: CardColorTriad;
  isLightSurface: boolean;
  cardBackgroundStyle: string;
  cardBorderColor: string;
  cardShadow: string;
  grainClass: string;
  topAccentStyle: string;
  headerDividerColor: string;
  headingColor: string;
  subHeadingColor: string;
  mutedColor: string;
  readableAccentColor: string;
  logoBadgeBg: string;
  logoBadgeBorder: string;
  avatarBg: string;
  avatarRingColor: string;
  actionTileBg: string;
  actionTileBorder: string;
  actionTileText: string;
  actionTileAccent: string;
  socialRowBg: string;
  socialRowBorder: string;
  socialRowHeading: string;
  socialRowMuted: string;
  socialRowAccent: string;
  passBadgeBg: string;
  passBadgeBorder: string;
  passBadgeText: string;
  qrStripBg: string;
  qrStripBorder: string;
  qrStripHeading: string;
  qrStripMuted: string;
  qrStripAccent: string;
  primaryButtonBg: string;
  primaryButtonText: string;
}

function getZoneTextTokens(bgHex: string, accentHex: string) {
  const isLight = isLightHex(bgHex);
  const heading = isLight ? '#0f172a' : '#f8fafc';
  const subHeading = isLight ? 'rgba(15, 23, 42, 0.84)' : 'rgba(248, 250, 252, 0.86)';
  const muted = isLight ? 'rgba(15, 23, 42, 0.62)' : 'rgba(248, 250, 252, 0.68)';
  const readableAccent =
    getContrastRatio(accentHex, bgHex) >= 3.2 ? accentHex : heading;

  return { isLight, heading, subHeading, muted, readableAccent };
}

/**
 * Derives a two-zone WCAG-safe executive palette from any 3-color triad:
 * - Primary governs the main card surface & card-body typography.
 * - Secondary governs elevated panels (quick actions, social rows, QR footer strip)
 *   with independent foreground contrast verification so any light/dark pairing stays legible.
 * - Accent governs the top accent bar, micro-badges, and contrast-checked highlights.
 */
export function buildAdaptivePalette(triad: CardColorTriad): AdaptiveSurfacePalette {
  const primary = normalizeHex(triad.primary, '#0e1116');
  const secondary = normalizeHex(triad.secondary, '#181e28');
  const accent = normalizeHex(triad.accent, '#cbd5e1');

  const body = getZoneTextTokens(primary, accent);
  const panel = getZoneTextTokens(secondary, accent);

  // Subtle depth gradient on the card body anchored in Primary (max 22% pull toward Secondary
  // so body contrast against Primary always holds reliably).
  const subtleBottom = mixHex(primary, secondary, 0.22);

  const accentButtonText =
    getContrastRatio(accent, '#ffffff') >= getContrastRatio(accent, '#0f172a')
      ? '#ffffff'
      : '#0f172a';

  return {
    colors: { primary, secondary, accent },
    isLightSurface: body.isLight,
    cardBackgroundStyle: `linear-gradient(165deg, ${primary} 0%, ${subtleBottom} 100%)`,
    cardBorderColor: body.isLight
      ? 'rgba(15, 23, 42, 0.14)'
      : 'rgba(255, 255, 255, 0.15)',
    cardShadow: body.isLight
      ? '0 22px 52px -18px rgba(15, 23, 42, 0.18), 0 1px 2px rgba(15, 23, 42, 0.05)'
      : '0 26px 64px -16px rgba(0, 0, 0, 0.52), 0 1px 0 rgba(255, 255, 255, 0.08) inset',
    grainClass: body.isLight ? 'pass-grain-light' : 'pass-grain',
    topAccentStyle: `linear-gradient(90deg, ${accent} 0%, ${hexWithAlpha(accent, 0.72)} 50%, ${accent} 100%)`,
    headerDividerColor: body.isLight
      ? 'rgba(15, 23, 42, 0.10)'
      : 'rgba(255, 255, 255, 0.12)',
    headingColor: body.heading,
    subHeadingColor: body.subHeading,
    mutedColor: body.muted,
    readableAccentColor: body.readableAccent,
    logoBadgeBg: body.isLight
      ? 'rgba(15, 23, 42, 0.045)'
      : 'rgba(255, 255, 255, 0.09)',
    logoBadgeBorder: body.isLight
      ? 'rgba(15, 23, 42, 0.12)'
      : 'rgba(255, 255, 255, 0.15)',
    avatarBg: secondary,
    avatarRingColor: hexWithAlpha(accent, body.isLight ? 0.65 : 0.75),
    actionTileBg: secondary,
    actionTileBorder: panel.isLight
      ? 'rgba(15, 23, 42, 0.12)'
      : 'rgba(255, 255, 255, 0.14)',
    actionTileText: panel.heading,
    actionTileAccent: panel.readableAccent,
    socialRowBg: secondary,
    socialRowBorder: panel.isLight
      ? 'rgba(15, 23, 42, 0.11)'
      : 'rgba(255, 255, 255, 0.12)',
    socialRowHeading: panel.heading,
    socialRowMuted: panel.muted,
    socialRowAccent: panel.readableAccent,
    passBadgeBg: secondary,
    passBadgeBorder: hexWithAlpha(accent, 0.45),
    passBadgeText: panel.subHeading,
    qrStripBg: secondary,
    qrStripBorder: panel.isLight
      ? 'rgba(15, 23, 42, 0.14)'
      : 'rgba(255, 255, 255, 0.16)',
    qrStripHeading: panel.heading,
    qrStripMuted: panel.muted,
    qrStripAccent: panel.readableAccent,
    primaryButtonBg: accent,
    primaryButtonText: accentButtonText,
  };
}

export interface OuterPagePalette {
  bg: string;
  isLight: boolean;
  text: string;
  mutedText: string;
  subtleDivider: string;
  surfaceBg: string;
  surfaceHoverBg: string;
  surfaceBorder: string;
  surfaceText: string;
  surfaceMutedText: string;
  primaryBtnBg: string;
  primaryBtnText: string;
  stickyBarBg: string;
  quietPillBg: string;
  quietPillBorder: string;
  quietPillText: string;
}

/**
 * Computes WCAG-safe foreground, helper label, button, and bar tokens
 * for any user-selected outer page background color.
 */
export function buildOuterPagePalette(pageBgHex: string): OuterPagePalette {
  const bg = normalizeHex(pageBgHex, '#f2f4f7');
  const darkContrast = getContrastRatio(bg, '#0f172a');
  const lightContrast = getContrastRatio(bg, '#f8fafc');
  const isLight = darkContrast >= lightContrast;

  if (isLight) {
    return {
      bg,
      isLight: true,
      text: '#0f172a',
      mutedText: 'rgba(15, 23, 42, 0.72)',
      subtleDivider: 'rgba(15, 23, 42, 0.16)',
      surfaceBg: 'rgba(255, 255, 255, 0.88)',
      surfaceHoverBg: '#ffffff',
      surfaceBorder: 'rgba(15, 23, 42, 0.14)',
      surfaceText: '#0f172a',
      surfaceMutedText: 'rgba(15, 23, 42, 0.64)',
      primaryBtnBg: '#0f172a',
      primaryBtnText: '#ffffff',
      stickyBarBg: hexWithAlpha(mixHex(bg, '#ffffff', 0.55), 0.86),
      quietPillBg: 'rgba(255, 255, 255, 0.76)',
      quietPillBorder: 'rgba(15, 23, 42, 0.14)',
      quietPillText: '#0f172a',
    };
  }

  return {
    bg,
    isLight: false,
    text: '#f8fafc',
    mutedText: 'rgba(248, 250, 252, 0.78)',
    subtleDivider: 'rgba(255, 255, 255, 0.22)',
    surfaceBg: 'rgba(255, 255, 255, 0.11)',
    surfaceHoverBg: 'rgba(255, 255, 255, 0.18)',
    surfaceBorder: 'rgba(255, 255, 255, 0.18)',
    surfaceText: '#f8fafc',
    surfaceMutedText: 'rgba(248, 250, 252, 0.72)',
    primaryBtnBg: '#f8fafc',
    primaryBtnText: '#0f172a',
    stickyBarBg: hexWithAlpha(mixHex(bg, '#000000', 0.35), 0.82),
    quietPillBg: 'rgba(15, 23, 42, 0.52)',
    quietPillBorder: 'rgba(255, 255, 255, 0.20)',
    quietPillText: '#f8fafc',
  };
}
