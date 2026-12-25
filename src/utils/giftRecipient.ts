export type GiftColor = 'red' | 'pink' | 'cream' | 'purple';
export type GiftBackground = 'romantic' | 'midnight' | 'garden' | 'christmas';
export interface GiftOptions {
  color: GiftColor;
  background: GiftBackground;
  surprise: boolean;
  photoData?: string;
  unlockAt?: string;
}
export interface LockedGift {
  locked: true;
  unlockAt: string;
  serverTime: string;
  language: 'en' | 'ta';
}

export function normalizeGiftOptions(value: unknown): GiftOptions | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const v = value as Record<string, unknown>;
  const color = ['red', 'pink', 'cream', 'purple'].includes(String(v.color)) ? v.color as GiftColor : 'red';
  const background = ['romantic', 'midnight', 'garden', 'christmas'].includes(String(v.background)) ? v.background as GiftBackground : 'romantic';
  // Only server-returned raster images, never SVG or executable/remote URL inputs.
  const photoData = typeof v.photoData === 'string' && v.photoData.length <= 137000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v.photoData) ? v.photoData : undefined;
  return {color, background, surprise: v.surprise === true, photoData, unlockAt: typeof v.unlockAt === 'string' ? v.unlockAt : undefined};
}

export function parseLockedGift(value: unknown): LockedGift | null {
  if (!value || typeof value !== 'object') return null;
  const v = value as Record<string, unknown>;
  if (v.locked !== true || typeof v.unlockAt !== 'string' || !Number.isFinite(Date.parse(v.unlockAt))
    || typeof v.serverTime !== 'string' || !Number.isFinite(Date.parse(v.serverTime))
    || (v.language !== 'en' && v.language !== 'ta')) return null;
  return { locked: true, unlockAt: v.unlockAt, serverTime: v.serverTime, language: v.language };
}

export function msUntilUnlock(gift: LockedGift, elapsedMs: number): number {
  return Math.max(0, Date.parse(gift.unlockAt) - Date.parse(gift.serverTime) - Math.max(0, elapsedMs));
}
export function countdownParts(ms: number) {
  let seconds = Math.ceil(Math.max(0, ms) / 1000);
  const days = Math.floor(seconds / 86400);
  seconds %= 86400;
  const hours = Math.floor(seconds / 3600);
  seconds %= 3600;
  return {days, hours, minutes: Math.floor(seconds / 60), seconds: seconds % 60};
}

const copy = {
 en: {
  loading: 'Opening your rose card…', invalid: 'This rose card link is invalid or incomplete.',
  retry: 'Try again', lockedTitle: 'A special surprise awaits', lockedBody: 'Your sender has chosen a special moment for this gift to open.',
  checking: 'Checking whether your gift is ready…', opensAt: 'Opens at', countdown: 'Time until your gift unlocks',
  days:'Days', hours:'Hours', minutes:'Minutes', seconds:'Seconds',
  waiting: 'The gift is still locked. We’ll check again shortly.',
  revealTitle:'Someone has a surprise for you', revealBody:'A little moment made just for you.', reveal:'Open your gift',
  sent:' sent you a rose', memory:'A memory to cherish', photoAlt:'A memory photo included with your rose',
  sendBack:'Send flowers back', sendBackHint:'Make a rose of your own for someone special.',
  someone:'Someone special', colors:{red:'Red',pink:'Pink',cream:'Cream',purple:'Purple'},
 },
 ta: {
  loading:'உங்கள் ரோஜா அட்டை திறக்கப்படுகிறது…', invalid:'இந்த ரோஜா அட்டையின் இணைப்பு செல்லாது அல்லது முழுமையற்றது.',
  retry:'மீண்டும் முயலவும்', lockedTitle:'ஒரு சிறப்புப் பரிசு காத்திருக்கிறது', lockedBody:'உங்கள் பரிசைத் திறக்க அனுப்பியவர் ஒரு சிறப்பான நேரத்தைத் தேர்ந்தெடுத்துள்ளார்.',
  checking:'உங்கள் பரிசு தயாராக உள்ளதா எனச் சரிபார்க்கிறது…', opensAt:'திறக்கும் நேரம்', countdown:'பரிசு திறக்க மீதமுள்ள நேரம்',
  days:'நாட்கள்', hours:'மணி', minutes:'நிமிடம்', seconds:'விநாடி',
  waiting:'பரிசு இன்னும் பூட்டப்பட்டுள்ளது. விரைவில் மீண்டும் சரிபார்க்கப்படும்.',
  revealTitle:'உங்களுக்காக ஒரு ஆச்சரியப் பரிசு', revealBody:'உங்களுக்காக மட்டுமே உருவாக்கப்பட்ட ஒரு சிறிய தருணம்.', reveal:'உங்கள் பரிசைத் திறக்கவும்',
  sent:' உங்களுக்கு ஒரு ரோஜாவை அனுப்பியுள்ளார்', memory:'போற்றிப் பாதுகாக்க ஒரு நினைவு', photoAlt:'ரோஜாவுடன் இணைக்கப்பட்ட நினைவுப் படம்',
  sendBack:'பதிலுக்கு ரோஜா அனுப்புங்கள்', sendBackHint:'உங்கள் அன்புக்குரியவருக்காக ஒரு ரோஜாவை உருவாக்குங்கள்.',
  someone:'அன்புக்குரியவர்', colors:{red:'சிவப்பு',pink:'இளஞ்சிவப்பு',cream:'வெண்மை',purple:'ஊதா'},
 }
};
export const giftRecipientCopy = (language: 'en' | 'ta') => copy[language];

export const giftColorFilters: Record<GiftColor, string> = {
  red: 'none', pink: 'hue-rotate(-12deg) saturate(.72) brightness(1.28)',
  cream: 'grayscale(.70) sepia(.38) brightness(1.45)',
  purple: 'hue-rotate(-48deg) saturate(.9) brightness(1.15)',
};
export const giftBackgrounds: Record<GiftBackground, {surface:string; glow:string; accent:string; panel:string}> = {
  romantic:{surface:'radial-gradient(ellipse at 50% 25%,#4a2238 0%,#2c1825 55%,#1c1019 100%)',glow:'rgba(244,114,147,.25)',accent:'#fae0b2',panel:'#2c1825'},
  midnight:{surface:'radial-gradient(ellipse at 50% 25%,#32365b 0%,#181d36 55%,#080f21 100%)',glow:'rgba(143,160,255,.24)',accent:'#e2ddff',panel:'#1a2037'},
  garden:{surface:'radial-gradient(ellipse at 50% 25%,#315747 0%,#1a332a 60%,#0b1d16 100%)',glow:'rgba(169,233,157,.24)',accent:'#e2efb8',panel:'#19382d'},
  christmas:{surface:'radial-gradient(ellipse at 50% 25%,#344e3e 0%,#1b3024 55%,#142019 100%)',glow:'rgba(250,224,178,.24)',accent:'#ffe1a3',panel:'#173326'},
};
