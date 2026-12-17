import type { BusinessCardData } from '../types/card';
import {
  normalizeInstagram,
  normalizeLinkedIn,
  normalizeUrl,
  normalizeWhatsApp,
  normalizeX,
} from './validation';

function escapeVCardText(input: string): string {
  return input
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function splitNameParts(fullName: string): { first: string; last: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { first: '', last: '' };
  if (parts.length === 1) return { first: parts[0], last: '' };
  return {
    first: parts.slice(0, -1).join(' '),
    last: parts[parts.length - 1],
  };
}

function extractBase64Photo(dataUrl: string): { type: string; base64: string } | null {
  const match = dataUrl.match(/^data:image\/(jpeg|jpg|png|webp);base64,(.+)$/i);
  if (!match) return null;
  const rawType = match[1].toUpperCase();
  const type = rawType === 'JPG' ? 'JPEG' : rawType;
  return { type, base64: match[2] };
}

export interface VCardOptions {
  includePhoto?: boolean;
  cardUrl?: string;
}

/**
 * Generates a standards-compliant vCard 3.0 string tested for iOS Contacts,
 * Android Contacts, macOS Contacts, and Outlook, including UTF-8 Arabic fields.
 */
export function buildVCardString(
  card: BusinessCardData,
  options: VCardOptions = { includePhoto: true },
): string {
  const lines: string[] = ['BEGIN:VCARD', 'VERSION:3.0'];

  const fullName = card.fullName.trim();
  const { first, last } = splitNameParts(fullName);

  lines.push(`N;CHARSET=UTF-8:${escapeVCardText(last)};${escapeVCardText(first)};;;`);
  lines.push(`FN;CHARSET=UTF-8:${escapeVCardText(fullName)}`);

  if (card.companyName.trim()) {
    lines.push(`ORG;CHARSET=UTF-8:${escapeVCardText(card.companyName.trim())}`);
  }
  if (card.jobTitle.trim()) {
    lines.push(`TITLE;CHARSET=UTF-8:${escapeVCardText(card.jobTitle.trim())}`);
  }
  if (card.phone.trim()) {
    lines.push(`TEL;TYPE=CELL,VOICE:${card.phone.trim()}`);
  }
  if (card.email.trim()) {
    lines.push(`EMAIL;TYPE=INTERNET,WORK:${card.email.trim()}`);
  }

  const website = normalizeUrl(card.socials.website);
  if (website) {
    lines.push(`URL;TYPE=WORK:${website}`);
  }

  const linkedin = normalizeLinkedIn(card.socials.linkedin);
  if (linkedin) {
    lines.push(`URL;TYPE=LinkedIn:${linkedin}`);
    lines.push(`X-SOCIALPROFILE;TYPE=linkedin:${linkedin}`);
  }

  const xUrl = normalizeX(card.socials.x);
  if (xUrl) {
    lines.push(`URL;TYPE=X:${xUrl}`);
    lines.push(`X-SOCIALPROFILE;TYPE=twitter:${xUrl}`);
  }

  const instagram = normalizeInstagram(card.socials.instagram);
  if (instagram) {
    lines.push(`URL;TYPE=Instagram:${instagram}`);
    lines.push(`X-SOCIALPROFILE;TYPE=instagram:${instagram}`);
  }

  const whatsapp = normalizeWhatsApp(card.socials.whatsapp);
  if (whatsapp) {
    lines.push(`URL;TYPE=WhatsApp:${whatsapp}`);
  }

  const noteParts: string[] = [];
  if (card.bio.trim()) noteParts.push(card.bio.trim());
  if (whatsapp) noteParts.push(`WhatsApp: ${whatsapp}`);
  if (options.cardUrl && options.cardUrl.length < 300) {
    noteParts.push(`Digital Card: ${options.cardUrl}`);
  }
  if (noteParts.length > 0) {
    lines.push(`NOTE;CHARSET=UTF-8:${escapeVCardText(noteParts.join(' | '))}`);
  }

  if (options.includePhoto !== false && card.photoDataUrl) {
    const parsed = extractBase64Photo(card.photoDataUrl);
    if (parsed && (parsed.type === 'JPEG' || parsed.type === 'PNG')) {
      lines.push(`PHOTO;ENCODING=b;TYPE=${parsed.type}:${parsed.base64}`);
    }
  }

  lines.push(`REV:${new Date().toISOString()}`);
  lines.push('END:VCARD');

  return lines.join('\r\n');
}

export function downloadVCard(card: BusinessCardData, cardUrl?: string): void {
  const vcf = buildVCardString(card, { includePhoto: true, cardUrl });
  const blob = new Blob([vcf], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const safeFileName = (card.fullName.trim() || 'contact')
    .replace(/[<>:"/\\|?*]+/g, '')
    .replace(/\s+/g, '-')
    .toLowerCase();

  const link = document.createElement('a');
  link.href = url;
  link.download = `${safeFileName}.vcf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
