import React from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import RoseCardView, { type SharedRoseCard } from '../components/RoseCardView';

// The sample is entirely fictional, local to the browser, and never creates
// an order, fetches a recipient's card, or initiates a checkout.
const SampleRose: React.FC = () => {
  const { pathname } = useLocation();
  const { t } = useTranslation();
  const language = pathname.startsWith('/ta/') ? 'ta' : 'en';
  const card: SharedRoseCard = {
    senderName: t('sample.sender', { lng: language }),
    recipientName: t('sample.recipient', { lng: language }),
    message: t('sample.message', { lng: language }),
    language,
  };

  return <RoseCardView card={card} sample />;
};

export default SampleRose;
