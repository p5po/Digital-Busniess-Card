import React from 'react';
import {
  Check,
  Copy,
  Download,
  Languages,
  Pencil,
  Plus,
  QrCode,
  Share2,
  Wallet,
} from 'lucide-react';
import type { BusinessCardData, Language } from '../types/card';
import { TRANSLATIONS } from '../lib/i18n';
import { BusinessCardPass } from './BusinessCardPass';
import { MonogramMark } from './SocialIcons';

interface PublicCardViewProps {
  card: BusinessCardData;
  lang: Language;
  shareUrl: string;
  isPreviewFromBuilder: boolean;
  copied: boolean;
  onToggleLanguage: () => void;
  onSaveContact: () => void;
  onShare: () => void;
  onCopyLink: () => void;
  onOpenQr: () => void;
  onOpenWallet: () => void;
  onBackToBuilder: () => void;
  onEditCopy: () => void;
  onCreateNew: () => void;
}

export const PublicCardView: React.FC<PublicCardViewProps> = ({
  card,
  lang,
  shareUrl,
  isPreviewFromBuilder,
  copied,
  onToggleLanguage,
  onSaveContact,
  onShare,
  onCopyLink,
  onOpenQr,
  onOpenWallet,
  onBackToBuilder,
  onEditCopy,
  onCreateNew,
}) => {
  const t = TRANSLATIONS[lang];

  return (
    <div className="min-h-screen bg-[#f2f4f7] flex flex-col">
      {/* Subtle Top Pass Utility Bar */}
      <header className="w-full max-w-[460px] mx-auto px-4 pt-4 pb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-slate-700">
          <MonogramMark className="w-5 h-5 text-slate-900" />
          <span className="text-xs font-semibold tracking-tight text-slate-900">
            {t.appName}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenQr}
            aria-label={t.qrBtn}
            className="p-2 rounded-xl bg-white border border-slate-200/90 text-slate-700 hover:bg-slate-50 shadow-2xs cursor-pointer"
          >
            <QrCode className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleLanguage}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200/90 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-2xs cursor-pointer"
          >
            <Languages className="w-3.5 h-3.5" />
            <span>{t.langToggleLabel}</span>
          </button>
        </div>
      </header>

      {/* Main Centered Executive Mobile Card */}
      <main className="flex-1 w-full max-w-[460px] mx-auto px-4 pt-2 pb-36">
        <BusinessCardPass
          card={card}
          lang={lang}
          shareUrl={shareUrl}
          onOpenQr={onOpenQr}
          interactive
        />

        {/* Secondary Recipient Utilities */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={onShare}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-slate-200/90 py-2.5 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-2xs cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{t.shareBtn}</span>
          </button>

          <button
            type="button"
            onClick={onCopyLink}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-slate-200/90 py-2.5 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-2xs cursor-pointer"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{t.copyLinkBtn}</span>
          </button>

          <button
            type="button"
            onClick={onOpenWallet}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-slate-200/90 py-2.5 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-2xs cursor-pointer"
          >
            <Wallet className="w-3.5 h-3.5" />
            <span>{t.walletBtn}</span>
          </button>
        </div>

        {/* Creator / Recipient Switch */}
        <div className="mt-6 flex items-center justify-center gap-3 text-xs">
          {isPreviewFromBuilder ? (
            <button
              type="button"
              onClick={onBackToBuilder}
              className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-slate-900 underline underline-offset-4 cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>{t.navEdit}</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onCreateNew}
                className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.publicCreateOwn}</span>
              </button>
              <span className="text-slate-300">·</span>
              <button
                type="button"
                onClick={onEditCopy}
                className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>{t.publicEditCopy}</span>
              </button>
            </>
          )}
        </div>
      </main>

      {/* Prominent Sticky Bottom "Save to Contacts" Bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 bg-white/90 backdrop-blur-md border-t border-slate-200/90 pb-safe pt-3 px-4">
        <div className="max-w-[460px] mx-auto">
          <button
            type="button"
            onClick={onSaveContact}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white py-3.5 px-5 text-sm font-semibold shadow-md transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{t.saveContactBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
