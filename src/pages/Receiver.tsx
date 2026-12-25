import React, { useState, useEffect, useRef } from 'react';
import BrandIcon from '../icons/BrandIcon';
import { useParams, useLocation } from 'react-router-dom';
import RoseIcon from '../icons/RoseIcon';
import { getApiUrl } from '../utils/api';
import RoseCardView, { type SharedRoseCard } from '../components/RoseCardView';
import { normalizeGiftOptions, parseLockedGift, msUntilUnlock, countdownParts, giftRecipientCopy, type LockedGift } from '../utils/giftRecipient';

const isSharedRoseCard = (value: unknown): value is SharedRoseCard => {
  if (!value || typeof value !== 'object') return false;
  const card = value as Record<string, unknown>;
  return card.locked !== true && typeof card.senderName === 'string' &&
    typeof card.recipientName === 'string' && typeof card.message === 'string' &&
    (card.language === 'en' || card.language === 'ta');
};

type ReceiverState =
  | { id: string; kind: 'loading' | 'invalid' }
  | { id: string; kind: 'locked'; gift: LockedGift; receivedAt: number }
  | { id: string; kind: 'open'; card: SharedRoseCard };

const LockedScreen: React.FC<{ gift: LockedGift; receivedAt: number; onDue: () => void }> = ({gift, receivedAt, onDue}) => {
  const copy = giftRecipientCopy(gift.language);
  const [remaining, setRemaining] = useState(() => msUntilUnlock(gift, performance.now() - receivedAt));
  const dueCalled = useRef(false);
  const callback = useRef(onDue);
  callback.current = onDue;
  useEffect(() => {
    dueCalled.current = false;
    let retry: ReturnType<typeof setTimeout> | undefined;
    const update = () => {
      const ms = msUntilUnlock(gift, performance.now() - receivedAt);
      setRemaining(ms);
      if (ms <= 0 && !dueCalled.current) {
        dueCalled.current = true;
        // Allow clocks/propagation a moment to align, and avoid a tight
        // refetch loop if the server still responds locked after deadline.
        retry = setTimeout(() => callback.current(), 2500);
      }
    };
    update();
    const timer = setInterval(update, 1000);
    return () => { clearInterval(timer); if (retry) clearTimeout(retry); };
  }, [gift, receivedAt]);
  const parts = countdownParts(remaining);
  const opensAt = new Intl.DateTimeFormat(gift.language === 'ta' ? 'ta-IN' : 'en-IN', {dateStyle:'medium',timeStyle:'short'}).format(new Date(gift.unlockAt));
  return (
    <main className="min-h-dvh flex items-center justify-center bg-[radial-gradient(ellipse_at_top,#693148,#261421_65%,#150b14)] px-4 py-10 text-white" lang={gift.language}>
      <section className="w-full max-w-lg rounded-2xl bg-[#271623]/90 border border-pink-300/15 p-7 sm:p-10 text-center space-y-5">
        <div aria-hidden="true" className="gift-seal text-[#fae0b2]"><BrandIcon name="calendar"/></div>
        <h1 className="font-serif text-3xl sm:text-4xl text-[#ffe0e8]">{copy.lockedTitle}</h1>
        <p className="text-[#fceef2]">{copy.lockedBody}</p>
        <div aria-label={copy.countdown} role="timer" className="grid grid-cols-4 gap-2">
          {(['days','hours','minutes','seconds'] as const).map(key => <div key={key} className="rounded-lg border border-pink-200/15 bg-pink-200/5 px-1 py-3">
            <p className="tabular-nums text-2xl sm:text-3xl font-bold">{String(parts[key]).padStart(2,'0')}</p>
            <p className="text-[11px] sm:text-xs text-[#fceef2]">{copy[key]}</p>
          </div>)}
        </div>
        <p className="text-sm text-pink-100">{copy.opensAt} <time dateTime={gift.unlockAt}>{opensAt}</time></p>
        {remaining === 0 && <p role="status" className="text-sm text-pink-100">{copy.waiting}</p>}
      </section>
    </main>
  );
};

const Receiver: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { pathname, search } = useLocation();
  const routeLanguage = pathname.startsWith('/ta/') ? 'ta' : 'en';
  const copy = giftRecipientCopy(routeLanguage);
  const [state, setState] = useState<ReceiverState>({id:'',kind:'loading'});
  const [attempt, setAttempt] = useState(0);
  const securedId = id || '';

  // Private gift links are for their recipients, not search-engine listings.
  useEffect(() => {
    const tags = [['robots', 'noindex, nofollow, noarchive'], ['referrer', 'no-referrer']].map(([name, content]) => {
      const tag = document.createElement('meta');
      tag.name = name;
      tag.content = content;
      document.head.appendChild(tag);
      return tag;
    });
    return () => tags.forEach(tag => tag.remove());
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const currentId = securedId;
    const load = async () => {
      if (!currentId) {setState({id:currentId,kind:'invalid'}); return;}
      // No optimistic query or cached gift content. Only the server can
      // determine whether a real order is unlocked.
      try {
        const res = await fetch(getApiUrl(`/api/card/${encodeURIComponent(currentId)}`), {signal:controller.signal,cache:'no-store'});
        if (!active) return;
        if (!res.ok) {
          // Only old, non-opaque IDs with an explicit 404 may represent a
          // pre-database URL-encoded legacy card. A newly-issued opaque card
          // or network failure never uses this fallback.
          if (res.status === 404 && !/^rose-[0-9a-f]{32}$/i.test(currentId)) {
            const encoded = new URLSearchParams(search).get('card');
            if (encoded) {
              const parsed = JSON.parse(encoded);
              if (isSharedRoseCard(parsed) && !parsed.giftOptions) {
                setState({id:currentId,kind:'open',card:{
                  senderName:parsed.senderName,recipientName:parsed.recipientName,
                  message:parsed.message,language:parsed.language,audioData:parsed.audioData,
                }});
                return;
              }
            }
          }
          setState({id:currentId,kind:'invalid'}); return;
        }
        const data: unknown = await res.json();
        if (!active) return;
        const receivedAt = performance.now();
        if (data && typeof data === 'object' && (data as Record<string, unknown>).locked === true) {
          const gift = parseLockedGift(data);
          setState(gift ? {id:currentId,kind:'locked',gift,receivedAt} : {id:currentId,kind:'invalid'});
          return;
        }
        if (!isSharedRoseCard(data)) {setState({id:currentId,kind:'invalid'}); return;}
        const giftOptions = normalizeGiftOptions(data.giftOptions);
        // If a response includes new options but is not explicitly locked,
        // trust the backend's decision; don't use the device clock.
        let cachedAudio: string | null = null;
        if (!data.audioData && !giftOptions) {
          try {
            cachedAudio = sessionStorage.getItem(`sf_card_audio_${currentId}`) || localStorage.getItem(`sf_card_audio_${currentId}`);
          } catch {}
        }
        if (data.audioData) {
          try { sessionStorage.setItem(`sf_card_audio_${currentId}`,data.audioData); } catch {}
        }
        setState({id:currentId,kind:'open',card:{...data,giftOptions,audioData:data.audioData || cachedAudio || undefined}});
      } catch {
        if (active) setState({id:currentId,kind:'invalid'});
      }
    };
    load();
    return () => {active=false;controller.abort();};
  }, [securedId, search, attempt]);

  if (state.id !== securedId || state.kind === 'loading') {
    return <main className="flex min-h-dvh flex-col items-center justify-center bg-[#251722] px-4 text-white gap-3" lang={routeLanguage}>
      <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#831843] to-[#f47293] flex items-center justify-center text-[#fce7f3] shadow-lg shadow-pink-950/40 motion-safe:animate-bounce"><RoseIcon className="w-6 h-6" /></div>
      <p role="status" className="text-center text-sm text-[#fceef2]">{copy.loading}</p>
    </main>;
  }
  if (state.kind === 'invalid') {
    return <main className="flex min-h-dvh flex-col gap-4 items-center justify-center bg-[#251722] px-4 text-white" lang={routeLanguage}>
      <p role="alert" className="text-center text-[#fceef2]">{copy.invalid}</p>
      <button type="button" className="rounded-lg bg-[#be123c] px-5 py-3 font-semibold" onClick={() => {setState({id:securedId,kind:'loading'});setAttempt(x=>x+1);}}>{copy.retry}</button>
    </main>;
  }
  if (state.kind === 'locked') return <LockedScreen gift={state.gift} receivedAt={state.receivedAt} onDue={() => setAttempt(x=>x+1)} />;
  return <RoseCardView key={securedId} card={state.card} />;
};

export default Receiver;
