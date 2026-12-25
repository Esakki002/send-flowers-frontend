import React, { useState } from 'react';
import { GiftLanguage, Occasion, occasionTemplates, templateCopy } from '../utils/occasionTemplates';

interface Props {
  language: GiftLanguage;
  message: string;
  onUse: (message: string) => void;
}

const OccasionTemplates: React.FC<Props> = ({ language, message, onUse }) => {
  const [selected, setSelected] = useState<Occasion | null>(() => {
    if (typeof window === 'undefined') return null;
    const occasion = new URLSearchParams(window.location.search).get('occasion');
    return occasion && Object.prototype.hasOwnProperty.call(occasionTemplates, occasion) ? occasion as Occasion : null;
  });
  const copy = templateCopy[language];
  const suggestion = selected ? occasionTemplates[selected].message[language] : '';
  const alreadyUsed = !!suggestion && message === suggestion;

  return (
    <div className="rounded-xl border border-[var(--secondary)]/25 bg-[var(--soft-pink)]/30 dark:bg-white/[0.06] p-3.5 space-y-3">
      <div>
        <h3 className="text-sm font-semibold text-[var(--primary)]">{copy.title}</h3>
        <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">{copy.subtitle}</p>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label={copy.title}>
        {(Object.keys(occasionTemplates) as Occasion[]).map((key) => {
          const template = occasionTemplates[key];
          const active = selected === key;
          return (
            <button
              type="button"
              key={key}
              aria-pressed={active}
              onClick={() => setSelected(active ? null : key)}
              className={`glass-choice min-h-10 rounded-full border px-3 py-2 text-xs font-semibold leading-snug text-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--secondary)] transition ${active ? 'glass-choice-selected' : 'border-[var(--secondary)]/20'}`}
            >
              <span aria-hidden="true" className="mr-1">{template.icon}</span>{template.label[language]}
            </button>
          );
        })}
      </div>
      {selected && (
        <div className="rounded-lg bg-[var(--background)]/70 dark:bg-white/[0.04] border border-[var(--secondary)]/15 p-3 space-y-2.5">
          <p className="text-sm leading-relaxed text-[var(--text)]">{suggestion}</p>
          {alreadyUsed ? (
            <p role="status" className="text-xs font-medium text-[var(--primary)]">{copy.added}</p>
          ) : (
            <button
              type="button"
              className="min-h-10 w-full sm:w-auto px-4 py-2 rounded-lg bg-gradient-to-r from-[#e0597d] to-[#a0325d] text-white text-xs font-semibold shadow-sm hover:brightness-110 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--secondary)]"
              onClick={() => onUse(suggestion)}
            >
              {message.trim() ? copy.replace : copy.use}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default OccasionTemplates;
