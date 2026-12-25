import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import RoseIcon from '../icons/RoseIcon';
import { getApiUrl } from '../utils/api';
import RoseCardView, { type SharedRoseCard } from '../components/RoseCardView';

const isSharedRoseCard = (value: unknown): value is SharedRoseCard => {
  if (!value || typeof value !== 'object') return false;
  const card = value as Record<string, unknown>;
  return (
    typeof card.senderName === 'string' &&
    typeof card.recipientName === 'string' &&
    typeof card.message === 'string' &&
    (card.language === 'en' || card.language === 'ta')
  );
};

const Receiver: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [card, setCard] = useState<SharedRoseCard | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [invalidLink, setInvalidLink] = useState<boolean>(false);

  useEffect(() => {
    const encodedCard = new URLSearchParams(window.location.search).get('card');
    let cachedAudio: string | null = null;
    let hasInitialCard = false;

    if (id) {
      try {
        cachedAudio =
          sessionStorage.getItem(`sf_card_audio_${id}`) ||
          localStorage.getItem(`sf_card_audio_${id}`);
      } catch {}
    }

    if (encodedCard) {
      try {
        const parsed: unknown = JSON.parse(encodedCard);
        if (isSharedRoseCard(parsed)) {
          setCard({
            ...parsed,
            audioData: parsed.audioData || cachedAudio || undefined,
          });
          hasInitialCard = true;
          setLoading(false);
        }
      } catch {
        // Fall back to API fetch
      }
    }

    if (id) {
      fetch(getApiUrl(`/api/card/${encodeURIComponent(id)}`))
        .then((res) => {
          if (!res.ok) throw new Error('Card not found');
          return res.json();
        })
        .then((data) => {
          if (isSharedRoseCard(data)) {
            const finalAudio = data.audioData || cachedAudio || undefined;
            if (data.audioData) {
              try {
                sessionStorage.setItem(`sf_card_audio_${id}`, data.audioData);
              } catch {}
            }
            setCard((prev) => ({
              ...(prev || {}),
              ...data,
              audioData: finalAudio,
            }));
            setInvalidLink(false);
          } else if (!hasInitialCard) {
            setInvalidLink(true);
          }
        })
        .catch((err) => {
          console.warn('API card fetch error, using fallback:', err);
          if (!hasInitialCard) {
            setInvalidLink(true);
          }
        })
        .finally(() => {
          setLoading(false);
        });
    } else if (!hasInitialCard) {
      setInvalidLink(true);
      setLoading(false);
    }
  }, [id]);

  if (loading) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center bg-[#251722] px-4 text-white gap-3">
        <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#831843] to-[#f47293] flex items-center justify-center text-[#fce7f3] shadow-lg shadow-pink-950/40 animate-bounce">
          <RoseIcon className="w-6 h-6" />
        </div>
        <p className="text-center font-sans text-sm tracking-wide text-[#fceef2] animate-pulse">
          Opening your rose card...
        </p>
      </main>
    );
  }

  if (invalidLink || !card) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#251722] px-4 text-white">
        <p role="alert" className="text-center text-[#fceef2]">
          This rose card link is invalid or incomplete.
        </p>
      </main>
    );
  }

  return <RoseCardView card={card} />;
};

export default Receiver;
