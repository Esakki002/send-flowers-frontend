import React from 'react';
import { useTranslation } from 'react-i18next';
import RoseViewer from './RoseViewer';
import HeartIcon from '../icons/HeartIcon';
import VoicePlayer from './VoicePlayer';

export interface SharedRoseCard {
  senderName: string;
  recipientName: string;
  message: string;
  language: 'en' | 'ta';
  audioData?: string;
}

const RoseCardView: React.FC<{ card: SharedRoseCard; sample?: boolean }> = ({ card, sample = false }) => {
  const { t } = useTranslation();
  const homeUrl = card.language === 'ta' ? '/ta' : '/';
  return (
    <main className={`relative w-full flex flex-col justify-between bg-[radial-gradient(ellipse_at_50%_25%,#4a2238_0%,#2c1825_55%,#1c1019_100%)] text-white ${sample ? 'min-h-dvh' : 'h-[100dvh] max-h-[100dvh] overflow-hidden'}`}>
      {/* Background ambient lighting */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(244,114,147,0.25),transparent_75%)] pointer-events-none" />

      {/* Main Responsive Layout:
          - Mobile / Tablet Portrait: Full 100dvh flex stack with Rose expanding in upper space and Message Box docked to the bottom with zero dead space
          - Laptop / Desktop / Tablet Landscape: Balanced side-by-side view with large canvas and zero scroll needed
      */}
      <div className={`relative z-10 w-full max-w-7xl mx-auto flex flex-col justify-between lg:flex-row lg:items-center lg:justify-between lg:gap-8 xl:gap-14 px-3 sm:px-6 lg:px-10 py-2.5 sm:py-5 lg:py-8 ${sample ? 'min-h-dvh gap-3' : 'h-full'}`}>

        {/* 3D Rose Canvas Area - Flexibly fills available space without pushing content off-screen */}
        <section className={`relative w-full lg:w-[55%] flex items-center justify-center ${sample ? 'flex-none lg:flex-1 h-[min(50dvh,480px)] min-h-[230px] lg:h-[65dvh] lg:min-h-[350px]' : 'flex-1 min-h-0'}`}>
          <div className="absolute inset-4 sm:inset-8 bg-[radial-gradient(circle_at_50%_45%,rgba(244,114,147,0.22),transparent_65%)] pointer-events-none blur-3xl" />
          <RoseViewer
            className="h-full w-full"
            loadingClassName="bg-transparent"
            interactive={true}
            cameraDistanceMultiplier={1.05}
          />
        </section>

        {/* Name and Message Box - Fitted directly to the screen */}
        <section className="w-full lg:w-[45%] max-w-xl mx-auto lg:mx-0 shrink-0 pb-1 sm:pb-0">
          <div className="rounded-2xl border border-[#f47293]/30 bg-[#2c1825]/90 backdrop-blur-md p-4 sm:p-6 lg:p-7 shadow-[0_16px_50px_rgba(0,0,0,0.5)] text-left space-y-2.5 sm:space-y-3.5">
            {sample && (
              <div className="flex items-center justify-between gap-3 border-b border-[#f47293]/20 pb-3">
                <span className="inline-flex rounded-full bg-rose-300/15 px-3 py-1 text-xs font-semibold text-rose-100">{t('sample.badge', { lng: card.language })}</span>
                <a href={homeUrl} className="text-xs text-[#fae0b2] underline underline-offset-4">{t('sample.back', { lng: card.language })}</a>
              </div>
            )}
            {/* Recipient badge */}
            <div className="flex items-center gap-2">
              <HeartIcon className="h-3.5 w-3.5 shrink-0 text-[#fae0b2]" />
              <p className="truncate text-xs font-semibold uppercase tracking-[0.22em] text-[#fae0b2]">
                {card?.recipientName ?? 'Someone special'}
              </p>
            </div>

            {/* Sender headline */}
            <p className="text-lg text-white sm:text-xl font-medium">
              <span className="font-sans italic font-semibold text-[#fae0b2]">{card?.senderName ?? 'Someone'}</span>
              {sample ? t('sample.sentRose', { lng: card.language }) : ' sent you a rose'}
            </p>

            <hr className="border-0 border-t border-[#f47293]/20" />

            {/* Heartfelt message */}
            <p className="whitespace-pre-wrap break-words font-sans text-base sm:text-lg italic leading-relaxed text-[#fceef2]">
              {card?.message ?? 'A message for that special person...'}
            </p>

            {/* Signature */}
            <div className="text-right pt-0.5">
              <span className="font-sans italic text-sm sm:text-base text-[#fae0b2]">
                — {card?.senderName ?? 'Someone'}
              </span>
            </div>

            {/* Voice Message Player */}
            {card.audioData && (
              <div id="voice-message-container" className="pt-2 border-t border-[#f47293]/15">
                <VoicePlayer audioSrc={card.audioData} />
              </div>
            )}
            {sample && (
              <div className="pt-3 border-t border-[#f47293]/20 space-y-2">
                <p className="text-sm text-[#fceef2]">{t('sample.description', { lng: card.language })}</p>
                <a href={`${homeUrl}#create`} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#be123c] hover:bg-[#9f1239] px-4 py-3 text-sm font-semibold text-white shadow-lg">
                  <HeartIcon className="h-4 w-4 shrink-0" />
                  {t('sample.create', { lng: card.language })} • ₹99
                </a>
              </div>
            )}
          </div>
        </section>

      </div>
    </main>
  );
};

export default RoseCardView;
