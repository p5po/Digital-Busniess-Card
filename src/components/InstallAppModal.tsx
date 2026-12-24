import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  X,
} from 'lucide-react';
import type { BusinessCardData, Language } from '../types/card';
import { TRANSLATIONS } from '../lib/i18n';
import {
  isIosPlatform,
  precacheCurrentPageAssets,
  promptNativeInstall,
  requestPersistentStorage,
  subscribePwaInstallState,
  updateDynamicCardManifest,
  type PwaInstallState,
} from '../lib/pwa';
import { buildShareableCardUrl, copyToClipboard } from '../lib/share';
import { savePinnedAppCard } from '../lib/storage';

interface InstallAppModalProps {
  isOpen: boolean;
  card: BusinessCardData;
  lang: Language;
  isPublicView?: boolean;
  onClose: () => void;
  onInstalled?: () => void;
}

type GuideTab = 'ios' | 'android';

export const InstallAppModal: React.FC<InstallAppModalProps> = ({
  isOpen,
  card,
  lang,
  isPublicView = false,
  onClose,
  onInstalled,
}) => {
  const t = TRANSLATIONS[lang];
  const [pwaState, setPwaState] = useState<PwaInstallState>({
    canPrompt: false,
    isStandalone: false,
    isInstalled: false,
    platform: 'other',
  });
  const [activeTab, setActiveTab] = useState<GuideTab>('android');
  const [copied, setCopied] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [pinnedUrlReady, setPinnedUrlReady] = useState(false);

  const previousUrlRef = useRef<string | null>(null);

  // Use a higher limit for local Home Screen installation so photos & logos
  // stay embedded inside the iOS WebClip #c= URL fragment permanently.
  const appLaunchResult = React.useMemo(
    () =>
      buildShareableCardUrl(card, lang, {
        appLaunch: true,
        minimal: true,
        maxLength: 36000,
      }),
    [card, lang],
  );
  const appLaunchUrl = appLaunchResult.url;

  useEffect(() => {
    return subscribePwaInstallState((state) => {
      setPwaState(state);
      if (isIosPlatform(state.platform)) {
        setActiveTab('ios');
      } else if (state.platform === 'android-chrome') {
        setActiveTab('android');
      }
    });
  }, []);

  // Pin active card locally + Cache Storage, request persistent storage, precache app assets,
  // and update manifest/meta tags so both Android & iOS launch straight into this card forever.
  // Sync the live URL with #c= when in Public View or on iOS (since Safari snapshots location.href),
  // and restore the builder URL when the sheet closes so normal reloads return to the builder.
  useEffect(() => {
    if (!isOpen) return;
    savePinnedAppCard(card, lang);
    requestPersistentStorage();
    precacheCurrentPageAssets();
    updateDynamicCardManifest(card, lang, { isPublicView: true });

    const isIos = isIosPlatform(pwaState.platform);
    if (!isPublicView && !isIos) {
      setPinnedUrlReady(true);
      return;
    }

    if (!isPublicView && previousUrlRef.current === null) {
      previousUrlRef.current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    }

    try {
      const target = new URL(appLaunchUrl);
      const nextRelative = `${target.pathname}${target.search}${target.hash}`;
      window.history.replaceState(null, '', nextRelative);
      setPinnedUrlReady(true);
    } catch {
      setPinnedUrlReady(false);
    }

    return () => {
      if (!isPublicView && previousUrlRef.current !== null) {
        const restoreTo = previousUrlRef.current;
        previousUrlRef.current = null;
        try {
          window.history.replaceState(null, '', restoreTo);
        } catch {
          // ignore
        }
        updateDynamicCardManifest(card, lang, { isPublicView: false });
      }
    };
  }, [isOpen, card, lang, appLaunchUrl, isPublicView, pwaState.platform]);

  if (!isOpen) return null;

  const isIosOther = pwaState.platform === 'ios-other';
  const isDesktop =
    pwaState.platform === 'desktop-chromium' || pwaState.platform === 'other';

  const handleAndroidInstall = async () => {
    setInstalling(true);
    try {
      const result = await promptNativeInstall();
      if (result === 'accepted') {
        onInstalled?.();
      }
    } finally {
      setInstalling(false);
    }
  };

  const handleCopyUrl = async () => {
    const ok = await copyToClipboard(appLaunchUrl);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-modal-title"
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3
                  id="install-modal-title"
                  className="text-base font-semibold text-slate-900 leading-snug"
                >
                  {t.installTitle}
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">{t.installSubtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {/* Card Identity Pill */}
          <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/90 bg-slate-50 px-3.5 py-2.5">
            <div className="min-w-0">
              <div dir="auto" className="text-xs font-semibold text-slate-900 truncate">
                {card.fullName.trim() || t.emptyNamePreview}
              </div>
              <div dir="auto" className="text-[11px] text-slate-500 truncate">
                {card.jobTitle.trim() || t.emptyTitlePreview}
              </div>
            </div>
            <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-slate-900 text-white px-2.5 py-0.5 text-[10px] font-semibold">
              <CheckCircle2 className="w-3 h-3" />
              {activeTab === 'ios' ? t.installIosSavedForeverBadge : t.installCardOnlyBadge}
            </span>
          </div>

          {pwaState.isInstalled ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold text-emerald-900">
                  {t.installAlreadyInstalled}
                </div>
                <p className="text-xs text-emerald-700 mt-1">
                  {t.installAlreadyInstalledDesc}
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Direct Chromium Install Prompt when available (Android Chrome / Edge / Desktop Chromium) */}
              {pwaState.canPrompt && (
                <button
                  type="button"
                  onClick={handleAndroidInstall}
                  disabled={installing}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 active:bg-slate-950 disabled:opacity-60 text-white py-3.5 px-4 text-sm font-semibold shadow-sm transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>{t.installPrimaryAndroid}</span>
                </button>
              )}

              {/* Platform Switcher Tabs (Both iOS & Android always accessible) */}
              <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 border border-slate-200/70">
                <button
                  type="button"
                  onClick={() => setActiveTab('ios')}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    activeTab === 'ios'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t.installTabIos}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('android')}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    activeTab === 'android'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t.installTabAndroid}
                </button>
              </div>

              {activeTab === 'ios' ? (
                <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                  <div className="text-xs font-semibold text-slate-900">
                    {t.installIosSafariTitle}
                  </div>

                  {isIosOther && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 leading-relaxed">
                      {t.installIosOtherWarning}
                    </div>
                  )}

                  <ol className="space-y-3 text-xs text-slate-700">
                    <li className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 text-slate-900 font-semibold flex items-center justify-center shrink-0">
                        1
                      </span>
                      <div className="flex items-center gap-2 pt-0.5 leading-relaxed">
                        <Share className="w-4 h-4 text-sky-600 shrink-0" />
                        <span>{t.installIosStep1}</span>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 text-slate-900 font-semibold flex items-center justify-center shrink-0">
                        2
                      </span>
                      <div className="flex items-center gap-2 pt-0.5 leading-relaxed">
                        <PlusSquare className="w-4 h-4 text-slate-700 shrink-0" />
                        <span>{t.installIosStep2}</span>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 text-slate-900 font-semibold flex items-center justify-center shrink-0">
                        3
                      </span>
                      <div className="pt-0.5 leading-relaxed">{t.installIosStep3}</div>
                    </li>
                  </ol>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                  <div className="text-xs font-semibold text-slate-900">
                    {t.installAndroidManualTitle}
                  </div>
                  <ol className="space-y-3 text-xs text-slate-700">
                    <li className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 text-slate-900 font-semibold flex items-center justify-center shrink-0">
                        1
                      </span>
                      <div className="flex items-center gap-2 pt-0.5 leading-relaxed">
                        <MoreVertical className="w-4 h-4 text-slate-700 shrink-0" />
                        <span>{t.installAndroidStep1}</span>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 text-slate-900 font-semibold flex items-center justify-center shrink-0">
                        2
                      </span>
                      <div className="flex items-center gap-2 pt-0.5 leading-relaxed">
                        <Download className="w-4 h-4 text-slate-700 shrink-0" />
                        <span>{t.installAndroidStep2}</span>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 text-slate-900 font-semibold flex items-center justify-center shrink-0">
                        3
                      </span>
                      <div className="pt-0.5 leading-relaxed">{t.installAndroidStep3}</div>
                    </li>
                  </ol>
                </div>
              )}

              {isDesktop && !pwaState.canPrompt && (
                <p className="text-[11.5px] leading-relaxed text-slate-500">
                  {t.installDesktopNote}
                </p>
              )}

              {/* Copy Card-Only Launch URL */}
              <button
                type="button"
                onClick={handleCopyUrl}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 py-2.5 px-4 text-xs font-semibold transition-colors cursor-pointer"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copied ? t.copiedToast : t.installCopyUrlBtn}</span>
              </button>
            </>
          )}

          {appLaunchResult.mediaTrimmed && activeTab === 'ios' && (
            <p className="text-[11px] leading-relaxed text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              {t.installIosMediaTrimmedNote}
            </p>
          )}

          <p className="text-[11px] leading-relaxed text-slate-500 text-center">
            {t.installOpensDirectlyNote}
            {pinnedUrlReady ? ' ✓' : ''}
          </p>
        </div>

        {/* Footer */}
        <div className="flex justify-end px-5 py-3.5 bg-slate-50 border-t border-slate-100 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-200/70 cursor-pointer"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};
