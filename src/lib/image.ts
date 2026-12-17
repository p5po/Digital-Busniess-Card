export interface CropState {
  zoom: number;
  offsetX: number; // -1 to 1 normalized pan
  offsetY: number; // -1 to 1 normalized pan
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = src;
  });
}

/**
 * Renders a cropped square avatar at 192x192 JPEG (~6-10 KB) so it remains sharp
 * on mobile displays and compact enough to embed directly in shareable URLs and vCards.
 */
export async function renderCroppedAvatar(
  srcDataUrl: string,
  crop: CropState,
  outputSize = 192,
): Promise<string> {
  const img = await loadImage(srcDataUrl);
  const canvas = document.createElement('canvas');
  canvas.width = outputSize;
  canvas.height = outputSize;

  const ctx = canvas.getContext('2d');
  if (!ctx) return srcDataUrl;

  const minDim = Math.min(img.width, img.height);
  const cropSide = minDim / Math.max(1, crop.zoom);

  const maxShiftX = (img.width - cropSide) / 2;
  const maxShiftY = (img.height - cropSide) / 2;

  const sx = (img.width - cropSide) / 2 - crop.offsetX * maxShiftX;
  const sy = (img.height - cropSide) / 2 - crop.offsetY * maxShiftY;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, outputSize, outputSize);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  ctx.drawImage(
    img,
    Math.max(0, Math.min(img.width - cropSide, sx)),
    Math.max(0, Math.min(img.height - cropSide, sy)),
    cropSide,
    cropSide,
    0,
    0,
    outputSize,
    outputSize,
  );

  return canvas.toDataURL('image/jpeg', 0.78);
}

/**
 * Compresses an uploaded company logo while preserving transparency (PNG/WebP)
 * within compact dimensions suitable for URL sharing.
 */
export async function compressLogoImage(
  file: File,
  maxWidth = 160,
  maxHeight = 80,
): Promise<string> {
  const raw = await readFileAsDataUrl(file);
  const img = await loadImage(raw);

  const scale = Math.min(1, maxWidth / img.width, maxHeight / img.height);
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return raw;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, width, height);

  const webp = canvas.toDataURL('image/webp', 0.82);
  if (webp.startsWith('data:image/webp')) {
    return webp;
  }
  return canvas.toDataURL('image/png');
}
