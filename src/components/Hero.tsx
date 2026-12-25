import { track } from '../utils/analytics';
import React from 'react';
import { useTranslation } from 'react-i18next';
import RoseViewer from '../components/RoseViewer';
import RoseIcon from '../icons/RoseIcon';
import HeartIcon from '../icons/HeartIcon';

const Hero: React.FC = () => {
  const { t, i18n } = useTranslation();
  return (
    <section id="hero" className="hero-section">
      <div className="hero-content max-w-7xl mx-auto px-4 pt-24 pb-12 min-h-screen flex flex-col md:flex-row items-center justify-between">
        {/* Left Text */}
        <div className="hero-copy md:w-1/2 space-y-4 sm:space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--secondary)]/10 dark:bg-white/10 border border-[var(--secondary)]/25 dark:border-rose-300/35 text-[var(--secondary)] dark:text-rose-200 text-xs font-semibold tracking-wider uppercase">
            <HeartIcon className="w-3.5 h-3.5 text-[var(--secondary)] dark:text-rose-300" />
            <span>{t('hero.eyebrow')}</span>
          </div>

          <h1 className="text-[2.2rem] sm:text-5xl lg:text-6xl font-serif font-bold text-[var(--primary)] leading-[1.15] tracking-tight">
            {t('hero.title')}
          </h1>

          <p className="text-base sm:text-lg text-[var(--text)] font-normal leading-relaxed">
            {t('hero.subtitle')}
          </p>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 pt-2">
            <a href="#create" className="hero-primary-cta py-3 px-7 rounded-xl font-medium gap-2 shadow-lg">
              <RoseIcon className="w-4 h-4 text-[#fce7f3]" />
              <span>{t('hero.ctaSend')} • ₹99</span>
            </a>
            <a onClick={() => track('demo')} href={i18n.language === "ta" ? "/ta/demo/rose" : "/demo/rose"} className="hero-secondary-cta py-3 px-6 rounded-xl font-medium">
              {t('hero.ctaSample')}
            </a>
          </div>

          <div className="flex items-center gap-6 pt-3 text-xs text-[var(--muted)] font-medium">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Instant Delivery
            </span>
            <span>•</span>
            <span>No App or Login</span>
            <span>•</span>
            <span>Voice & Soundwave</span>
          </div>
        </div>

        {/* Right Visual */}
        <div className="hero-visual w-full md:w-1/2 mt-5 md:mt-0 flex justify-center items-center">
          <div className="hero-rose-frame w-full max-w-[340px] sm:max-w-md lg:max-w-lg aspect-square min-h-[280px]">
            <RoseViewer className="w-full h-full" cameraDistanceMultiplier={0.92} elevationDeg={14} />
          </div>
          {/* Original lightweight illustration; visible only inside the active holiday wrapper. */}
          <img src="/media/sendflowers-christmas-scene.svg" alt="" aria-hidden="true" className="christmas-scene" width="560" height="210" />
        </div>
      </div>
    </section>
  );
};

export default Hero;
