import React from 'react';
import type { GiftLanguage } from '../utils/occasionTemplates';
import { buildWhatsAppShareUrl } from '../utils/whatsapp';

const WhatsAppShare: React.FC<{ shareUrl: string; language: GiftLanguage }> = ({ shareUrl, language }) => {
  const href = buildWhatsAppShareUrl(shareUrl, language);
  if (!href) return null;
  return (
    <div className="w-full space-y-1.5">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2 min-h-11 w-full rounded-lg bg-[#147D45] hover:bg-[#116939] px-4 py-2.5 text-sm font-semibold text-white transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147D45] focus-visible:ring-offset-2"
      >
        <span aria-hidden="true">↗</span>
        {language === 'ta' ? 'WhatsApp வழியாகப் பகிர்' : 'Share on WhatsApp'}
      </a>
      <p className="text-[0.7rem] leading-relaxed text-[var(--muted)]">
        {language === 'ta' ? 'WhatsApp-இல் பெறுநரைத் தேர்ந்தெடுத்து அனுப்பலாம்.' : 'Choose who to send it to in WhatsApp.'}
      </p>
    </div>
  );
};

export default WhatsAppShare;
