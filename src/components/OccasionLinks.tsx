import React from 'react';
import BrandIcon from '../icons/BrandIcon';
import { useTranslation } from 'react-i18next';
import { slugs, occasions, occasionPath } from '../content/occasions.mjs';

export default function OccasionLinks() {
  const { i18n } = useTranslation();
  const lang = i18n.language === 'ta' ? 'ta' : 'en';
  return <section id="occasions" className="py-12 sm:py-16 px-4 sm:px-6 bg-[var(--background)]">
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <p className="text-xs font-semibold text-[var(--secondary)] tracking-wider uppercase mb-2">{lang === 'ta' ? 'அன்பின் தருணங்கள்' : 'Little moments, big feelings'}</p>
        <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--primary)]">{lang === 'ta' ? 'ஒவ்வொரு சிறப்பு நாளுக்கும் ஒரு ரோஜா' : 'A rose for every occasion'}</h2>
        <p className="text-sm sm:text-base text-[var(--muted)] mt-3">{lang === 'ta' ? 'உங்கள் சிறப்பு நாளுக்கு ஏற்ற வாழ்த்து யோசனைகள்.' : 'Find inspiration for the moment you want to celebrate.'}</p>
      </div>
      <div className="occasion-link-grid grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
        {slugs.map(slug => {
          const item = occasions[slug];
          return <a data-sf-click="occasion_link" key={slug} href={occasionPath(slug,lang)} className="occasion-link-card flex min-w-0 items-center gap-3 rounded-xl p-3 sm:p-4">
            <span className="occasion-link-icon"><BrandIcon name={item.icon} className="w-5 h-5"/></span>
            <span className="min-w-0 flex-1 font-medium text-sm text-[var(--primary)] break-words">{item[lang].name}</span><BrandIcon name="arrow" className="occasion-link-arrow h-4 w-4 shrink-0"/>
          </a>;
        })}
      </div>
    </div>
  </section>;
}
