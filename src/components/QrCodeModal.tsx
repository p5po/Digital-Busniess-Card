import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Download, X } from 'lucide-react';
import type { BusinessCardData, Language } from '../types/card';
import { TRANSLATIONS } from '../lib/i18n';
import { buildVCardString } from '../lib/vcard';

interface QrCodeModalProps {
  isOpen: boolean;
  card: BusinessCardData;
  shareUrl: string;
  lang: Language;
  onClose: () => void;
}

type QrMode = 'url' | 'vcard';

export const QrCodeModal: React.FC<QrCodeModalProps> = ({
  isOpen,
  card,
  shareUrl,
  lang,
  onClose,
}) => {
  const t = TRANSLATIONS[lang];
  const [mode, setMode] = useState<QrMode>('url');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const payload =
    mode === 'url'
      ? shareUrl
      : buildVCardString(card, { includePhoto: false });

  useEffect(() => {
    if (!isOpen || !canvasRef.current) return;

    QRCode.toCanvas(
      canvasRef.current,
      payload || 'https://example.com',
      {
        width: 280,
        margin: 2,
        errorCorrectionLevel: 'M',
        color: {
          dark: '#0f172a',
          light: '#ffffff',
        },
      },
      () => {
        // rendered
      },
    );
  }, [isOpen, payload]);

  if (!isOpen) return null;

  const handleDownloadPng = () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    const slug = (card.fullName.trim() || 'card').replace(/\s+/g, '-').toLowerCase();
    a.download = `${slug}-qr.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
    >
      <div className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div>
            <h3 id="qr-modal-title" className="text-base font-semibold text-slate-900">
              {t.qrTitle}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">{t.qrSubtitle}</p>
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

        <div className="p-5 flex flex-col items-center">
          {/* Mode Segmented Toggle */}
          <div className="w-full grid grid-cols-2 p-1 rounded-xl bg-slate-100 border border-slate-200/70 mb-5">
            <button
              type="button"
              onClick={() => setMode('url')}
              className={`py-1.5 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                mode === 'url'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.qrModeUrl}
            </button>
            <button
              type="button"
              onClick={() => setMode('vcard')}
              className={`py-1.5 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                mode === 'vcard'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.qrModeVcard}
            </button>
          </div>

          {/* High-contrast white quiet-zone container */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <canvas ref={canvasRef} className="w-[240px] h-[240px] block" />
          </div>

          <div className="mt-4 text-center">
            <div className="text-sm font-semibold text-slate-900">
              {card.fullName || t.emptyNamePreview}
            </div>
            {card.jobTitle && (
              <div className="text-xs text-slate-500 mt-0.5">{card.jobTitle}</div>
            )}
          </div>

          {mode === 'vcard' && (
            <p className="mt-3 text-[11px] text-center text-slate-500 bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-2">
              {t.qrVcardWarning}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 px-5 py-4 bg-slate-50 border-t border-slate-100">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {t.qrDownloadPng}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-200/70 cursor-pointer"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};
