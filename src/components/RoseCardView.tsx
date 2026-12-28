import React, {useState} from 'react';
import BrandIcon from '../icons/BrandIcon';
import { publicReferralHref } from '../utils/analytics';
import { useTranslation } from 'react-i18next';
import RoseViewer from './RoseViewer';
import HeartIcon from '../icons/HeartIcon';
import VoicePlayer from './VoicePlayer';
import {giftRecipientCopy, giftColorFilters, giftBackgrounds, normalizeGiftOptions, type GiftOptions} from '../utils/giftRecipient';

export interface SharedRoseCard {
  senderName: string;
  recipientName: string;
  message: string;
  language: 'en' | 'ta';
  audioData?: string;
  giftOptions?: GiftOptions;
}

const FestiveDecor = () => <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
  {[['8%','12%'],['85%','16%'],['80%','83%'],['12%','87%']].map(([left,top],i)=>
    <span key={i} className="absolute text-[#ffe1a3]/35" style={{left,top}}><BrandIcon name={i % 2 ? "snow" : "spark"} className="h-6 w-6"/></span>
  )}
</div>;

const RoseCardView: React.FC<{ card: SharedRoseCard; sample?: boolean }> = ({ card, sample = false }) => {
  const { t } = useTranslation();
  const copy = giftRecipientCopy(card.language);
  const options = normalizeGiftOptions(card.giftOptions);
  const color = options?.color ?? 'red', background = options?.background ?? 'romantic';
  const theme = giftBackgrounds[background];
  const [revealed, setRevealed] = useState(false);
  const homeUrl = card.language === 'ta' ? '/ta' : '/';
  const glow = {background:`radial-gradient(circle at 50% 45%,${theme.glow},transparent 70%)`};
  if (!sample && options?.surprise && !revealed) {
    return <main className="relative min-h-dvh flex items-center justify-center overflow-hidden text-white px-4 py-10" style={{background:theme.surface}} lang={card.language} data-gift-background={background}>
      {background === 'christmas' && <FestiveDecor/>}
      <div className="absolute inset-0 pointer-events-none" style={glow}/>
      <section className="relative w-full max-w-lg rounded-2xl border border-white/15 p-7 sm:p-10 text-center space-y-5" style={{background:theme.panel}}>
        <div aria-hidden="true" className="gift-seal" style={{color:theme.accent}}><BrandIcon name="gift"/></div>
        <h1 className="text-3xl sm:text-4xl font-serif" style={{color:theme.accent}}>{copy.revealTitle}</h1>
        <p className="text-[#fceef2]">{copy.revealBody}</p>
        <button type="button" onClick={()=>setRevealed(true)} className="w-full rounded-2xl bg-[#be123c] hover:bg-[#9f1239] text-white font-semibold px-5 py-4 shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">{copy.reveal}</button>
      </section>
    </main>;
  }
  return (
    <main className="relative w-full min-h-dvh text-white" style={{background:theme.surface}} lang={card.language} data-gift-background={background}>
      <div className="absolute inset-0 pointer-events-none" style={glow}/>
      {background === 'christmas' && <FestiveDecor/>}
      <div className="relative z-10 w-full min-h-dvh max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-start lg:justify-between lg:gap-8 xl:gap-14 px-3 sm:px-6 lg:px-10 py-4 sm:py-5 lg:py-8 gap-3">
        {/* Fixed minimum canvas height, not a viewport-clipped message box. */}
        <section className="relative w-full lg:w-[55%] flex items-center justify-center flex-none h-[min(46dvh,440px)] min-h-[240px] lg:h-[65dvh] lg:min-h-[350px] lg:sticky lg:top-8">
          <div className="absolute inset-4 sm:inset-8 pointer-events-none blur-3xl" style={glow}/>
          <div className="relative w-full h-full" data-gift-color={color} role="img" aria-label={copy.colors[color] + (card.language === 'ta' ? ' ரோஜா' : ' rose')} style={{filter:giftColorFilters[color]}}>
            <RoseViewer className="h-full w-full" loadingClassName="bg-transparent" interactive={true} cameraDistanceMultiplier={1.05}/>
          </div>
        </section>

        <section className="w-full lg:w-[45%] max-w-xl mx-auto lg:mx-0 shrink-0 pb-1 sm:pb-0">
          <div className="rounded-2xl border border-white/15 p-4 sm:p-6 lg:p-7 shadow-[0_16px_50px_rgba(0,0,0,0.5)] text-left space-y-3 sm:space-y-3.5" style={{background:theme.panel}}>
            {sample && (
              <div className="flex items-center justify-between gap-3 border-b border-white/15 pb-3">
                <span className="inline-flex rounded-full bg-rose-300/15 px-3 py-1 text-xs font-semibold text-rose-100">{t('sample.badge', { lng: card.language })}</span>
                <a data-sf-click={sample ? "sample_back" : undefined} href={publicReferralHref(homeUrl)} className="text-xs underline underline-offset-4" style={{color:theme.accent}}>{t('sample.back', { lng: card.language })}</a>
              </div>
            )}
            <div className="flex items-center gap-2">
              <HeartIcon className="h-4 w-4 shrink-0" />
              <p className="break-words text-xs font-semibold uppercase tracking-[0.15em]" style={{color:theme.accent}}>
                {card.recipientName || copy.someone}
              </p>
            </div>
            <h1 className="text-lg text-white sm:text-xl font-medium break-words">
              <span className="font-sans italic font-semibold" style={{color:theme.accent}}>{card.senderName || copy.someone}</span>
              {sample ? t('sample.sentRose', { lng: card.language }) : copy.sent}
            </h1>
            <hr className="border-0 border-t border-white/15"/>
            {options?.photoData && <figure className="space-y-2">
              <img className="w-full max-h-[420px] object-contain rounded-xl bg-black/20 border border-white/10" src={options.photoData} alt={copy.photoAlt} decoding="async"/>
              <figcaption className="text-sm text-center italic" style={{color:theme.accent}}>{copy.memory}</figcaption>
            </figure>}
            <p className="whitespace-pre-wrap break-words font-sans text-base sm:text-lg italic leading-relaxed text-[#fceef2]">{card.message}</p>
            <div className="text-right pt-0.5 break-words">
              <span className="font-sans italic text-sm sm:text-base" style={{color:theme.accent}}>— {card.senderName || copy.someone}</span>
            </div>
            {card.audioData && <div id="voice-message-container" className="pt-2 border-t border-white/15"><VoicePlayer audioSrc={card.audioData}/></div>}
            <div className="pt-3 border-t border-white/15 space-y-2">
              <p className="text-sm text-[#fceef2]">{sample ? t('sample.description', {lng:card.language}) : copy.sendBackHint}</p>
              <a data-sf-click={sample ? "sample_create" : undefined} href={sample ? publicReferralHref(`${homeUrl}#create`) : `${homeUrl}?returnGift=1#create`} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#be123c] hover:bg-[#9f1239] px-4 py-3 text-sm font-semibold text-white shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                <HeartIcon className="h-4 w-4 shrink-0"/>
                {sample ? `${t('sample.create', {lng:card.language})} • ₹99` : copy.sendBack}
              </a>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};

export default RoseCardView;
