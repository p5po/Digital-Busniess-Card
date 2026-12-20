import LZString from 'lz-string';
import type {
  AvatarShape,
  BusinessCardData,
  CardThemeId,
  CustomColors,
  Language,
} from '../types/card';
import { generatePassId } from './i18n';
import { isValidThemeId } from './themes';
import { normalizeHex } from './colors';

interface CompactCardPayload {
  v: 1;
  id?: string;
  n: string;
  j: string;
  c?: string;
  p: string;
  e: string;
  b?: string;
  ph?: string;
  lg?: string;
  sh?: AvatarShape;
  th?: CardThemeId;
  cc?: {
    p?: string;
    s?: string;
    a?: string;
  };
  bg?: string;
  l?: Language;
  s?: {
    li?: string;
    x?: string;
    ig?: string;
    wa?: string;
    wb?: string;
  };
}

function toUrlSafeBase64(base64: string): string {
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromUrlSafeBase64(token: string): string {
  let out = token.replace(/-/g, '+').replace(/_/g, '/');
  while (out.length % 4 !== 0) {
    out += '=';
  }
  return out;
}

export function encodeCardToken(
  card: BusinessCardData,
  lang: Language,
  includeMedia = true,
): string {
  const payload: CompactCardPayload = {
    v: 1,
    id: card.id,
    n: card.fullName.trim(),
    j: card.jobTitle.trim(),
    p: card.phone.trim(),
    e: card.email.trim(),
    sh: card.avatarShape,
    th: card.theme,
    l: lang,
  };

  if (card.companyName.trim()) payload.c = card.companyName.trim();
  if (card.bio.trim()) payload.b = card.bio.trim();
  if (includeMedia && card.photoDataUrl) payload.ph = card.photoDataUrl;
  if (includeMedia && card.logoDataUrl) payload.lg = card.logoDataUrl;

  if (card.customColors) {
    const cc: NonNullable<CompactCardPayload['cc']> = {};
    if (card.customColors.primary) cc.p = card.customColors.primary;
    if (card.customColors.secondary) cc.s = card.customColors.secondary;
    if (card.customColors.accent) cc.a = card.customColors.accent;
    if (Object.keys(cc).length > 0) payload.cc = cc;
  }
  if (card.pageBackground) {
    payload.bg = normalizeHex(card.pageBackground, '#f2f4f7');
  }

  const socials: NonNullable<CompactCardPayload['s']> = {};
  if (card.socials.linkedin.trim()) socials.li = card.socials.linkedin.trim();
  if (card.socials.x.trim()) socials.x = card.socials.x.trim();
  if (card.socials.instagram.trim()) socials.ig = card.socials.instagram.trim();
  if (card.socials.whatsapp.trim()) socials.wa = card.socials.whatsapp.trim();
  if (card.socials.website.trim()) socials.wb = card.socials.website.trim();
  if (Object.keys(socials).length > 0) payload.s = socials;

  const compressed = LZString.compressToBase64(JSON.stringify(payload));
  return toUrlSafeBase64(compressed);
}

export function decodeCardToken(
  token: string,
): { card: BusinessCardData; lang?: Language } | null {
  try {
    const base64 = fromUrlSafeBase64(token.trim());
    const json = LZString.decompressFromBase64(base64);
    if (!json) return null;

    const parsed = JSON.parse(json) as CompactCardPayload;
    if (!parsed || parsed.v !== 1) return null;

    const customColors: CustomColors | undefined = parsed.cc
      ? {
          ...(parsed.cc.p ? { primary: parsed.cc.p } : {}),
          ...(parsed.cc.s ? { secondary: parsed.cc.s } : {}),
          ...(parsed.cc.a ? { accent: parsed.cc.a } : {}),
        }
      : undefined;

    const card: BusinessCardData = {
      id: parsed.id || generatePassId(),
      fullName: parsed.n || '',
      jobTitle: parsed.j || '',
      companyName: parsed.c || '',
      phone: parsed.p || '',
      email: parsed.e || '',
      bio: parsed.b || '',
      photoDataUrl: parsed.ph || '',
      logoDataUrl: parsed.lg || '',
      avatarShape: parsed.sh === 'rounded' ? 'rounded' : 'circle',
      theme: isValidThemeId(parsed.th) ? parsed.th : 'classic-dark',
      ...(customColors && Object.keys(customColors).length > 0 ? { customColors } : {}),
      ...(parsed.bg ? { pageBackground: normalizeHex(parsed.bg, '#f2f4f7') } : {}),
      socials: {
        linkedin: parsed.s?.li || '',
        x: parsed.s?.x || '',
        instagram: parsed.s?.ig || '',
        whatsapp: parsed.s?.wa || '',
        website: parsed.s?.wb || '',
      },
      updatedAt: Date.now(),
    };

    return { card, lang: parsed.l };
  } catch {
    return null;
  }
}

export function buildShareableCardUrl(
  card: BusinessCardData,
  lang: Language,
  options?: { maxLength?: number; appLaunch?: boolean; minimal?: boolean },
): { url: string; mediaTrimmed: boolean } {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';
  const params = new URLSearchParams();
  if (options?.appLaunch) params.set('app', '1');
  if (options?.minimal) params.set('view', 'minimal');
  const qs = params.toString();
  const base = `${origin}${pathname}${qs ? `?${qs}` : ''}`;

  const tokenWithMedia = encodeCardToken(card, lang, true);
  const fullUrl = `${base}#c=${tokenWithMedia}`;

  const limit = options?.maxLength ?? 16000;
  if (fullUrl.length <= limit) {
    return { url: fullUrl, mediaTrimmed: false };
  }

  const tokenNoMedia = encodeCardToken(card, lang, false);
  return { url: `${base}#c=${tokenNoMedia}`, mediaTrimmed: true };
}

export function readLaunchIntentFromLocation(): {
  isAppLaunch: boolean;
  isMinimalRequested: boolean;
} {
  if (typeof window === 'undefined') {
    return { isAppLaunch: false, isMinimalRequested: false };
  }

  const queryParams = new URLSearchParams(window.location.search);
  const hash = window.location.hash.replace(/^#/, '');
  const hashParams = new URLSearchParams(hash);

  const isAppLaunch =
    queryParams.get('app') === '1' || hashParams.get('app') === '1';
  const isMinimalRequested =
    queryParams.get('view') === 'minimal' ||
    hashParams.get('view') === 'minimal' ||
    isAppLaunch;

  return { isAppLaunch, isMinimalRequested };
}

export function readSharedCardFromLocation(): {
  card: BusinessCardData;
  lang?: Language;
} | null {
  if (typeof window === 'undefined') return null;

  const hash = window.location.hash.replace(/^#/, '');
  if (hash) {
    const hashParams = new URLSearchParams(hash);
    const token = hashParams.get('c');
    if (token) return decodeCardToken(token);
  }

  const queryParams = new URLSearchParams(window.location.search);
  const queryToken = queryParams.get('c');
  if (queryToken) return decodeCardToken(queryToken);

  return null;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export async function triggerNativeShare(
  card: BusinessCardData,
  url: string,
): Promise<'shared' | 'copied' | 'cancelled' | 'failed'> {
  const title = card.fullName.trim() || 'Digital Business Card';
  const subtitle = [card.jobTitle.trim(), card.companyName.trim()].filter(Boolean).join(' · ');

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title,
        text: subtitle ? `${title} — ${subtitle}` : title,
        url,
      });
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'cancelled';
      }
    }
  }

  const copied = await copyToClipboard(url);
  return copied ? 'copied' : 'failed';
}
