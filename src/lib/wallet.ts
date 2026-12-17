import type { BusinessCardData, Language } from '../types/card';
import { hexToRgbCss } from './colors';
import { resolveCardPalette } from './themes';
import { normalizeUrl } from './validation';

export type WalletProvider = 'apple' | 'google';

export interface ApplePassJson {
  formatVersion: 1;
  passTypeIdentifier: string;
  serialNumber: string;
  teamIdentifier: string;
  organizationName: string;
  description: string;
  backgroundColor: string;
  foregroundColor: string;
  labelColor: string;
  generic: {
    primaryFields: Array<{ key: string; label: string; value: string }>;
    secondaryFields: Array<{ key: string; label: string; value: string }>;
    auxiliaryFields: Array<{ key: string; label: string; value: string }>;
    backFields: Array<{ key: string; label: string; value: string }>;
  };
  barcode: {
    message: string;
    format: 'PKBarcodeFormatQR';
    messageEncoding: 'iso-8859-1';
  };
}

export interface GoogleWalletGenericObject {
  id: string;
  classId: string;
  state: 'ACTIVE';
  cardTitle: { defaultValue: { language: string; value: string } };
  header: { defaultValue: { language: string; value: string } };
  subheader?: { defaultValue: { language: string; value: string } };
  hexBackgroundColor: string;
  textModulesData: Array<{ id: string; header: string; body: string }>;
  barcode: { type: 'QR_CODE'; value: string };
}

export interface WalletPassResult {
  mode: 'issued' | 'preview';
  provider: WalletProvider;
  downloadUrl?: string;
  payload: ApplePassJson | GoogleWalletGenericObject;
}

export function buildAppleWalletPassPayload(
  card: BusinessCardData,
  shareUrl: string,
): ApplePassJson {
  const palette = resolveCardPalette(card);
  const bg = hexToRgbCss(palette.colors.primary);
  const fg = palette.isLightSurface ? 'rgb(15, 23, 42)' : 'rgb(248, 250, 252)';
  const label = hexToRgbCss(palette.readableAccentColor);

  return {
    formatVersion: 1,
    passTypeIdentifier: 'pass.com.monogram.businesscard',
    serialNumber: card.id,
    teamIdentifier: 'TEAMID0000',
    organizationName: card.companyName.trim() || 'Monogram',
    description: `${card.fullName.trim() || 'Executive'} Digital Business Card`,
    backgroundColor: bg,
    foregroundColor: fg,
    labelColor: label,
    generic: {
      primaryFields: [
        {
          key: 'name',
          label: card.companyName.trim() ? card.companyName.trim().toUpperCase() : 'CREDENTIAL',
          value: card.fullName.trim(),
        },
      ],
      secondaryFields: [
        {
          key: 'title',
          label: 'POSITION',
          value: card.jobTitle.trim(),
        },
      ],
      auxiliaryFields: [
        {
          key: 'phone',
          label: 'PHONE',
          value: card.phone.trim(),
        },
        {
          key: 'email',
          label: 'EMAIL',
          value: card.email.trim(),
        },
      ],
      backFields: [
        ...(card.bio.trim() ? [{ key: 'bio', label: 'ABOUT', value: card.bio.trim() }] : []),
        ...(card.socials.website.trim()
          ? [{ key: 'website', label: 'WEBSITE', value: normalizeUrl(card.socials.website) }]
          : []),
        { key: 'cardUrl', label: 'DIGITAL CARD', value: shareUrl },
      ],
    },
    barcode: {
      message: shareUrl,
      format: 'PKBarcodeFormatQR',
      messageEncoding: 'iso-8859-1',
    },
  };
}

export function buildGoogleWalletObject(
  card: BusinessCardData,
  shareUrl: string,
  lang: Language,
): GoogleWalletGenericObject {
  const hexBackgroundColor = resolveCardPalette(card).colors.primary;

  return {
    id: `monogram.${card.id}`,
    classId: 'monogram.executive_card_v1',
    state: 'ACTIVE',
    cardTitle: {
      defaultValue: {
        language: lang,
        value: card.companyName.trim() || 'Monogram',
      },
    },
    header: {
      defaultValue: {
        language: lang,
        value: card.fullName.trim(),
      },
    },
    subheader: card.jobTitle.trim()
      ? {
          defaultValue: {
            language: lang,
            value: card.jobTitle.trim(),
          },
        }
      : undefined,
    hexBackgroundColor,
    textModulesData: [
      { id: 'phone', header: 'PHONE', body: card.phone.trim() },
      { id: 'email', header: 'EMAIL', body: card.email.trim() },
      ...(card.bio.trim() ? [{ id: 'bio', header: 'BIO', body: card.bio.trim() }] : []),
    ],
    barcode: {
      type: 'QR_CODE',
      value: shareUrl,
    },
  };
}

/**
 * Wallet integration adapter:
 * When VITE_APPLE_WALLET_ENDPOINT or VITE_GOOGLE_WALLET_ENDPOINT is configured,
 * posts the generated pass payload to the backend signer and returns the signed URL/.pkpass.
 * Otherwise returns a clean client-side preview payload so the UI stays functional without a backend.
 */
export async function requestWalletPass(
  provider: WalletProvider,
  card: BusinessCardData,
  shareUrl: string,
  lang: Language,
): Promise<WalletPassResult> {
  const endpoint =
    provider === 'apple'
      ? import.meta.env.VITE_APPLE_WALLET_ENDPOINT
      : import.meta.env.VITE_GOOGLE_WALLET_ENDPOINT;

  const payload =
    provider === 'apple'
      ? buildAppleWalletPassPayload(card, shareUrl)
      : buildGoogleWalletObject(card, shareUrl, lang);

  if (typeof endpoint === 'string' && endpoint.trim().length > 0) {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider, card, shareUrl, payload }),
    });
    if (response.ok) {
      const data = (await response.json()) as { url?: string };
      if (data.url) {
        return { mode: 'issued', provider, downloadUrl: data.url, payload };
      }
    }
  }

  return {
    mode: 'preview',
    provider,
    payload,
  };
}
