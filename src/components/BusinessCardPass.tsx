import React from 'react';
import { ArrowUpRight, Globe, Mail, Maximize2, Phone } from 'lucide-react';
import type { BusinessCardData, Language } from '../types/card';
import { resolveCardPalette } from '../lib/themes';
import { TRANSLATIONS } from '../lib/i18n';
import {
  getInitials,
  normalizeInstagram,
  normalizeLinkedIn,
  normalizeTelHref,
  normalizeUrl,
  normalizeWhatsApp,
  normalizeX,
} from '../lib/validation';
import { InstagramIcon, LinkedInIcon, WhatsAppIcon, XIcon } from './SocialIcons';
import { InlineQrCode } from './InlineQrCode';
import { useCardTilt, type UseCardTiltResult } from '../hooks/useCardTilt';

interface BusinessCardPassProps {
  card: BusinessCardData;
  lang: Language;
  shareUrl: string;
  interactive?: boolean;
  minimal?: boolean;
  tiltEnabled?: boolean;
  tiltController?: UseCardTiltResult;
  onOpenQr?: () => void;
  onSaveContact?: () => void;
  showInlineSaveCta?: boolean;
}

function formatSocialDisplay(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
}

export const BusinessCardPass: React.FC<BusinessCardPassProps> = ({
  card,
  lang,
  shareUrl,
  interactive = true,
  minimal = false,
  tiltEnabled = true,
  tiltController,
  onOpenQr,
  onSaveContact,
  showInlineSaveCta = false,
}) => {
  const internalTilt = useCardTilt({ enabled: !tiltController && tiltEnabled });
  const tilt = tiltController ?? internalTilt;
  const palette = resolveCardPalette(card);
  const t = TRANSLATIONS[lang];

  const hasName = card.fullName.trim().length > 0;
  const hasTitle = card.jobTitle.trim().length > 0;
  const hasCompany = card.companyName.trim().length > 0;
  const hasPhone = card.phone.trim().length > 0;
  const hasEmail = card.email.trim().length > 0;
  const hasBio = card.bio.trim().length > 0;

  const whatsappUrl = normalizeWhatsApp(card.socials.whatsapp);
  const linkedinUrl = normalizeLinkedIn(card.socials.linkedin);
  const xUrl = normalizeX(card.socials.x);
  const instagramUrl = normalizeInstagram(card.socials.instagram);
  const websiteUrl = normalizeUrl(card.socials.website);

  const socialItems = [
    linkedinUrl
      ? {
          key: 'linkedin',
          label: t.linkedinLabel,
          display: formatSocialDisplay(linkedinUrl),
          href: linkedinUrl,
          icon: <LinkedInIcon className="w-4 h-4 shrink-0" />,
        }
      : null,
    xUrl
      ? {
          key: 'x',
          label: t.xLabel,
          display: formatSocialDisplay(xUrl),
          href: xUrl,
          icon: <XIcon className="w-4 h-4 shrink-0" />,
        }
      : null,
    instagramUrl
      ? {
          key: 'instagram',
          label: t.instagramLabel,
          display: formatSocialDisplay(instagramUrl),
          href: instagramUrl,
          icon: <InstagramIcon className="w-4 h-4 shrink-0" />,
        }
      : null,
    websiteUrl
      ? {
          key: 'website',
          label: t.websiteLabel,
          display: formatSocialDisplay(websiteUrl),
          href: websiteUrl,
          icon: <Globe className="w-4 h-4 shrink-0" />,
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  const avatarRadiusClass = card.avatarShape === 'circle' ? 'rounded-full' : 'rounded-2xl';
  const initials = getInitials(card.fullName);

  return (
    <div ref={tilt.wrapperRef} className="card-tilt-stage w-full">
      <article
        ref={tilt.cardRef}
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
        style={{
          background: palette.cardBackgroundStyle,
          borderColor: palette.cardBorderColor,
          boxShadow: palette.cardShadow,
        }}
        className="card-tilt-surface relative w-full overflow-hidden rounded-[26px] border"
      >
        {/* Subtle grain overlay on its own layer */}
        <div
          className={`pointer-events-none absolute inset-0 ${palette.grainClass}`}
          aria-hidden="true"
        />

        {/* Subtle physical sheen following gyroscope or desktop pointer */}
        <div
          className={`card-tilt-glare pointer-events-none absolute inset-0 z-20 ${
            palette.isLightSurface ? 'card-tilt-glare-light' : 'card-tilt-glare-dark'
          }`}
          aria-hidden="true"
        />

        {/* Top Executive Accent Line */}
        <div
          style={{ background: palette.topAccentStyle }}
          className="relative z-10 h-[3px] w-full"
        />

        {/* Pass Header (hidden in clean data-only minimal mode unless company logo/name present) */}
        {!minimal ? (
          <div
            style={{ borderColor: palette.headerDividerColor }}
            className="relative z-10 flex items-center justify-between gap-3 px-6 pt-5 pb-4 border-b"
          >
            <div className="flex items-center gap-3 min-w-0">
              {card.logoDataUrl ? (
                <div
                  style={{
                    backgroundColor: palette.logoBadgeBg,
                    borderColor: palette.logoBadgeBorder,
                  }}
                  className="h-9 max-w-[116px] px-2.5 rounded-lg border flex items-center justify-center overflow-hidden shrink-0"
                >
                  <img
                    src={card.logoDataUrl}
                    alt={card.companyName || 'Company logo'}
                    className="max-h-6 w-auto object-contain"
                  />
                </div>
              ) : null}
              {hasCompany ? (
                <span
                  dir="auto"
                  style={{ color: palette.subHeadingColor }}
                  className="text-xs font-semibold tracking-[0.06em] uppercase truncate"
                >
                  {card.companyName}
                </span>
              ) : !card.logoDataUrl ? (
                <span
                  style={{ color: palette.mutedColor }}
                  className="text-[11px] font-medium tracking-[0.12em] uppercase"
                >
                  {t.appName}
                </span>
              ) : null}
            </div>

            <span
              style={{
                backgroundColor: palette.passBadgeBg,
                borderColor: palette.passBadgeBorder,
                color: palette.passBadgeText,
              }}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-medium tracking-[0.08em] uppercase font-mono-meta"
            >
              <span
                style={{ backgroundColor: palette.colors.accent }}
                className="w-1.5 h-1.5 rounded-full shrink-0"
                aria-hidden="true"
              />
              {card.id}
            </span>
          </div>
        ) : card.logoDataUrl || hasCompany ? (
          <div className="relative z-10 flex items-center gap-3 px-6 pt-5 pb-0">
            {card.logoDataUrl ? (
              <div
                style={{
                  backgroundColor: palette.logoBadgeBg,
                  borderColor: palette.logoBadgeBorder,
                }}
                className="h-8 max-w-[112px] px-2.5 rounded-lg border flex items-center justify-center overflow-hidden shrink-0"
              >
                <img
                  src={card.logoDataUrl}
                  alt={card.companyName || 'Company logo'}
                  className="max-h-5 w-auto object-contain"
                />
              </div>
            ) : null}
            {hasCompany ? (
              <span
                dir="auto"
                style={{ color: palette.mutedColor }}
                className="text-[11.5px] font-semibold tracking-[0.06em] uppercase truncate"
              >
                {card.companyName}
              </span>
            ) : null}
          </div>
        ) : null}

        {/* Main Identity Block */}
        <div className={`relative z-10 px-6 pb-5 ${minimal && !card.logoDataUrl && !hasCompany ? 'pt-6' : 'pt-5'}`}>
          <div className="flex items-center gap-4">
            <div
              style={{
                backgroundColor: palette.avatarBg,
                boxShadow: `0 0 0 1.5px ${palette.avatarRingColor}`,
              }}
              className={`card-tilt-layer relative w-[76px] h-[76px] shrink-0 overflow-hidden flex items-center justify-center ${avatarRadiusClass}`}
            >
            {card.photoDataUrl ? (
              <img
                src={card.photoDataUrl}
                alt={card.fullName || 'Portrait'}
                className="w-full h-full object-cover"
              />
            ) : (
              <span
                style={{ color: palette.socialRowHeading }}
                className="font-display text-xl font-semibold tracking-tight"
              >
                {initials}
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h2
              dir="auto"
              style={{ color: hasName ? palette.headingColor : palette.mutedColor }}
              className="font-display text-[21px] leading-snug font-semibold tracking-[-0.015em] break-words"
            >
              {hasName ? card.fullName : t.emptyNamePreview}
            </h2>
            <p
              dir="auto"
              style={{ color: hasTitle ? palette.subHeadingColor : palette.mutedColor }}
              className="mt-1 text-[14px] leading-snug font-medium break-words"
            >
              {hasTitle ? card.jobTitle : t.emptyTitlePreview}
            </p>
          </div>
        </div>

        {hasBio ? (
          <p
            dir="auto"
            style={{ color: palette.mutedColor }}
            className="mt-4 text-[13.5px] leading-relaxed"
          >
            {card.bio}
          </p>
        ) : !minimal ? (
          <p
            style={{ color: palette.mutedColor }}
            className="mt-4 text-[13px] leading-relaxed opacity-65"
          >
            {t.emptyBioHint}
          </p>
        ) : null}

        {/* Quick Action Row: Call / Email / WhatsApp */}
        <div className={`mt-5 grid gap-2.5 ${whatsappUrl ? 'grid-cols-3' : 'grid-cols-2'}`}>
          <a
            href={interactive && hasPhone ? normalizeTelHref(card.phone) : undefined}
            onClick={!interactive || !hasPhone ? (e) => e.preventDefault() : undefined}
            aria-disabled={!hasPhone}
            style={{
              backgroundColor: palette.actionTileBg,
              borderColor: palette.actionTileBorder,
              color: palette.actionTileText,
            }}
            className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border py-2.5 px-2 transition-opacity hover:opacity-90 ${
              !hasPhone ? 'opacity-45 cursor-default' : ''
            }`}
          >
            <Phone
              className="w-4 h-4"
              strokeWidth={1.75}
              style={{ color: palette.actionTileAccent }}
            />
            <span className="text-[12px] font-medium">{t.callAction}</span>
          </a>

          <a
            href={interactive && hasEmail ? `mailto:${card.email.trim()}` : undefined}
            onClick={!interactive || !hasEmail ? (e) => e.preventDefault() : undefined}
            aria-disabled={!hasEmail}
            style={{
              backgroundColor: palette.actionTileBg,
              borderColor: palette.actionTileBorder,
              color: palette.actionTileText,
            }}
            className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border py-2.5 px-2 transition-opacity hover:opacity-90 ${
              !hasEmail ? 'opacity-45 cursor-default' : ''
            }`}
          >
            <Mail
              className="w-4 h-4"
              strokeWidth={1.75}
              style={{ color: palette.actionTileAccent }}
            />
            <span className="text-[12px] font-medium">{t.emailAction}</span>
          </a>

          {whatsappUrl ? (
            <a
              href={interactive ? whatsappUrl : undefined}
              target={interactive ? '_blank' : undefined}
              rel={interactive ? 'noopener noreferrer' : undefined}
              onClick={!interactive ? (e) => e.preventDefault() : undefined}
              style={{
                backgroundColor: palette.actionTileBg,
                borderColor: palette.actionTileBorder,
                color: palette.actionTileText,
              }}
              className="flex flex-col items-center justify-center gap-1.5 rounded-xl border py-2.5 px-2 transition-opacity hover:opacity-90"
            >
              <span style={{ color: palette.actionTileAccent }}>
                <WhatsAppIcon className="w-4 h-4" />
              </span>
              <span className="text-[12px] font-medium">{t.whatsappAction}</span>
            </a>
          ) : null}
        </div>

        {/* Direct Contact Details */}
        {(hasPhone || hasEmail) && (
          <div
            style={{ borderColor: palette.headerDividerColor }}
            className="mt-4 pt-4 border-t space-y-2"
          >
            {hasPhone && (
              <div className="flex items-center justify-between gap-3 text-[13px]">
                <span style={{ color: palette.mutedColor }} className="shrink-0">
                  {t.callAction}
                </span>
                <span
                  dir="ltr"
                  style={{ color: palette.headingColor }}
                  className="font-mono-meta text-[12.5px] truncate"
                >
                  {card.phone}
                </span>
              </div>
            )}
            {hasEmail && (
              <div className="flex items-center justify-between gap-3 text-[13px]">
                <span style={{ color: palette.mutedColor }} className="shrink-0">
                  {t.emailAction}
                </span>
                <span
                  dir="ltr"
                  style={{ color: palette.headingColor }}
                  className="text-[13px] truncate"
                >
                  {card.email}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Social & Web Links */}
        {socialItems.length > 0 && (
          <div className="mt-4 space-y-2">
            {socialItems.map((item) => (
              <a
                key={item.key}
                href={interactive ? item.href : undefined}
                target={interactive ? '_blank' : undefined}
                rel={interactive ? 'noopener noreferrer' : undefined}
                onClick={!interactive ? (e) => e.preventDefault() : undefined}
                style={{
                  backgroundColor: palette.socialRowBg,
                  borderColor: palette.socialRowBorder,
                }}
                className="group flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-opacity hover:opacity-90"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span style={{ color: palette.socialRowAccent }}>{item.icon}</span>
                  <div className="min-w-0">
                    <div
                      style={{ color: palette.socialRowMuted }}
                      className="text-[11px] font-medium uppercase tracking-wider"
                    >
                      {item.label}
                    </div>
                    <div
                      dir="ltr"
                      style={{ color: palette.socialRowHeading }}
                      className="text-[13px] truncate"
                    >
                      {item.display}
                    </div>
                  </div>
                </div>
                <ArrowUpRight
                  style={{ color: palette.socialRowMuted }}
                  className="w-4 h-4 shrink-0 opacity-60 group-hover:opacity-100 transition-opacity"
                />
              </a>
            ))}
          </div>
        )}

        {showInlineSaveCta && onSaveContact && (
          <button
            type="button"
            onClick={onSaveContact}
            style={{
              backgroundColor: palette.primaryButtonBg,
              color: palette.primaryButtonText,
            }}
            className="mt-5 w-full rounded-xl py-3 px-4 text-[14px] font-semibold transition-opacity hover:opacity-90 cursor-pointer"
          >
            {t.saveContactBtn}
          </button>
        )}
      </div>

      {/* Integrated Pass QR Companion Strip */}
      <div
        style={{
          backgroundColor: palette.qrStripBg,
          borderColor: palette.qrStripBorder,
        }}
        className="relative z-10 border-t border-dashed px-6 py-4"
      >
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span
                style={{ backgroundColor: palette.colors.accent }}
                className="w-1.5 h-1.5 rounded-full shrink-0"
                aria-hidden="true"
              />
              <span
                style={{ color: palette.qrStripAccent }}
                className="text-[10.5px] font-semibold tracking-[0.1em] uppercase"
              >
                {t.qrStripLabel}
              </span>
            </div>
            <div
              dir="auto"
              style={{ color: palette.qrStripHeading }}
              className="mt-1 text-xs font-medium truncate"
            >
              {hasName ? card.fullName : t.emptyNamePreview}
            </div>
            {onOpenQr ? (
              <button
                type="button"
                onClick={onOpenQr}
                style={{ color: palette.qrStripMuted }}
                className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium hover:underline underline-offset-4 cursor-pointer"
              >
                <Maximize2 className="w-3 h-3" />
                <span>{t.qrStripHint}</span>
              </button>
            ) : (
              <div style={{ color: palette.qrStripMuted }} className="mt-1 text-[11px]">
                {card.id}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenQr}
            disabled={!onOpenQr}
            aria-label={t.qrBtn}
            className={`shrink-0 rounded-xl transition-transform ${
              onOpenQr ? 'hover:scale-[1.03] active:scale-[0.98] cursor-pointer' : 'cursor-default'
            }`}
          >
            <InlineQrCode value={shareUrl} size={minimal ? 66 : 74} label={t.qrTitle} />
          </button>
        </div>
      </div>
      </article>
    </div>
  );
};
