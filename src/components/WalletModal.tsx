import React, { useEffect, useState } from 'react';
import { Check, Copy, Wallet, X } from 'lucide-react';
import type { BusinessCardData, Language } from '../types/card';
import { TRANSLATIONS } from '../lib/i18n';
import { copyToClipboard } from '../lib/share';
import {
  requestWalletPass,
  type WalletPassResult,
  type WalletProvider,
} from '../lib/wallet';

interface WalletModalProps {
  isOpen: boolean;
  card: BusinessCardData;
  shareUrl: string;
  lang: Language;
  onClose: () => void;
}

export const WalletModal: React.FC<WalletModalProps> = ({
  isOpen,
  card,
  shareUrl,
  lang,
  onClose,
}) => {
  const t = TRANSLATIONS[lang];
  const [provider, setProvider] = useState<WalletProvider>('apple');
  const [result, setResult] = useState<WalletPassResult | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    requestWalletPass(provider, card, shareUrl, lang).then((res) => {
      if (!active) return;
      if (res.mode === 'issued' && res.downloadUrl) {
        window.open(res.downloadUrl, '_blank', 'noopener,noreferrer');
      }
      setResult(res);
    });
    return () => {
      active = false;
    };
  }, [isOpen, provider, card, shareUrl, lang]);

  if (!isOpen) return null;

  const jsonString = result ? JSON.stringify(result.payload, null, 2) : '';

  const handleCopyJson = async () => {
    if (!jsonString) return;
    const ok = await copyToClipboard(jsonString);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wallet-modal-title"
    >
      <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
            <div>
              <h3 id="wallet-modal-title" className="text-base font-semibold text-slate-900">
                {t.walletTitle}
              </h3>
              <p className="text-xs text-slate-500">{t.walletSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {/* Provider Switcher */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setProvider('apple')}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                provider === 'apple'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span>{t.appleWalletLabel}</span>
            </button>
            <button
              type="button"
              onClick={() => setProvider('google')}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                provider === 'google'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span>{t.googleWalletLabel}</span>
            </button>
          </div>

          {/* Status Banner */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="text-xs font-semibold text-slate-800">{t.walletStatusReady}</div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">{t.walletStatusDesc}</p>
          </div>

          {/* Generated Pass Payload Preview */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-700">{t.walletPayloadTitle}</span>
              <button
                type="button"
                onClick={handleCopyJson}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {t.walletCopyPayload}
              </button>
            </div>
            <pre
              dir="ltr"
              className="rounded-xl bg-slate-950 text-slate-200 p-3.5 text-[11px] leading-relaxed font-mono-meta overflow-x-auto max-h-56"
            >
              {jsonString}
            </pre>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 px-5 py-3.5 bg-slate-50 border-t border-slate-100 shrink-0">
          <span className="text-[11px] text-slate-500">{t.walletEndpointNote}</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-200/70 cursor-pointer shrink-0"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};
