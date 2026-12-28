import React from 'react';
import { useTranslation } from 'react-i18next';
import { publicReferralHref, track } from '../utils/analytics';
import HeartIcon from '../icons/HeartIcon';

const ProductDemo: React.FC = () => {
  const { t, i18n } = useTranslation();
  const tamil = i18n.language === 'ta';

  return (
    <section id="demo" aria-labelledby="demo-heading" className="scroll-mt-20 py-16 sm:py-20 bg-gradient-to-b from-[var(--background)] via-[var(--soft-pink)]/40 to-[var(--background)] dark:from-[var(--background)] dark:via-[#1e0e1a]/60 dark:to-[var(--background)]">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs uppercase tracking-[0.28em] text-[var(--accent)] font-semibold">{t('demo.eyebrow')}</p>
          <h2 id="demo-heading" className="text-3xl md:text-4xl font-serif text-[var(--primary)] mt-2">{t('demo.title')}</h2>
          <p className="text-sm sm:text-base text-[var(--muted)] mt-3">{t('demo.subtitle')}</p>
        </div>
        <div className="mt-8 grid lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] items-center gap-7 lg:gap-10">
          <figure className="rounded-2xl overflow-hidden border border-[var(--secondary)]/25 bg-[#251722] shadow-[0_18px_42px_rgba(74,18,43,0.15)]">
            <video data-sf-click="demo_video"
              onPlay={() => track('demo')}
              controls
              playsInline
              preload="none"
              poster="/media/sendflowers-demo-poster.webp"
              className="block w-full aspect-[8/5] object-contain"
              aria-label={t('demo.videoLabel')}
            >
              <source src="/media/sendflowers-demo.mp4" type="video/mp4" />
              <track kind="captions" src="/media/sendflowers-demo.en.vtt" srcLang="en" label="English" />
              <track kind="captions" src="/media/sendflowers-demo.ta.vtt" srcLang="ta" label="தமிழ்" default={tamil} />
              {t('demo.videoFallback')}
            </video>
            <figcaption className="px-4 py-3 text-xs text-rose-100 border-t border-rose-300/20 text-center">{t('demo.caption')}</figcaption>
          </figure>
          <div className="space-y-4 text-left max-w-md mx-auto lg:mx-0">
            <div className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 bg-[var(--secondary)]/10 text-[var(--secondary)] dark:text-rose-200 border border-[var(--secondary)]/20 text-xs font-semibold">
              <HeartIcon className="w-3.5 h-3.5" /> {t('demo.freeBadge')}
            </div>
            <h3 className="text-2xl font-serif font-bold text-[var(--primary)]">{t('demo.tryTitle')}</h3>
            <p className="text-[var(--text)] leading-relaxed">{t('demo.tryDescription')}</p>
            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 pt-1">
              <a data-sf-click="demo_sample" onClick={() => track('demo')} href={publicReferralHref(tamil ? '/ta/demo/rose' : '/demo/rose')} className="hero-secondary-cta px-5 py-3 rounded-xl font-semibold text-sm text-center justify-center">{t('hero.ctaSample')}</a>
              <a data-sf-click="demo_create" href="#create" className="hero-primary-cta px-5 py-3 rounded-xl font-semibold text-sm text-center justify-center">{t('hero.ctaSend')} • ₹99</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductDemo;
