import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { isChristmasSeason } from '../utils/season.mjs';
import { occasionPath } from '../content/occasions.mjs';
import BrandIcon from '../icons/BrandIcon';
import '../styles/christmas.css';

const flakes = Array.from({length: 12}, (_, i) => ({
  left: `${(i * 17 + 9) % 100}%`,
  '--snow-size': `${i % 3 + 3}px`,
  '--snow-speed': `${8 + (i % 5) * 2}s`,
  '--snow-delay': `-${i * 2}s`,
  '--snow-drift': `${i % 2 ? 30 : -27}px`,
} as React.CSSProperties));

export function HolidaySnow({paused}: {paused: boolean}) {
  return <div className={`christmas-snow ${paused ? 'christmas-snow-paused' : ''}`} aria-hidden="true">
    {flakes.map((style,i) => <span key={i} style={style} />)}
  </div>;
}

export default function ChristmasTheme({children}: {children: React.ReactNode}) {
  const { i18n } = useTranslation();
  const [active,setActive] = useState(() => isChristmasSeason());
  const [paused,setPaused] = useState(false);
  const language = i18n.language === 'ta' ? 'ta' : 'en';
  const tamil = language === 'ta';
  useEffect(() => {
    const check = () => setActive(isChristmasSeason());
    const interval = window.setInterval(check, 60_000);
    document.addEventListener('visibilitychange', check);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', check);
    };
  },[]);
  // This wrapper stays mounted after the seasonal date changes, preserving the home/hero state.
  return <div className={active ? 'christmas-active' : undefined}>
    {active && <div className="christmas-banner">
      <div className="christmas-banner-inner">
        <span className="christmas-banner-icon"><BrandIcon name="christmas" className="w-5 h-5"/></span>
        <div className="christmas-banner-copy">
          <strong>{tamil ? 'இனிய கிறிஸ்துமஸ்!' : 'Merry Christmas!'}</strong>
          <span className="christmas-banner-secondary">{tamil ? 'சிறப்பு நாள் பரிசுகள்' : 'A rose for the holidays'}</span>
        </div>
        <a href={occasionPath('christmas',language)} className="christmas-banner-link">{tamil ? 'பண்டிகைப் பரிசு' : 'Festive gifts'} <BrandIcon name="arrow" className="w-4 h-4"/></a>
        <button type="button" className="christmas-snow-toggle" aria-pressed={paused} aria-label={paused ? (tamil ? 'பனி தொடங்கு' : 'Resume snow') : (tamil ? 'பனி நிறுத்து' : 'Pause snow')} title={paused ? (tamil ? 'பனி தொடங்கு' : 'Resume snow') : (tamil ? 'பனி நிறுத்து' : 'Pause snow')} onClick={()=>setPaused(p=>!p)}>
          <BrandIcon name={paused ? 'play' : 'pause'} className="w-4 h-4"/>
        </button>
      </div>
    </div>}
    <div className="christmas-hero-wrapper">
      {children}
      {active && <HolidaySnow paused={paused} />}
    </div>
  </div>;
}
