import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Eraser,
  ExternalLink,
  FolderClosed,
  Languages,
  Move3d,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import type {
  BusinessCardData,
  Language,
  SavedDraft,
  ValidationErrors,
} from './types/card';
import {
  createEmptyCard,
  createSampleCard,
  TRANSLATIONS,
} from './lib/i18n';
import {
  loadActiveCard,
  loadDrafts,
  loadMotionEnabled,
  loadPinnedAppCard,
  loadPinnedAppCardAsync,
  loadSavedLanguage,
  saveActiveCard,
  saveDrafts,
  saveLanguage,
  saveMotionEnabled,
  savePinnedAppCard,
} from './lib/storage';
import {
  buildShareableCardUrl,
  copyToClipboard,
  readLaunchIntentFromLocation,
  readSharedCardFromLocation,
  triggerNativeShare,
} from './lib/share';
import {
  isIosPlatform,
  isStandaloneMode,
  precacheCurrentPageAssets,
  requestPersistentStorage,
  subscribePwaInstallState,
  updateDynamicCardManifest,
  type PwaInstallState,
} from './lib/pwa';
import { resolveOuterPagePalette } from './lib/themes';
import { isCardValid, validateCard } from './lib/validation';
import { downloadVCard } from './lib/vcard';
import { CardBuilderForm } from './components/CardBuilderForm';
import { BusinessCardPass } from './components/BusinessCardPass';
import { ActionToolbar } from './components/ActionToolbar';
import { QrCodeModal } from './components/QrCodeModal';
import { WalletModal } from './components/WalletModal';
import { DraftsModal } from './components/DraftsModal';
import { InstallAppModal } from './components/InstallAppModal';
import { PublicCardView } from './components/PublicCardView';
import { MonogramMark } from './components/SocialIcons';

type AppMode = 'builder' | 'public';
type MobileTab = 'edit' | 'preview';

export function App() {
  const sharedInitial = useMemo(() => readSharedCardFromLocation(), []);
  const launchIntent = useMemo(() => readLaunchIntentFromLocation(), []);
  const standaloneInitial = useMemo(() => isStandaloneMode(), []);
  const pinnedInitial = useMemo(() => loadPinnedAppCard(), []);
  const activeInitial = useMemo(() => loadActiveCard(), []);

  const shouldOpenAppCard =
    Boolean(sharedInitial) ||
    ((standaloneInitial || launchIntent.isAppLaunch) &&
      Boolean(pinnedInitial?.card || activeInitial));

  const [lang, setLang] = useState<Language>(() => {
    if (sharedInitial?.lang) return sharedInitial.lang;
    if ((standaloneInitial || launchIntent.isAppLaunch) && pinnedInitial?.lang) {
      return pinnedInitial.lang;
    }
    return loadSavedLanguage();
  });

  const [mode, setMode] = useState<AppMode>(() =>
    shouldOpenAppCard ? 'public' : 'builder',
  );
  const [minimalMode, setMinimalMode] = useState<boolean>(() =>
    Boolean(
      sharedInitial
        ? launchIntent.isMinimalRequested || standaloneInitial
        : standaloneInitial || launchIntent.isAppLaunch,
    ),
  );
  const [motionEnabled, setMotionEnabled] = useState<boolean>(() =>
    loadMotionEnabled(),
  );
  const [isPreviewFromBuilder, setIsPreviewFromBuilder] = useState(false);
  const [mobileTab, setMobileTab] = useState<MobileTab>('edit');

  const [card, setCard] = useState<BusinessCardData>(() => {
    if (sharedInitial) return sharedInitial.card;
    if ((standaloneInitial || launchIntent.isAppLaunch) && pinnedInitial?.card) {
      return pinnedInitial.card;
    }
    return activeInitial ?? createSampleCard(lang);
  });

  const [drafts, setDrafts] = useState<SavedDraft[]>(() => loadDrafts());
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [showValidationBanner, setShowValidationBanner] = useState(false);

  const [qrOpen, setQrOpen] = useState(false);
  const [walletOpen, setWalletOpen] = useState(false);
  const [draftsOpen, setDraftsOpen] = useState(false);
  const [installOpen, setInstallOpen] = useState(false);

  const [copied, setCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [pwaState, setPwaState] = useState<PwaInstallState>({
    canPrompt: false,
    isStandalone: standaloneInitial,
    isInstalled: standaloneInitial,
    platform: standaloneInitial ? 'standalone' : 'other',
  });
  const iosAutoPromptedRef = useRef<string | null>(null);

  const t = TRANSLATIONS[lang];
  const isIosNotInstalled =
    isIosPlatform(pwaState.platform) && !pwaState.isStandalone;
  const cardReady = isCardValid(card, lang);

  // Persist active card payload + #c= share hash under the dedicated launcher key
  const persistPinnedCard = (targetCard: BusinessCardData, targetLang: Language) => {
    const { url, mediaTrimmed } = buildShareableCardUrl(targetCard, targetLang, {
      appLaunch: true,
      minimal: true,
      maxLength: 36000,
    });
    const hashIndex = url.indexOf('#');
    const shareHash = hashIndex >= 0 ? url.slice(hashIndex) : undefined;
    savePinnedAppCard(targetCard, targetLang, { shareHash, mediaTrimmed });
  };

  // Track original builder URL while previewing so Safari's native Share -> Add to Home Screen
  // captures the live #c= fragment directly from Preview without leaving stale hash on return.
  const builderUrlBeforePreviewRef = useRef<string | null>(null);
  const sharedPinnedRef = useRef<string | null>(null);

  // Subscribe to platform/install state
  useEffect(() => {
    return subscribePwaInstallState(setPwaState);
  }, []);

  // Lock card permanently into standalone storage + Cache Storage on first Home Screen launch,
  // and hydrate full media from Cache Storage if localStorage stored a lightweight trimmed fallback.
  useEffect(() => {
    if (!standaloneInitial && !launchIntent.isAppLaunch) return;

    if (sharedInitial) {
      const signature = `${sharedInitial.card.id}:${sharedInitial.card.updatedAt}`;
      if (sharedPinnedRef.current !== signature) {
        sharedPinnedRef.current = signature;
        persistPinnedCard(sharedInitial.card, sharedInitial.lang ?? lang);
      }
      requestPersistentStorage();
      precacheCurrentPageAssets();
      return;
    }

    if (!pinnedInitial?.card || pinnedInitial.mediaTrimmed) {
      let cancelled = false;
      void loadPinnedAppCardAsync().then((restored) => {
        if (cancelled || !restored?.card) return;
        setCard(restored.card);
        if (restored.lang) setLang(restored.lang);
        setMinimalMode(true);
        setIsPreviewFromBuilder(false);
        setMode('public');
      });
      return () => {
        cancelled = true;
      };
    }

    requestPersistentStorage();
    precacheCurrentPageAssets();
  }, [standaloneInitial, launchIntent.isAppLaunch, sharedInitial, pinnedInitial, lang]);

  // Save finished/previewed card automatically when opening mobile Preview tab with a valid card
  useEffect(() => {
    if (mode === 'builder' && mobileTab === 'preview' && cardReady) {
      persistPinnedCard(card, lang);
    }
  }, [mode, mobileTab, cardReady, card, lang]);

  // Sync live URL #c= hash while in full-screen Preview from Builder (for Safari Add to Home Screen)
  useEffect(() => {
    if (mode !== 'public' || !isPreviewFromBuilder) return;

    if (builderUrlBeforePreviewRef.current === null) {
      builderUrlBeforePreviewRef.current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    }

    const { url, mediaTrimmed } = buildShareableCardUrl(card, lang, {
      appLaunch: true,
      minimal: true,
      maxLength: 36000,
    });
    const hashIndex = url.indexOf('#');
    const shareHash = hashIndex >= 0 ? url.slice(hashIndex) : undefined;
    savePinnedAppCard(card, lang, { shareHash, mediaTrimmed });

    try {
      const target = new URL(url);
      window.history.replaceState(
        null,
        '',
        `${target.pathname}${target.search}${target.hash}`,
      );
    } catch {
      // ignore invalid URL
    }
  }, [mode, isPreviewFromBuilder, card, lang]);

  // Automatically inform iPhone users they can save their completed card permanently on Preview
  useEffect(() => {
    const inBuilderPreview =
      (mode === 'builder' && mobileTab === 'preview') ||
      (mode === 'public' && isPreviewFromBuilder);

    if (!inBuilderPreview || !isIosNotInstalled || !cardReady) return;

    const signature = `${card.id}:${card.fullName.trim()}`;
    if (iosAutoPromptedRef.current === signature) return;
    iosAutoPromptedRef.current = signature;

    const timer = window.setTimeout(() => {
      setInstallOpen(true);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [mode, mobileTab, isPreviewFromBuilder, isIosNotInstalled, cardReady, card.id, card.fullName]);

  // Sync HTML dir/lang attributes cleanly for RTL/LTR
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    saveLanguage(lang);
  }, [lang]);

  // Handle same-tab hash navigation for shared #c=... links
  useEffect(() => {
    const onHashChange = () => {
      const shared = readSharedCardFromLocation();
      const nextIntent = readLaunchIntentFromLocation();
      if (shared) {
        setCard(shared.card);
        if (shared.lang) setLang(shared.lang);
        setMinimalMode(nextIntent.isMinimalRequested || isStandaloneMode());
        setIsPreviewFromBuilder(false);
        setMode('public');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Auto-save working builder draft in LocalStorage
  useEffect(() => {
    if (mode === 'builder' || isPreviewFromBuilder) {
      saveActiveCard(card);
    }
  }, [card, mode, isPreviewFromBuilder]);

  // Keep dynamic PWA manifest, app title, and theme-color synced to the active card
  useEffect(() => {
    updateDynamicCardManifest(card, lang, { isPublicView: mode === 'public' });
  }, [card, lang, mode]);

  const handleSetMotionEnabled = (next: boolean) => {
    setMotionEnabled(next);
    saveMotionEnabled(next);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  const shareResult = useMemo(
    () => buildShareableCardUrl(card, lang),
    [card, lang],
  );

  const runValidated = (action: () => void) => {
    const nextErrors = validateCard(card, lang);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setShowValidationBanner(true);
      if (mode === 'builder') {
        setMobileTab('edit');
      }
      return;
    }
    setErrors({});
    setShowValidationBanner(false);
    // Any finished/previewed valid card becomes the active card launched from the Home Screen
    persistPinnedCard(card, lang);
    action();
  };

  const handleCardChange = (
    updater: (prev: BusinessCardData) => BusinessCardData,
  ) => {
    setCard((prev) => {
      const next = updater(prev);
      if (showValidationBanner) {
        const nextErrors = validateCard(next, lang);
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length === 0) {
          setShowValidationBanner(false);
        }
      }
      return next;
    });
  };

  const handleSaveContact = () => {
    runValidated(() => {
      downloadVCard(card, shareResult.url);
      showToast(t.saveContactSuccess);
    });
  };

  const handleShare = () => {
    runValidated(async () => {
      const res = await triggerNativeShare(card, shareResult.url);
      if (res === 'copied') {
        setCopied(true);
        showToast(t.copiedToast);
        setTimeout(() => setCopied(false), 1800);
      }
    });
  };

  const handleCopyLink = () => {
    runValidated(async () => {
      const ok = await copyToClipboard(shareResult.url);
      if (ok) {
        setCopied(true);
        showToast(t.copiedToast);
        setTimeout(() => setCopied(false), 1800);
      }
    });
  };

  const handleOpenQr = () => {
    runValidated(() => setQrOpen(true));
  };

  const handleOpenWallet = () => {
    runValidated(() => setWalletOpen(true));
  };

  const handleOpenInstall = () => {
    runValidated(() => setInstallOpen(true));
  };

  const handleToggleLanguage = () => {
    setLang((prev) => (prev === 'en' ? 'ar' : 'en'));
  };

  const handleLoadSample = () => {
    setCard(createSampleCard(lang));
    setErrors({});
    setShowValidationBanner(false);
  };

  const handleClear = () => {
    setCard(createEmptyCard());
    setErrors({});
    setShowValidationBanner(false);
  };

  const handleSaveDraft = (label: string) => {
    const newDraft: SavedDraft = {
      id: `${Date.now()}`,
      label,
      updatedAt: Date.now(),
      data: { ...card },
    };
    const next = [newDraft, ...drafts].slice(0, 20);
    setDrafts(next);
    saveDrafts(next);
  };

  const handleDeleteDraft = (id: string) => {
    const next = drafts.filter((d) => d.id !== id);
    setDrafts(next);
    saveDrafts(next);
  };

  const handleCreateNewFromPublic = () => {
    builderUrlBeforePreviewRef.current = null;
    if (window.location.hash || window.location.search) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    setCard(loadActiveCard() ?? createEmptyCard());
    setMinimalMode(false);
    setIsPreviewFromBuilder(false);
    setMode('builder');
    window.scrollTo(0, 0);
  };

  const previewOuter = useMemo(() => resolveOuterPagePalette(card), [card]);

  return (
    <>
      {mode === 'public' ? (
        <PublicCardView
          card={card}
          lang={lang}
          shareUrl={shareResult.url}
          isPreviewFromBuilder={isPreviewFromBuilder}
          showIosSaveBanner={isIosNotInstalled && isPreviewFromBuilder && cardReady}
          minimalMode={minimalMode}
          motionEnabled={motionEnabled}
          copied={copied}
          onToggleLanguage={handleToggleLanguage}
          onToggleMinimalMode={() => setMinimalMode((prev) => !prev)}
          onToggleMotion={handleSetMotionEnabled}
          onNotify={showToast}
          onSaveContact={handleSaveContact}
          onShare={handleShare}
          onCopyLink={handleCopyLink}
          onOpenQr={handleOpenQr}
          onOpenWallet={handleOpenWallet}
          onOpenInstall={handleOpenInstall}
          onBackToBuilder={() => {
            if (builderUrlBeforePreviewRef.current !== null) {
              const restoreTo = builderUrlBeforePreviewRef.current;
              builderUrlBeforePreviewRef.current = null;
              try {
                window.history.replaceState(null, '', restoreTo);
              } catch {
                // ignore
              }
            }
            setMinimalMode(false);
            setIsPreviewFromBuilder(false);
            setMode('builder');
            window.scrollTo(0, 0);
          }}
          onCreateNew={handleCreateNewFromPublic}
        />
      ) : (
        <div className="min-h-screen bg-[#f5f6f8] text-slate-900 flex flex-col">
          {/* Top App Header */}
          <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0">
                  <MonogramMark className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold tracking-tight text-slate-900 leading-none truncate">
                    {t.appName}
                  </div>
                  <div className="text-[11px] text-slate-500 hidden sm:block mt-0.5">
                    {t.appTagline}
                  </div>
                </div>
              </div>

              {/* Utility Controls */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleLoadSample}
                  title={t.loadSample}
                  className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t.loadSample}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDraftsOpen(true)}
                  title={t.drafts}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <FolderClosed className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t.drafts}</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleLanguage}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                >
                  <Languages className="w-3.5 h-3.5" />
                  <span>{t.langToggleLabel}</span>
                </button>
              </div>
            </div>

            {/* Mobile Edit / Preview Segmented Bar */}
            <div className="lg:hidden border-t border-slate-100 px-4 py-2 bg-white/95">
              <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 border border-slate-200/70">
                <button
                  type="button"
                  onClick={() => setMobileTab('edit')}
                  className={`py-1.5 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    mobileTab === 'edit'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600'
                  }`}
                >
                  {t.navEdit}
                </button>
                <button
                  type="button"
                  onClick={() => setMobileTab('preview')}
                  className={`py-1.5 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    mobileTab === 'preview'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600'
                  }`}
                >
                  {t.navPreview}
                </button>
              </div>
            </div>
          </header>

          {/* Main Workspace */}
          <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Builder Form Column */}
              <div
                className={`lg:col-span-7 ${
                  mobileTab === 'edit' ? 'block' : 'hidden lg:block'
                }`}
              >
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div>
                    <h1 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
                      {t.builderTitle}
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">
                      {t.builderSubtitle}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleLoadSample}
                      className="sm:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{t.loadSample}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleClear}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 cursor-pointer"
                    >
                      <Eraser className="w-3.5 h-3.5" />
                      <span>{t.clearForm}</span>
                    </button>
                  </div>
                </div>

                <CardBuilderForm
                  card={card}
                  lang={lang}
                  errors={errors}
                  showValidationBanner={showValidationBanner}
                  onChange={handleCardChange}
                />

                {/* Mobile Bottom Jump-to-Preview CTA */}
                <div className="lg:hidden mt-6">
                  <button
                    type="button"
                    onClick={() => setMobileTab('preview')}
                    className="w-full rounded-xl bg-slate-900 text-white py-3 px-4 text-sm font-semibold cursor-pointer"
                  >
                    {t.navPreview}
                  </button>
                </div>
              </div>

              {/* Live Preview & Actions Column */}
              <div
                className={`lg:col-span-5 lg:sticky lg:top-20 ${
                  mobileTab === 'preview' ? 'block' : 'hidden lg:block'
                }`}
              >
                <div className="max-w-[420px] mx-auto space-y-4">
                  <div className="flex items-center justify-between px-1 gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {t.livePreviewLabel}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSetMotionEnabled(!motionEnabled)}
                        aria-pressed={motionEnabled}
                        title={motionEnabled ? t.motionOnLabel : t.motionOffLabel}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium cursor-pointer transition-colors ${
                          motionEnabled
                            ? 'border-slate-300 bg-white text-slate-800'
                            : 'border-slate-200 bg-slate-100 text-slate-500'
                        }`}
                      >
                        <Move3d className="w-3 h-3" />
                        <span>{motionEnabled ? t.motionOnLabel : t.motionOffLabel}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          runValidated(() => {
                            setMinimalMode(false);
                            setIsPreviewFromBuilder(true);
                            setMode('public');
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
                      >
                        <span>{t.publicViewPreviewBtn}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Prominent iPhone Save Banner inside Mobile Preview */}
                  {isIosNotInstalled && cardReady && (
                    <div className="rounded-2xl border border-slate-900/10 bg-slate-900 text-white p-3.5 shadow-md flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                        <Smartphone className="w-4 h-4 text-white" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold leading-snug">
                          {t.installIosPermanentBannerTitle}
                        </div>
                        <p className="text-[11px] text-slate-300 leading-snug mt-0.5">
                          {t.installIosPermanentBannerDesc}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleOpenInstall}
                        className="shrink-0 rounded-xl bg-white text-slate-900 px-3 py-2 text-[11px] font-semibold hover:bg-slate-100 transition-colors cursor-pointer"
                      >
                        {t.installIosPermanentBannerCta}
                      </button>
                    </div>
                  )}

                  {/* Live backdrop preview matching the user's selected page background */}
                  <div
                    style={{
                      backgroundColor: previewOuter.bg,
                      borderColor: previewOuter.surfaceBorder,
                    }}
                    className="rounded-[30px] border p-3 sm:p-4 transition-colors duration-200"
                  >
                    <BusinessCardPass
                      card={card}
                      lang={lang}
                      shareUrl={shareResult.url}
                      tiltEnabled={motionEnabled}
                      onOpenQr={handleOpenQr}
                      interactive
                    />
                  </div>

                  <ActionToolbar
                    lang={lang}
                    copied={copied}
                    onSaveContact={handleSaveContact}
                    onShare={handleShare}
                    onCopyLink={handleCopyLink}
                    onOpenQr={handleOpenQr}
                    onOpenWallet={handleOpenWallet}
                    onOpenInstall={handleOpenInstall}
                  />
                </div>
              </div>
            </div>
          </main>
        </div>
      )}

      {/* Modals */}
      <QrCodeModal
        isOpen={qrOpen}
        card={card}
        shareUrl={shareResult.url}
        lang={lang}
        onClose={() => setQrOpen(false)}
      />

      <WalletModal
        isOpen={walletOpen}
        card={card}
        shareUrl={shareResult.url}
        lang={lang}
        onClose={() => setWalletOpen(false)}
      />

      <InstallAppModal
        isOpen={installOpen}
        card={card}
        lang={lang}
        isPublicView={mode === 'public'}
        onClose={() => setInstallOpen(false)}
        onInstalled={() => showToast(t.installAlreadyInstalled)}
      />

      <DraftsModal
        isOpen={draftsOpen}
        drafts={drafts}
        currentName={card.fullName}
        lang={lang}
        onClose={() => setDraftsOpen(false)}
        onSaveCurrent={handleSaveDraft}
        onLoadDraft={(draft) => {
          setCard({ ...draft.data, updatedAt: Date.now() });
          setErrors({});
          setShowValidationBanner(false);
        }}
        onDeleteDraft={handleDeleteDraft}
      />

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 sm:bottom-6 inset-x-0 z-50 flex justify-center px-4 pointer-events-none"
        >
          <div className="rounded-full bg-slate-900 text-white px-4 py-2 text-xs font-semibold shadow-lg">
            {toastMessage}
          </div>
        </div>
      )}
    </>
  );
}

export default App;
