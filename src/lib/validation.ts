import type { BusinessCardData, Language, ValidationErrors } from '../types/card';
import { TRANSLATIONS } from './i18n';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateCard(card: BusinessCardData, lang: Language): ValidationErrors {
  const t = TRANSLATIONS[lang];
  const errors: ValidationErrors = {};

  if (!card.fullName.trim()) {
    errors.fullName = t.validationRequired;
  }
  if (!card.jobTitle.trim()) {
    errors.jobTitle = t.validationRequired;
  }
  if (!card.phone.trim()) {
    errors.phone = t.validationRequired;
  }
  if (!card.email.trim()) {
    errors.email = t.validationRequired;
  } else if (!EMAIL_RE.test(card.email.trim())) {
    errors.email = t.validationEmail;
  }

  return errors;
}

export function isCardValid(card: BusinessCardData, lang: Language): boolean {
  return Object.keys(validateCard(card, lang)).length === 0;
}

export function normalizeUrl(raw: string, baseDomain?: string): string {
  const value = raw.trim();
  if (!value) return '';

  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  if (baseDomain) {
    const cleaned = value
      .replace(/^@/, '')
      .replace(/^https?:\/\/(www\.)?/i, '')
      .replace(new RegExp(`^${baseDomain.replace('.', '\\.')}/?`, 'i'), '');
    return `https://${baseDomain}/${cleaned}`;
  }

  return `https://${value}`;
}

export function normalizeLinkedIn(raw: string): string {
  const value = raw.trim();
  if (!value) return '';
  if (/^https?:\/\//i.test(value)) return value;
  if (/^(www\.)?linkedin\.com/i.test(value)) return `https://${value}`;
  const handle = value.replace(/^@/, '');
  return `https://linkedin.com/in/${handle}`;
}

export function normalizeX(raw: string): string {
  const value = raw.trim();
  if (!value) return '';
  if (/^https?:\/\//i.test(value)) return value;
  if (/^(www\.)?(x|twitter)\.com/i.test(value)) return `https://${value}`;
  const handle = value.replace(/^@/, '');
  return `https://x.com/${handle}`;
}

export function normalizeInstagram(raw: string): string {
  const value = raw.trim();
  if (!value) return '';
  if (/^https?:\/\//i.test(value)) return value;
  if (/^(www\.)?instagram\.com/i.test(value)) return `https://${value}`;
  const handle = value.replace(/^@/, '');
  return `https://instagram.com/${handle}`;
}

export function normalizeWhatsApp(raw: string): string {
  const value = raw.trim();
  if (!value) return '';
  if (/^https?:\/\//i.test(value)) return value;
  if (/^wa\.me\//i.test(value)) return `https://${value}`;

  const digits = value.replace(/[^\d]/g, '');
  if (!digits) return '';
  return `https://wa.me/${digits}`;
}

export function normalizeTelHref(phone: string): string {
  const cleaned = phone.trim().replace(/[^\d+]/g, '');
  return cleaned ? `tel:${cleaned}` : '#';
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'MN';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
