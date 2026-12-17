import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, X, ZoomIn } from 'lucide-react';
import type { AvatarShape, Language } from '../types/card';
import { TRANSLATIONS } from '../lib/i18n';
import { type CropState, renderCroppedAvatar } from '../lib/image';

interface ImageCropModalProps {
  isOpen: boolean;
  imageSrc: string;
  shape: AvatarShape;
  lang: Language;
  onCancel: () => void;
  onApply: (croppedDataUrl: string) => void;
}

export const ImageCropModal: React.FC<ImageCropModalProps> = ({
  isOpen,
  imageSrc,
  shape,
  lang,
  onCancel,
  onApply,
}) => {
  const t = TRANSLATIONS[lang];
  const [crop, setCrop] = useState<CropState>({ zoom: 1.15, offsetX: 0, offsetY: 0 });
  const [isApplying, setIsApplying] = useState(false);
  const draggingRef = useRef<{
    startX: number;
    startY: number;
    origOffsetX: number;
    origOffsetY: number;
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setCrop({ zoom: 1.15, offsetX: 0, offsetY: 0 });
    }
  }, [isOpen, imageSrc]);

  if (!isOpen || !imageSrc) return null;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origOffsetX: crop.offsetX,
      origOffsetY: crop.offsetY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = (e.clientX - draggingRef.current.startX) / 90;
    const dy = (e.clientY - draggingRef.current.startY) / 90;

    setCrop((prev) => ({
      ...prev,
      offsetX: Math.max(-1, Math.min(1, draggingRef.current!.origOffsetX + dx)),
      offsetY: Math.max(-1, Math.min(1, draggingRef.current!.origOffsetY + dy)),
    }));
  };

  const handlePointerUp = () => {
    draggingRef.current = null;
  };

  const handleConfirm = async () => {
    setIsApplying(true);
    try {
      const result = await renderCroppedAvatar(imageSrc, crop, 192);
      onApply(result);
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="crop-modal-title"
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div>
            <h3 id="crop-modal-title" className="text-base font-semibold text-slate-900">
              {t.cropTitle}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">{t.cropSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label={t.close}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 flex flex-col items-center">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={`relative w-52 h-52 bg-slate-100 overflow-hidden border border-slate-300 shadow-inner cursor-grab active:cursor-grabbing touch-none select-none ${
              shape === 'circle' ? 'rounded-full' : 'rounded-3xl'
            }`}
          >
            <img
              src={imageSrc}
              alt="Crop preview"
              draggable={false}
              className="w-full h-full object-cover pointer-events-none select-none"
              style={{
                transform: `scale(${crop.zoom}) translate(${crop.offsetX * 22}%, ${crop.offsetY * 22}%)`,
                transformOrigin: 'center',
              }}
            />
          </div>

          <div className="w-full mt-6 flex items-center gap-3">
            <ZoomIn className="w-4 h-4 text-slate-400 shrink-0" />
            <label htmlFor="crop-zoom-range" className="sr-only">
              {t.cropZoom}
            </label>
            <input
              id="crop-zoom-range"
              type="range"
              min={1}
              max={2.6}
              step={0.05}
              value={crop.zoom}
              onChange={(e) => setCrop((prev) => ({ ...prev, zoom: Number(e.target.value) }))}
              className="w-full accent-slate-900 cursor-pointer"
            />
            <button
              type="button"
              onClick={() => setCrop({ zoom: 1.15, offsetX: 0, offsetY: 0 })}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 px-2 py-1 rounded-md hover:bg-slate-100 cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t.cropReset}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 px-5 py-4 bg-slate-50 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-200/70 cursor-pointer"
          >
            {t.cancel}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isApplying}
            className="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
          >
            {t.cropApply}
          </button>
        </div>
      </div>
    </div>
  );
};
