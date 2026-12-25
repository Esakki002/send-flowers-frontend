export const ROSE_COLORS = ['red', 'pink', 'cream', 'purple'] as const;
export const BACKGROUNDS = ['romantic', 'midnight', 'garden', 'christmas'] as const;
export type RoseColor = typeof ROSE_COLORS[number];
export type GiftBackground = typeof BACKGROUNDS[number];
export type GiftOptions = {
  color: RoseColor;
  background: GiftBackground;
  surprise: boolean;
  photoData?: string;
  unlockAt?: string;
};
export const MAX_PHOTO_BYTES = 100_000;
export const MAX_UNLOCK_MS = 365 * 24 * 60 * 60 * 1000;
export const ROSE_SWATCHES: Record<RoseColor, string> = {
  red: '#c42349', pink: '#e99aaf', cream: '#f4ddb3', purple: '#9b67be',
};
export const ROSE_COLOR_FILTERS: Record<RoseColor, string> = {
  red: 'none', pink: 'hue-rotate(-12deg) saturate(.72) brightness(1.28)',
  cream: 'grayscale(.70) sepia(.38) brightness(1.45)',
  purple: 'hue-rotate(-48deg) saturate(.9) brightness(1.15)',
};
export const BACKGROUND_PREVIEWS: Record<GiftBackground, string> = {
  romantic: 'radial-gradient(ellipse at 50% 28%, #fff2f0 0%, #edbdc6 45%, #c17e99 100%)',
  midnight: 'radial-gradient(ellipse at 50% 36%, #56527d 0%, #272746 50%, #131420 100%)',
  garden: 'radial-gradient(ellipse at 50% 28%, #f8f2d2 0%, #b9d1a7 45%, #6e987c 100%)',
  christmas: 'radial-gradient(circle at 50% 25%, #cda956 0%, #32664e 45%, #183e2c 100%)',
};

export function localDateTimeValue(date: Date): string {
  const n = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${n(date.getMonth() + 1)}-${n(date.getDate())}T${n(date.getHours())}:${n(date.getMinutes())}`;
}

/** Interpret the calendar input in the sender's current local timezone. */
export function unlockDateToIso(value: string, now = Date.now()): string {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) throw new Error('invalidUnlock');
  const date = new Date(value);
  const epoch = date.getTime();
  if (!Number.isFinite(epoch) || localDateTimeValue(date) !== value || epoch <= now || epoch > now + MAX_UNLOCK_MS) {
    throw new Error('invalidUnlock');
  }
  return date.toISOString();
}

export function decodedJpegBytes(dataUrl: string): number {
  const prefix = 'data:image/jpeg;base64,';
  if (!dataUrl.startsWith(prefix)) return Infinity;
  const payload = dataUrl.slice(prefix.length);
  if (!payload || payload.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(payload)) return Infinity;
  return payload.length / 4 * 3 - (payload.endsWith('==') ? 2 : payload.endsWith('=') ? 1 : 0);
}

/** Local decode + canvas export removes source metadata; only the bounded JPEG is returned. */
export async function compressMemoryPhoto(file: File): Promise<string> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size === 0 || file.size > 10_000_000) {
    throw new Error('invalidPhoto');
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('invalidPhoto'));
      img.src = url;
    });
    if (!img.naturalWidth || !img.naturalHeight || img.naturalWidth * img.naturalHeight > 40_000_000) {
      throw new Error('invalidPhoto');
    }
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('invalidPhoto');
    for (const longSide of [640, 480, 320, 240]) {
      const scale = Math.min(1, longSide / Math.max(img.naturalWidth, img.naturalHeight));
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      for (const quality of [0.85, 0.7, 0.5, 0.35]) {
        const jpeg = canvas.toDataURL('image/jpeg', quality);
        if (decodedJpegBytes(jpeg) <= MAX_PHOTO_BYTES) return jpeg;
      }
    }
    throw new Error('invalidPhoto');
  } finally {
    URL.revokeObjectURL(url);
  }
}
