import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Loader2, Wallet, X } from 'lucide-react';
import type { BusinessCardData, Language } from '../types/card';
import { TRANSLATIONS } from '../lib/i18n';
import { copyToClipboard } from '../lib/share';
import {
  buildAppleWalletPassPayload,
  buildGoogleWalletObject,
  checkWalletSignerStatus,
  downloadWalletPayloadJson,
  issueWalletPass,
  type WalletPassResult,
  type WalletProvider,
  type WalletSignerStatus,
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
  const [signerStatus, setSignerStatus] = useState<WalletSignerStatus | null>(null);
  const [issuing, setIssuing] = useState(false);
  const [issueResult, setIssueResult] = useState<WalletPassResult | null>(null);
  const [copied, setCopied] = useState(false);

  const payload = useMemo(
    () =>
      provider === 'apple'
        ? buildAppleWalletPassPayload(card, shareUrl)
        : buildGoogleWalletObject(card, shareUrl, lang),
    [provider, card, shareUrl, lang],
  );

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setIssueResult(null);
    checkWalletSignerStatus(provider).then((status) => {
      if (active) setSignerStatus(status);
    });
    return () => {
      active = false;
    };
  }, [isOpen, provider]);

  if (!isOpen) return null;

  const jsonString = JSON.stringify(payload, null, 2);

  const handleIssuePass = async () => {
    setIssuing(true);
    setIssueResult(null);
    try {
      const res = await issueWalletPass(provider, card, shareUrl, lang);
      setIssueResult(res);
    } finally {
      setIssuing(false);
    }
  };

  const handleCopyJson = async () => {
    const ok = await copyToClipboard(jsonString);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const missingVars =
    issueResult?.missing?.length
      ? issueResult.missing
      : signerStatus?.missing?.length
        ? signerStatus.missing
        : provider === 'apple'
          ? [
              'APPLE_WWDR_PEM_BASE64',
              'APPLE_SIGNER_CERT_PEM_BASE64',
              'APPLE_SIGNER_KEY_PEM_BASE64',
            ]
          : ['GOOGLE_WALLET_ISSUER_ID', 'GOOGLE_WALLET_SERVICE_ACCOUNT_JSON'];

  const statusHeadline = signerStatus?.configured
    ? t.walletStatusConfigured
    : signerStatus?.reachable
      ? t.walletStatusNeedsCreds
      : t.walletStatusLocalPreview;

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

          {/* Primary Issue Button */}
          <button
            type="button"
            onClick={handleIssuePass}
            disabled={issuing}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white py-3 px-4 text-sm font-semibold transition-colors cursor-pointer"
          >
            {issuing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t.walletIssuing}</span>
              </>
            ) : (
              <>
                <Wallet className="w-4 h-4" />
                <span>
                  {provider === 'apple' ? t.walletIssueAppleBtn : t.walletIssueGoogleBtn}
                </span>
              </>
            )}
          </button>

          {/* Issuance Feedback Banner */}
          {issueResult?.status === 'issued_file' && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
              {t.walletIssuedFileToast}
            </div>
          )}
          {issueResult?.status === 'issued_url' && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
              {t.walletIssuedUrlToast}
            </div>
          )}
          {issueResult?.status === 'error' && issueResult.errorMessage && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
              {issueResult.errorMessage}
            </div>
          )}

          {/* Signer Status & Env Checklist */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  signerStatus?.configured ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              <span className="text-xs font-semibold text-slate-800">{statusHeadline}</span>
            </div>

            {!signerStatus?.configured && (
              <>
                <p className="text-xs leading-relaxed text-slate-600">{t.walletStatusDesc}</p>
                <div className="pt-1">
                  <div className="text-[11px] font-medium text-slate-700 mb-1">
                    {t.walletMissingVarsLabel}
                  </div>
                  <div dir="ltr" className="flex flex-wrap gap-1.5">
                    {missingVars.map((envVar) => (
                      <code
                        key={envVar}
                        className="rounded-md bg-white border border-slate-200 px-2 py-0.5 text-[10.5px] font-mono-meta text-slate-700"
                      >
                        {envVar}
                      </code>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Generated Pass Payload Preview */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold text-slate-700">{t.walletPayloadTitle}</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => downloadWalletPayloadJson(payload, card, provider)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  {t.walletDownloadJson}
                </button>
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {t.walletCopyPayload}
                </button>
              </div>
            </div>
            <pre
              dir="ltr"
              className="rounded-xl bg-slate-950 text-slate-200 p-3.5 text-[11px] leading-relaxed font-mono-meta overflow-x-auto max-h-48"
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
