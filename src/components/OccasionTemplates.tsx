import React, { useState } from 'react';
import BrandIcon from '../icons/BrandIcon';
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
    <div className="gift-section space-y-3">
      <div>
        <h3 className="text-sm font-semibold text-[var(--primary)]">{copy.title}</h3>
        <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">{copy.subtitle}</p>
      </div>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={copy.title}>
        {(Object.keys(occasionTemplates) as Occasion[]).map((key) => {
          const template = occasionTemplates[key];
          const active = selected === key;
          return (
            <button
              type="button"
              key={key}
              aria-pressed={active}
              onClick={() => setSelected(active ? null : key)}
              className={`gift-chip ${active ? 'gift-chip-active' : ''}`}
            >
              <BrandIcon name={template.icon} className="h-4 w-4 shrink-0"/>{template.label[language]}
            </button>
          );
        })}
      </div>
      {selected && (
        <div className="gift-suggestion space-y-2.5">
          <p className="text-sm leading-relaxed text-[var(--text)]">{suggestion}</p>
          {alreadyUsed ? (
            <p role="status" className="text-xs font-medium text-[var(--primary)]">{copy.added}</p>
          ) : (
            <button
              type="button"
              className="gift-quiet-button min-h-10 w-full sm:w-auto px-4 py-2"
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
