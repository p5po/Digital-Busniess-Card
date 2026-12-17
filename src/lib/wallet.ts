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

export interface WalletSignerStatus {
  reachable: boolean;
  configured: boolean;
  missing: string[];
}

export interface WalletPassResult {
  status: 'issued_file' | 'issued_url' | 'not_configured' | 'unavailable' | 'error';
  provider: WalletProvider;
  downloadUrl?: string;
  missing?: string[];
  errorMessage?: string;
  payload: ApplePassJson | GoogleWalletGenericObject;
}

export function getWalletEndpoint(provider: WalletProvider): string {
  const override =
    provider === 'apple'
      ? import.meta.env.VITE_APPLE_WALLET_ENDPOINT
      : import.meta.env.VITE_GOOGLE_WALLET_ENDPOINT;

  if (typeof override === 'string' && override.trim().length > 0) {
    return override.trim();
  }
  return provider === 'apple' ? '/api/wallet/apple' : '/api/wallet/google';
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
    id: `monogram_${card.id}`,
    classId: 'monogram_executive_v1',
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

export async function checkWalletSignerStatus(
  provider: WalletProvider,
): Promise<WalletSignerStatus> {
  const endpoint = getWalletEndpoint(provider);
  try {
    const res = await fetch(endpoint, { method: 'GET' });
    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes('application/json')) {
      return { reachable: false, configured: false, missing: [] };
    }
    const data = (await res.json()) as { configured?: boolean; missing?: string[] };
    return {
      reachable: true,
      configured: Boolean(data.configured),
      missing: Array.isArray(data.missing) ? data.missing : [],
    };
  } catch {
    return { reachable: false, configured: false, missing: [] };
  }
}

export async function issueWalletPass(
  provider: WalletProvider,
  card: BusinessCardData,
  shareUrl: string,
  lang: Language,
): Promise<WalletPassResult> {
  const endpoint = getWalletEndpoint(provider);
  const payload =
    provider === 'apple'
      ? buildAppleWalletPassPayload(card, shareUrl)
      : buildGoogleWalletObject(card, shareUrl, lang);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider, card, shareUrl, payload }),
    });

    const contentType = response.headers.get('content-type') || '';

    if (response.ok && contentType.includes('application/vnd.apple.pkpass')) {
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const safeName = (card.fullName.trim() || 'monogram-card')
        .replace(/[^a-zA-Z0-9_-]+/g, '-')
        .toLowerCase();
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `${safeName}.pkpass`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
      return { status: 'issued_file', provider, payload };
    }

    if (contentType.includes('application/json')) {
      const data = (await response.json()) as {
        url?: string;
        error?: string;
        missing?: string[];
        message?: string;
      };

      if (response.ok && data.url) {
        window.open(data.url, '_blank', 'noopener,noreferrer');
        return { status: 'issued_url', provider, downloadUrl: data.url, payload };
      }

      if (response.status === 503 && data.error === 'SIGNER_NOT_CONFIGURED') {
        return {
          status: 'not_configured',
          provider,
          missing: data.missing || [],
          payload,
        };
      }

      return {
        status: 'error',
        provider,
        errorMessage: data.message || data.error || 'Wallet pass issuance failed',
        payload,
      };
    }

    return { status: 'unavailable', provider, payload };
  } catch {
    return { status: 'unavailable', provider, payload };
  }
}

export function downloadWalletPayloadJson(
  payload: ApplePassJson | GoogleWalletGenericObject,
  card: BusinessCardData,
  provider: WalletProvider,
): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const safeName = (card.fullName.trim() || 'monogram-card')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .toLowerCase();
  const a = document.createElement('a');
  a.href = url;
  a.download =
    provider === 'apple' ? `${safeName}.pass.json` : `${safeName}.google-wallet.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
