import React from 'react';

export type BrandIconName = 'birthday' | 'anniversary' | 'apology' | 'valentine' | 'christmas' | 'longDistance' | 'justBecause' | 'gift' | 'lock' | 'calendar' | 'photo' | 'search' | 'mail' | 'qr' | 'link' | 'history' | 'snow' | 'spark' | 'pause' | 'play' | 'arrow' | 'check' | 'message' | 'upload';

/** Decorative, consistent stroke icons. The adjacent label supplies the accessible name. */
export default function BrandIcon({ name, className = 'w-5 h-5' }: {name: BrandIconName; className?: string}) {
  return <svg aria-hidden="true" focusable="false" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
    <use href={`/icons/gift-icons.svg#${name}`}/>
  </svg>;
}
