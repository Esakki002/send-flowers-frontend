import React from 'react';
import { useTranslation } from 'react-i18next';
import { slugs, occasions, occasionPath } from '../content/occasions.mjs';

export default function OccasionLinks() {
  const { i18n } = useTranslation();
  const lang = i18n.language === 'ta' ? 'ta' : 'en';
  return <section id="occasions" className="py-12 sm:py-16 px-4 sm:px-6 bg-[var(--background)]">
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-7">
        <p className="text-xs font-semibold text-[var(--secondary)] tracking-wider uppercase mb-2">{lang === 'ta' ? 'அன்பின் தருணங்கள்' : 'Little moments, big feelings'}</p>
        <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--primary)]">{lang === 'ta' ? 'ஒவ்வொரு சிறப்பு நாளுக்கும் ஒரு ரோஜா' : 'A rose for every occasion'}</h2>
        <p className="text-sm sm:text-base text-[var(--muted)] mt-3">{lang === 'ta' ? 'உங்கள் சிறப்பு நாளுக்கு ஏற்ற வாழ்த்து யோசனைகள்.' : 'Find inspiration for the moment you want to celebrate.'}</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        {slugs.map(slug => {
          const item = occasions[slug];
          return <a key={slug} href={occasionPath(slug,lang)} className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col gap-2 min-w-0 text-center hover:shadow-lg transition-shadow focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--secondary)]">
            <span className="text-3xl" aria-hidden="true">{item.emoji}</span>
            <span className="font-semibold text-sm sm:text-base text-[var(--primary)] break-words">{item[lang].name}</span>
            <span className="text-xs text-[var(--muted)]">{lang === 'ta' ? 'பாருங்கள்' : 'Explore'} <span aria-hidden="true">→</span></span>
          </a>;
        })}
      </div>
    </div>
  </section>;
}
