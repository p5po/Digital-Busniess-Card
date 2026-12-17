import React, { useEffect, useRef } from 'react';
import QRCode from 'qrcode';

interface InlineQrCodeProps {
  value: string;
  size?: number;
  label?: string;
}

export const InlineQrCode: React.FC<InlineQrCodeProps> = ({
  value,
  size = 76,
  label = 'Card QR Code',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!canvasRef.current) return;
      QRCode.toCanvas(
        canvasRef.current,
        value || 'https://example.com',
        {
          width: size * 2,
          margin: 1,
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
    }, 80);

    return () => window.clearTimeout(timer);
  }, [value, size]);

  return (
    <div
      className="inline-flex items-center justify-center rounded-xl bg-white p-1.5 border border-slate-200/85 shadow-xs shrink-0"
      aria-label={label}
    >
      <canvas
        ref={canvasRef}
        style={{ width: size, height: size }}
        className="block rounded-[4px]"
      />
    </div>
  );
};
