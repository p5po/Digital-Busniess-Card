import React from 'react';
import {
  Check,
  Copy,
  Download,
  QrCode,
  Share2,
  Smartphone,
  Wallet,
} from 'lucide-react';
import type { Language } from '../types/card';
import { TRANSLATIONS } from '../lib/i18n';

interface ActionToolbarProps {
  lang: Language;
  copied: boolean;
  onSaveContact: () => void;
  onShare: () => void;
  onCopyLink: () => void;
  onOpenQr: () => void;
  onOpenWallet: () => void;
  onOpenInstall: () => void;
}

export const ActionToolbar: React.FC<ActionToolbarProps> = ({
  lang,
  copied,
  onSaveContact,
  onShare,
  onCopyLink,
  onOpenQr,
  onOpenWallet,
  onOpenInstall,
}) => {
  const t = TRANSLATIONS[lang];

  return (
    <div className="space-y-2.5">
      {/* Primary Zero-Friction CTA */}
      <button
        type="button"
        onClick={onSaveContact}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white py-3 px-4 text-sm font-semibold shadow-sm transition-colors cursor-pointer"
      >
        <Download className="w-4 h-4" />
        <span>{t.saveContactBtn}</span>
      </button>

      {/* Secondary Actions Row */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onShare}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-800 py-2.5 px-3 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
        >
          <Share2 className="w-3.5 h-3.5 shrink-0" />
          <span>{t.shareBtn}</span>
        </button>

        <button
          type="button"
          onClick={onCopyLink}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-800 py-2.5 px-3 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
          ) : (
            <Copy className="w-3.5 h-3.5 shrink-0" />
          )}
          <span>{t.copyLinkBtn}</span>
        </button>

        <button
          type="button"
          onClick={onOpenQr}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-800 py-2.5 px-3 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
        >
          <QrCode className="w-3.5 h-3.5 shrink-0" />
          <span>{t.qrBtn}</span>
        </button>

        <button
          type="button"
          onClick={onOpenWallet}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-800 py-2.5 px-3 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
        >
          <Wallet className="w-3.5 h-3.5 shrink-0" />
          <span>{t.walletBtn}</span>
        </button>
      </div>

      {/* Home Screen Card-Only App Install Trigger (iOS & Android) */}
      <button
        type="button"
        onClick={onOpenInstall}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-800 py-2.5 px-3 text-xs font-semibold transition-colors cursor-pointer"
      >
        <Smartphone className="w-3.5 h-3.5 shrink-0" />
        <span>{t.installAppBtn}</span>
      </button>
    </div>
  );
};
