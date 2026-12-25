import React, { useRef, useState } from 'react';
import { BACKGROUNDS, BACKGROUND_PREVIEWS, compressMemoryPhoto, GiftOptions, localDateTimeValue, MAX_UNLOCK_MS, ROSE_COLORS, ROSE_SWATCHES } from '../utils/giftOptions';
import type { GiftLanguage } from '../utils/occasionTemplates';

export const customizationCopy = {
  en: {
    title: 'Make it yours', description: 'Choose the look and reveal for your rose.',
    color: 'Rose color', background: 'Background', surprise: 'Surprise reveal',
    surpriseHelp: 'The recipient taps to reveal your message.',
    photo: 'Memory photo (optional)', photoHelp: 'JPEG, PNG or WebP, up to 10 MB. Resized on this device; anyone with the gift link can view your photo after the unlock.',
    selectPhoto: 'Choose photo', removePhoto: 'Remove photo', photoBusy: 'Preparing photo…',
    invalidPhoto: 'Could not prepare the photo. Try a different JPEG, PNG or WebP image under 10 MB.',
    photoAlt: 'Your selected memory photo',
    lock: 'Unlock on a special date', lockHelp: 'Choose your local date and time. The card unlocks at the same moment for your recipient. Email delivery, if selected, is sent now, not on the unlock date.',
    lockLabel: 'Unlock date and time (your local time)', invalidUnlock: 'Choose a valid future date and time within the next 365 days.',
    red: 'Red', pink: 'Pink', cream: 'Cream', purple: 'Purple',
    romantic: 'Romantic', midnight: 'Midnight', garden: 'Garden', christmas: 'Christmas',
    livePreview: 'Live preview', surprisePreview: 'Surprise reveal enabled', lockedPreview: 'Scheduled reveal',
    busySubmit: 'Wait for your photo to finish preparing.',
  },
  ta: {
    title: 'உங்கள் விருப்பப்படி அலங்கரிக்கவும்', description: 'ரோஜாவின் தோற்றத்தையும் திறக்கும் முறையையும் தேர்ந்தெடுக்கவும்.',
    color: 'ரோஜாவின் நிறம்', background: 'பின்னணி', surprise: 'ஆச்சரியமாகத் திறக்கவும்',
    surpriseHelp: 'பெறுநர் தட்டிய பிறகு உங்கள் செய்தியைப் பார்க்கலாம்.',
    photo: 'நினைவுப் படம் (விருப்பம்)', photoHelp: '10 MB வரை JPEG, PNG அல்லது WebP. இந்தச் சாதனத்திலேயே அளவு குறைக்கப்படும். பரிசு இணைப்பைக் கொண்ட எவரும் அட்டை திறந்த பிறகு படத்தைப் பார்க்கலாம்.',
    selectPhoto: 'படத்தைத் தேர்ந்தெடு', removePhoto: 'படத்தை நீக்கு', photoBusy: 'படம் தயாராகிறது…',
    invalidPhoto: 'படத்தைத் தயாரிக்க முடியவில்லை. 10 MB-க்கு குறைவான வேறொரு JPEG, PNG அல்லது WebP படத்தை முயற்சிக்கவும்.',
    photoAlt: 'நீங்கள் தேர்ந்தெடுத்த நினைவுப் படம்',
    lock: 'சிறப்பான நாளில் திறக்கவும்', lockHelp: 'உங்கள் உள்ளூர் தேதி, நேரத்தைத் தேர்ந்தெடுக்கவும். பெறுநருக்கும் அதே நேரத்தில் அட்டை திறக்கும். மின்னஞ்சல் தேர்வு செய்தால் அது இப்போதே அனுப்பப்படும்; திறக்கும் நாளில் அல்ல.',
    lockLabel: 'திறக்கும் தேதி மற்றும் நேரம் (உங்கள் உள்ளூர் நேரம்)', invalidUnlock: 'அடுத்த 365 நாட்களுக்குள் சரியான எதிர்கால தேதி மற்றும் நேரத்தைத் தேர்ந்தெடுக்கவும்.',
    red: 'சிவப்பு', pink: 'இளஞ்சிவப்பு', cream: 'கிரீம்', purple: 'ஊதா',
    romantic: 'காதல்', midnight: 'நள்ளிரவு', garden: 'தோட்டம்', christmas: 'கிறிஸ்துமஸ்',
    livePreview: 'உடனடி முன்னோட்டம்', surprisePreview: 'ஆச்சரியத் திறப்பு இயக்கப்பட்டுள்ளது', lockedPreview: 'குறித்த நேரத்தில் திறக்கும்',
    busySubmit: 'படம் தயாராகும் வரை காத்திருக்கவும்.',
  },
};

interface Props {
  value: GiftOptions;
  onChange: (next: GiftOptions) => void;
  language: GiftLanguage;
  locked: boolean;
  unlockLocal: string;
  onLockChange: (locked: boolean) => void;
  onUnlockChange: (date: string) => void;
  photoBusy: boolean;
  onPhotoBusy: (busy: boolean) => void;
  disabled?: boolean;
}
const GiftCustomization: React.FC<Props> = ({ value, onChange, language, locked, unlockLocal, onLockChange, onUnlockChange, photoBusy, onPhotoBusy, disabled }) => {
  const copy = customizationCopy[language];
  const [error, setError] = useState('');
  const generation = useRef(0);
  const latest = useRef(value);
  latest.current = value;
  const fileRef = useRef<HTMLInputElement>(null);
  const patch = (parts: Partial<GiftOptions>) => onChange({ ...latest.current, ...parts });
  const pick = async (file?: File) => {
    if (!file) return;
    const id = ++generation.current;
    setError('');
    onPhotoBusy(true);
    try {
      const photoData = await compressMemoryPhoto(file);
      if (generation.current === id) patch({ photoData });
    } catch {
      if (generation.current === id) setError('invalidPhoto');
    } finally {
      if (generation.current === id) onPhotoBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };
  const remove = () => {
    generation.current++;
    onPhotoBusy(false);
    setError('');
    patch({ photoData: undefined });
    if (fileRef.current) fileRef.current.value = '';
  };
  const minDate = localDateTimeValue(new Date(Math.ceil((Date.now() + 1) / 60000) * 60000));
  const maxDate = localDateTimeValue(new Date(Date.now() + MAX_UNLOCK_MS));
  return (
    <fieldset disabled={disabled} className="min-w-0 rounded-xl border border-[var(--secondary)]/25 bg-[var(--soft-pink)]/25 dark:bg-white/[0.06] p-3.5 space-y-4">
      <legend className="px-1 text-sm font-semibold text-[var(--primary)]">{copy.title}</legend>
      <p className="text-xs leading-relaxed text-[var(--muted)]">{copy.description}</p>
      <div role="group" aria-label={copy.color} className="space-y-2">
        <p className="text-xs font-semibold text-[var(--primary)]">{copy.color}</p>
        <div className="grid grid-cols-2 gap-2">
          {ROSE_COLORS.map(color => <button type="button" key={color} aria-pressed={value.color === color} onClick={() => patch({ color })}
            className={`glass-choice min-h-11 rounded-lg flex items-center gap-2 px-2.5 py-2 border text-xs font-semibold text-[var(--primary)] ${value.color === color ? 'glass-choice-selected' : ''}`}>
            <span aria-hidden="true" className="shrink-0 w-5 h-5 rounded-full border border-black/10" style={{ backgroundColor: ROSE_SWATCHES[color] }} />{copy[color]}
          </button>)}
        </div>
      </div>
      <div role="group" aria-label={copy.background} className="space-y-2">
        <p className="text-xs font-semibold text-[var(--primary)]">{copy.background}</p>
        <div className="grid grid-cols-2 gap-2">
          {BACKGROUNDS.map(background => <button type="button" key={background} aria-pressed={value.background === background} onClick={() => patch({ background })}
            className={`glass-choice min-h-11 rounded-lg flex items-center gap-2 px-2.5 py-2 border text-xs font-semibold text-[var(--primary)] ${value.background === background ? 'glass-choice-selected' : ''}`}>
            <span aria-hidden="true" className="shrink-0 w-5 h-5 rounded-md border border-black/10" style={{ background: BACKGROUND_PREVIEWS[background] }} />{copy[background]}
          </button>)}
        </div>
      </div>
      <label className="flex gap-3 items-start rounded-lg border border-[var(--secondary)]/20 bg-[var(--background)]/40 p-3 cursor-pointer">
        <input type="checkbox" checked={value.surprise} onChange={e => patch({ surprise: e.target.checked })} className="mt-1 shrink-0 h-4 w-4 accent-rose-600" />
        <span><span className="block text-sm font-semibold text-[var(--primary)]">{copy.surprise}</span><span className="block text-xs text-[var(--muted)] mt-1 leading-relaxed">{copy.surpriseHelp}</span></span>
      </label>
      <div className="space-y-2">
        <p className="text-xs font-semibold text-[var(--primary)]">{copy.photo}</p>
        <p className="text-xs leading-relaxed text-[var(--muted)]">{copy.photoHelp}</p>
        <div className="flex flex-wrap items-center gap-2">
          <label className="glass-choice min-h-10 px-3 py-2 flex items-center rounded-lg cursor-pointer focus-within:ring-2 focus-within:ring-[var(--secondary)] text-xs font-semibold text-[var(--primary)]">
            {copy.selectPhoto}
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" aria-label={copy.selectPhoto} className="sr-only" disabled={disabled || photoBusy} onChange={e => void pick(e.target.files?.[0])} />
          </label>
          {value.photoData && <><img src={value.photoData} alt={copy.photoAlt} className="h-14 w-14 object-cover rounded-md" /><button type="button" onClick={remove} className="min-h-10 text-xs font-semibold text-[var(--primary)] underline">{copy.removePhoto}</button></>}
        </div>
        {photoBusy && <p role="status" className="text-xs text-[var(--muted)]">{copy.photoBusy}</p>}
        {error && <p role="alert" className="text-xs text-[var(--primary)]">{copy.invalidPhoto}</p>}
      </div>
      <div className="space-y-2">
        <label className="flex gap-3 items-start rounded-lg border border-[var(--secondary)]/20 bg-[var(--background)]/40 p-3 cursor-pointer">
          <input type="checkbox" checked={locked} onChange={e => onLockChange(e.target.checked)} className="mt-1 shrink-0 h-4 w-4 accent-rose-600" />
          <span><span className="block text-sm font-semibold text-[var(--primary)]">{copy.lock}</span><span className="block text-xs text-[var(--muted)] mt-1 leading-relaxed">{copy.lockHelp}</span></span>
        </label>
        {locked && <label className="block min-w-0 text-xs font-semibold text-[var(--primary)]">{copy.lockLabel}
          <input type="datetime-local" value={unlockLocal} required min={minDate} max={maxDate} onChange={e => onUnlockChange(e.target.value)} className="glass-control mt-1 w-full min-w-0 max-w-full rounded-md p-2 text-sm text-[var(--text)] focus:ring-[var(--secondary)]" />
        </label>}
      </div>
    </fieldset>
  );
};
export default GiftCustomization;
