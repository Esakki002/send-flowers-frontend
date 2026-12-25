import type { GiftLanguage } from './occasionTemplates';

/** Accept the already-resolved card link only; never add recipient information. */
export const buildWhatsAppShareUrl = (shareUrl: string, language: GiftLanguage): string => {
  try {
    const url = new URL(shareUrl);
    if (!['http:', 'https:'].includes(url.protocol) || !url.pathname || url.pathname === '/' || url.username || url.password) return '';
    const message = language === 'ta'
      ? 'உங்களுக்காக ஒரு சிறப்பு ரோஜா 🌹'
      : 'A special rose for you 🌹';
    return 'https://wa.me/?text=' + encodeURIComponent(message + '\n' + url.href);
  } catch {
    return '';
  }
};
