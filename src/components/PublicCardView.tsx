import React from 'react';
import {
  Check,
  Copy,
  Download,
  Languages,
  Maximize2,
  Minimize2,
  Move3d,
  Pencil,
  Plus,
  QrCode,
  Share2,
  Smartphone,
  Wallet,
} from 'lucide-react';
import type { BusinessCardData, Language } from '../types/card';
import { TRANSLATIONS } from '../lib/i18n';
import { resolveOuterPagePalette } from '../lib/themes';
import { useCardTilt } from '../hooks/useCardTilt';
import { BusinessCardPass } from './BusinessCardPass';
import { MonogramMark } from './SocialIcons';

interface PublicCardViewProps {
  card: BusinessCardData;
  lang: Language;
  shareUrl: string;
  isPreviewFromBuilder: boolean;
  showIosSaveBanner?: boolean;
  minimalMode: boolean;
  motionEnabled: boolean;
  copied: boolean;
  onToggleLanguage: () => void;
  onToggleMinimalMode: () => void;
  onToggleMotion: (next: boolean) => void;
  onNotify: (message: string) => void;
  onSaveContact: () => void;
  onShare: () => void;
  onCopyLink: () => void;
  onOpenQr: () => void;
  onOpenWallet: () => void;
  onOpenInstall: () => void;
  onBackToBuilder: () => void;
  onCreateNew: () => void;
}

export const PublicCardView: React.FC<PublicCardViewProps> = ({
  card,
  lang,
  shareUrl,
  isPreviewFromBuilder,
  showIosSaveBanner = false,
  minimalMode,
  motionEnabled,
  copied,
  onToggleLanguage,
  onToggleMinimalMode,
  onToggleMotion,
  onNotify,
  onSaveContact,
  onShare,
  onCopyLink,
  onOpenQr,
  onOpenWallet,
  onOpenInstall,
  onBackToBuilder,
  onCreateNew,
}) => {
  const t = TRANSLATIONS[lang];
  const outer = resolveOuterPagePalette(card);
  const tilt = useCardTilt({ enabled: motionEnabled });

  const surfaceStyle: React.CSSProperties = {
    backgroundColor: outer.surfaceBg,
    borderColor: outer.surfaceBorder,
    color: outer.surfaceText,
  };

  const quietPillStyle: React.CSSProperties = {
    backgroundColor: outer.quietPillBg,
    borderColor: outer.quietPillBorder,
    color: outer.quietPillText,
  };

  const handleMotionClick = async () => {
    if (tilt.prefersReducedMotion) return;

    // On iOS 13+, request DeviceOrientationEvent permission directly from this user tap.
    if (tilt.needsPermissionPrompt) {
      const result = await tilt.requestMotionPermission();
      if (result === 'granted') {
        onToggleMotion(true);
        onNotify(t.motionEnabledToast);
      } else if (result === 'denied') {
        onNotify(t.motionDeniedToast);
      }
      return;
    }

    const next = !motionEnabled;
    if (!next) {
      tilt.resetTilt();
    }
    onToggleMotion(next);
  };

  const motionLabel = tilt.prefersReducedMotion
    ? t.motionReducedLabel
    : tilt.needsPermissionPrompt
      ? t.motionEnableBtn
      : motionEnabled
        ? t.motionOnLabel
        : t.motionOffLabel;

  const motionIsActive =
    !tilt.prefersReducedMotion && motionEnabled && !tilt.needsPermissionPrompt;

  // Clean Data-Only / Minimal Presentation Mode (e.g. installed Home Screen app or preview toggle):
  // Full-viewport centered pass using the card's page background color.
  if (minimalMode) {
    return (
      <div
        style={{ backgroundColor: outer.bg, color: outer.text }}
        className="min-h-[100dvh] w-full flex flex-col items-center justify-center px-4 pt-safe pb-24 transition-colors duration-200"
      >
        <main className="w-full max-w-[420px]">
          <BusinessCardPass
            card={card}
            lang={lang}
            shareUrl={shareUrl}
            onOpenQr={onOpenQr}
            tiltController={tilt}
            minimal
            interactive
          />

          {/* Unobtrusive iOS Safari Motion Permission Trigger */}
          {tilt.needsPermissionPrompt && !tilt.prefersReducedMotion && (
            <div className="mt-3 flex justify-center">
              <button
                type="button"
                onClick={handleMotionClick}
                style={quietPillStyle}
                className="inline-flex items-center gap-1.5 rounded-full border backdrop-blur-md px-3.5 py-1.5 text-xs font-semibold shadow-sm hover:opacity-100 transition-opacity cursor-pointer"
              >
                <Move3d className="w-3.5 h-3.5 shrink-0" />
                <span>{t.motionEnableBtn}</span>
              </button>
            </div>
          )}

          {/* Very subtle "Make your own" pill when opened externally */}
          {!isPreviewFromBuilder && (
            <div className="mt-4 flex justify-center">
              <button
                type="button"
                onClick={onCreateNew}
                style={{ color: outer.mutedText }}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium opacity-70 hover:opacity-100 hover:underline underline-offset-4 transition-opacity cursor-pointer"
              >
                <Plus className="w-3 h-3 shrink-0" />
                <span>{t.publicCreateOwn}</span>
              </button>
            </div>
          )}
        </main>

        {/* Discreet auto-contrasted floating presentation controls */}
        <div className="fixed bottom-4 inset-x-0 z-30 flex justify-center px-4 pb-safe pointer-events-none">
          <div
            style={quietPillStyle}
            className="pointer-events-auto inline-flex items-center gap-1 rounded-full border backdrop-blur-md px-1.5 py-1 shadow-sm opacity-75 hover:opacity-100 focus-within:opacity-100 transition-opacity"
          >
            <button
              type="button"
              onClick={onToggleMinimalMode}
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-semibold hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              <span>{t.minimalExitBtn}</span>
            </button>

            {!tilt.needsPermissionPrompt && (
              <>
                <span
                  style={{ backgroundColor: outer.subtleDivider }}
                  className="h-3.5 w-px"
                  aria-hidden="true"
                />

                <button
                  type="button"
                  onClick={handleMotionClick}
                  disabled={tilt.prefersReducedMotion}
                  aria-pressed={motionIsActive}
                  aria-label={motionLabel}
                  title={motionLabel}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                    tilt.prefersReducedMotion ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                  }`}
                >
                  <Move3d className={`w-3.5 h-3.5 shrink-0 ${motionIsActive ? '' : 'opacity-60'}`} />
                  <span className="hidden sm:inline">{motionLabel}</span>
                </button>
              </>
            )}

            <span
              style={{ backgroundColor: outer.subtleDivider }}
              className="h-3.5 w-px"
              aria-hidden="true"
            />

            <button
              type="button"
              onClick={onToggleLanguage}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer"
            >
              <Languages className="w-3.5 h-3.5" />
              <span>{t.langToggleLabel}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Distraction-free full-view shared card experience (#c= or ?c= scan/link):
  // Zero builder chrome, top edit headers, draft managers, or "Edit a copy" clutter.
  if (!isPreviewFromBuilder) {
    return (
      <div
        style={{ backgroundColor: outer.bg, color: outer.text }}
        className="min-h-[100dvh] w-full flex flex-col transition-colors duration-200"
      >
        {/* Minimal corner controls (no header bar or Monogram chrome) */}
        <div className="w-full max-w-[440px] mx-auto px-4 pt-safe flex items-center justify-end gap-1.5">
          {!tilt.needsPermissionPrompt && (
            <button
              type="button"
              onClick={handleMotionClick}
              disabled={tilt.prefersReducedMotion}
              aria-pressed={motionIsActive}
              aria-label={motionLabel}
              title={motionLabel}
              style={quietPillStyle}
              className={`inline-flex items-center gap-1 rounded-full border backdrop-blur-md px-2.5 py-1.5 text-[11px] font-semibold opacity-75 hover:opacity-100 transition-opacity ${
                tilt.prefersReducedMotion ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer'
              }`}
            >
              <Move3d className={`w-3.5 h-3.5 shrink-0 ${motionIsActive ? '' : 'opacity-60'}`} />
              <span className="hidden sm:inline">{motionLabel}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleLanguage}
            style={quietPillStyle}
            className="inline-flex items-center gap-1 rounded-full border backdrop-blur-md px-2.5 py-1.5 text-[11px] font-semibold opacity-75 hover:opacity-100 transition-opacity cursor-pointer"
          >
            <Languages className="w-3.5 h-3.5 shrink-0" />
            <span>{t.langToggleLabel}</span>
          </button>
        </div>

        {/* Centered Standalone Digital Pass */}
        <main className="flex-1 w-full max-w-[440px] mx-auto px-4 pt-3 pb-28 flex flex-col items-center justify-center">
          <div className="w-full">
            <BusinessCardPass
              card={card}
              lang={lang}
              shareUrl={shareUrl}
              onOpenQr={onOpenQr}
              tiltController={tilt}
              minimal
              interactive
            />

            {/* Unobtrusive iOS Safari Motion Permission Trigger */}
            {tilt.needsPermissionPrompt && !tilt.prefersReducedMotion && (
              <div className="mt-3 flex justify-center">
                <button
                  type="button"
                  onClick={handleMotionClick}
                  style={quietPillStyle}
                  className="inline-flex items-center gap-1.5 rounded-full border backdrop-blur-md px-3.5 py-1.5 text-xs font-semibold shadow-2xs hover:opacity-100 transition-opacity cursor-pointer"
                >
                  <Move3d className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.motionEnableBtn}</span>
                </button>
              </div>
            )}

            {/* Very subtle, unobtrusive footer CTA */}
            <footer className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={onCreateNew}
                style={{
                  color: outer.mutedText,
                  borderColor: outer.subtleDivider,
                }}
                className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium opacity-70 hover:opacity-100 transition-opacity cursor-pointer"
              >
                <Plus className="w-3 h-3 shrink-0" />
                <span>{t.publicCreateOwn}</span>
              </button>
            </footer>
          </div>
        </main>

        {/* Prominent Sticky Bottom "Save to Contacts" Bar */}
        <div
          style={{
            backgroundColor: outer.stickyBarBg,
            borderColor: outer.surfaceBorder,
          }}
          className="fixed bottom-0 inset-x-0 z-30 backdrop-blur-md border-t pb-safe pt-3 px-4"
        >
          <div className="max-w-[440px] mx-auto">
            <button
              type="button"
              onClick={onSaveContact}
              style={{
                backgroundColor: outer.primaryBtnBg,
                color: outer.primaryBtnText,
              }}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl hover:opacity-92 active:opacity-85 py-3.5 px-5 text-sm font-semibold shadow-md transition-opacity cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{t.saveContactBtn}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{ backgroundColor: outer.bg, color: outer.text }}
      className="min-h-[100dvh] flex flex-col transition-colors duration-200"
    >
      {/* Subtle Top Pass Utility Bar with Auto-Contrast */}
      <header className="w-full max-w-[460px] mx-auto px-4 pt-safe pb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <MonogramMark className="w-5 h-5 shrink-0" />
          <span className="text-xs font-semibold tracking-tight truncate">
            {t.appName}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {!tilt.needsPermissionPrompt && (
            <button
              type="button"
              onClick={handleMotionClick}
              disabled={tilt.prefersReducedMotion}
              aria-pressed={motionIsActive}
              aria-label={motionLabel}
              title={motionLabel}
              style={surfaceStyle}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border backdrop-blur-md text-[11px] font-semibold shadow-2xs transition-opacity ${
                tilt.prefersReducedMotion
                  ? 'opacity-50 cursor-not-allowed'
                  : 'hover:opacity-90 cursor-pointer'
              }`}
            >
              <Move3d className={`w-3.5 h-3.5 ${motionIsActive ? '' : 'opacity-60'}`} />
              <span className="hidden sm:inline">{motionLabel}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleMinimalMode}
            aria-label={t.minimalModeBtn}
            title={t.minimalModeHint}
            style={surfaceStyle}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border backdrop-blur-md text-[11px] font-semibold hover:opacity-90 shadow-2xs transition-opacity cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>{t.minimalModeBtn}</span>
          </button>

          <button
            type="button"
            onClick={onOpenQr}
            aria-label={t.qrBtn}
            style={surfaceStyle}
            className="p-2 rounded-xl border backdrop-blur-md hover:opacity-90 shadow-2xs transition-opacity cursor-pointer"
          >
            <QrCode className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleLanguage}
            style={surfaceStyle}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border backdrop-blur-md text-xs font-semibold hover:opacity-90 shadow-2xs transition-opacity cursor-pointer"
          >
            <Languages className="w-3.5 h-3.5" />
            <span>{t.langToggleLabel}</span>
          </button>
        </div>
      </header>

      {/* Main Centered Executive Mobile Card */}
      <main className="flex-1 w-full max-w-[460px] mx-auto px-4 pt-2 pb-36">
        {/* Prominent iPhone Permanent Save Prompt on Preview */}
        {showIosSaveBanner && (
          <div
            style={surfaceStyle}
            className="mb-3 rounded-2xl border backdrop-blur-md p-3.5 shadow-sm flex items-center gap-3"
          >
            <div
              style={{
                backgroundColor: outer.primaryBtnBg,
                color: outer.primaryBtnText,
              }}
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            >
              <Smartphone className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold leading-snug">
                {t.installIosPermanentBannerTitle}
              </div>
              <p
                style={{ color: outer.mutedText }}
                className="text-[11px] leading-snug mt-0.5"
              >
                {t.installIosPermanentBannerDesc}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenInstall}
              style={{
                backgroundColor: outer.primaryBtnBg,
                color: outer.primaryBtnText,
              }}
              className="shrink-0 rounded-xl px-3 py-2 text-[11px] font-semibold hover:opacity-90 active:opacity-85 transition-opacity cursor-pointer"
            >
              {t.installIosPermanentBannerCta}
            </button>
          </div>
        )}

        <BusinessCardPass
          card={card}
          lang={lang}
          shareUrl={shareUrl}
          onOpenQr={onOpenQr}
          tiltController={tilt}
          interactive
        />

        {/* Unobtrusive iOS Safari Motion Permission Trigger */}
        {tilt.needsPermissionPrompt && !tilt.prefersReducedMotion && (
          <div className="mt-3 flex justify-center">
            <button
              type="button"
              onClick={handleMotionClick}
              style={surfaceStyle}
              className="inline-flex items-center gap-1.5 rounded-full border backdrop-blur-md px-3.5 py-1.5 text-xs font-semibold shadow-2xs hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Move3d className="w-3.5 h-3.5 shrink-0" />
              <span>{t.motionEnableBtn}</span>
            </button>
          </div>
        )}

        {/* Secondary Recipient Utilities */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={onShare}
            style={surfaceStyle}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border backdrop-blur-md py-2.5 px-3 text-xs font-semibold hover:opacity-90 shadow-2xs transition-opacity cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5 shrink-0" />
            <span>{t.shareBtn}</span>
          </button>

          <button
            type="button"
            onClick={onCopyLink}
            style={surfaceStyle}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border backdrop-blur-md py-2.5 px-3 text-xs font-semibold hover:opacity-90 shadow-2xs transition-opacity cursor-pointer"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 shrink-0 text-emerald-500" />
            ) : (
              <Copy className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{t.copyLinkBtn}</span>
          </button>

          <button
            type="button"
            onClick={onOpenWallet}
            style={surfaceStyle}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border backdrop-blur-md py-2.5 px-3 text-xs font-semibold hover:opacity-90 shadow-2xs transition-opacity cursor-pointer"
          >
            <Wallet className="w-3.5 h-3.5 shrink-0" />
            <span>{t.walletBtn}</span>
          </button>
        </div>

        {/* Add Card to Home Screen (iOS & Android) */}
        <button
          type="button"
          onClick={onOpenInstall}
          style={surfaceStyle}
          className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-xl border backdrop-blur-md py-2.5 px-3 text-xs font-semibold hover:opacity-90 shadow-2xs transition-opacity cursor-pointer"
        >
          <Smartphone className="w-3.5 h-3.5 shrink-0" />
          <span>{t.installAppBtn}</span>
        </button>

        {/* Back to Builder (preview mode only) */}
        <div
          style={{ color: outer.mutedText }}
          className="mt-6 flex items-center justify-center text-xs"
        >
          <button
            type="button"
            onClick={onBackToBuilder}
            className="inline-flex items-center gap-1.5 font-medium hover:underline underline-offset-4 cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>{t.navEdit}</span>
          </button>
        </div>
      </main>

      {/* Prominent Sticky Bottom "Save to Contacts" Bar */}
      <div
        style={{
          backgroundColor: outer.stickyBarBg,
          borderColor: outer.surfaceBorder,
        }}
        className="fixed bottom-0 inset-x-0 z-30 backdrop-blur-md border-t pb-safe pt-3 px-4"
      >
        <div className="max-w-[460px] mx-auto">
          <button
            type="button"
            onClick={onSaveContact}
            style={{
              backgroundColor: outer.primaryBtnBg,
              color: outer.primaryBtnText,
            }}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl hover:opacity-92 active:opacity-85 py-3.5 px-5 text-sm font-semibold shadow-md transition-opacity cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{t.saveContactBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
