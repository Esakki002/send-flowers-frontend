export type GiftLanguage = 'en' | 'ta';
export type Occasion = 'birthday' | 'anniversary' | 'apology' | 'longDistance' | 'justBecause' | 'valentine' | 'christmas';

type OccasionTemplate = {
  icon: Occasion;
  label: Record<GiftLanguage, string>;
  message: Record<GiftLanguage, string>;
};

export const occasionTemplates: Record<Occasion, OccasionTemplate> = {
  valentine: {
    icon: 'valentine',
    label: { en: 'Valentine’s Day', ta: 'காதலர் தினம்' },
    message: {
      en: 'Happy Valentine’s Day! Every day with you is a reason to celebrate. Thank you for filling my world with warmth and love. This rose is for you.',
      ta: 'இனிய காதலர் தின வாழ்த்துகள்! உன்னோடு இருக்கும் ஒவ்வொரு நாளும் ஒரு கொண்டாட்டம். என் உலகை அன்பால் நிரப்பியதற்கு நன்றி. இந்த ரோஜா உனக்காக.',
    },
  },
  christmas: {
    icon: 'christmas',
    label: { en: 'Christmas', ta: 'கிறிஸ்துமஸ்' },
    message: {
      en: 'Merry Christmas! May your home be filled with warmth, your heart with joy, and the days ahead with beautiful memories. Sending you a rose with love.',
      ta: 'இனிய கிறிஸ்துமஸ் வாழ்த்துகள்! உன் இல்லம் அன்பாலும் இதயம் மகிழ்ச்சியாலும், வரும் நாட்கள் இனிய நினைவுகளாலும் நிறைந்திருக்கட்டும். அன்புடன் இந்த ரோஜா.',
    },
  },
  birthday: {
    icon: 'birthday',
    label: { en: 'Birthday', ta: 'பிறந்தநாள்' },
    message: {
      en: 'Happy birthday! May this day bring you the same warmth, joy and love you bring into my life. Here is a little rose to celebrate you.',
      ta: 'இனிய பிறந்தநாள் வாழ்த்துகள்! என் வாழ்க்கையில் நீ கொண்டு வரும் மகிழ்ச்சியும் அன்பும் உனக்கும் எப்போதும் கிடைக்கட்டும். உனக்காக இந்தச் சின்ன ரோஜா.',
    },
  },
  anniversary: {
    icon: 'anniversary',
    label: { en: 'Anniversary', ta: 'ஆண்டு நிறைவு' },
    message: {
      en: 'Happy anniversary! Every little moment with you has become a beautiful memory. I am so grateful for our journey together and everything still to come.',
      ta: 'இனிய ஆண்டு நிறைவு வாழ்த்துகள்! உன்னோடு கழித்த ஒவ்வொரு நொடியும் அழகான நினைவாகிவிட்டது. நம் பயணத்திற்கும் இன்னும் வரப்போகும் இனிய நாட்களுக்கும் என் நன்றி.',
    },
  },
  apology: {
    icon: 'apology',
    label: { en: 'I’m sorry', ta: 'மன்னிப்புக் கேட்க' },
    message: {
      en: 'I’m sorry for hurting you. I value you and the trust between us. I want to listen, learn from this, and do better. This rose is a small reminder of how much you mean to me.',
      ta: 'உன்னை வருத்தியதற்கு மனமார மன்னிப்புக் கேட்கிறேன். உன்னையும் நமக்கிடையிலான நம்பிக்கையையும் மதிக்கிறேன். உன் உணர்வுகளைக் கேட்டு, என் தவறைத் திருத்திக் கொள்ள விரும்புகிறேன். என் அன்பின் சிறு அடையாளம் இந்த ரோஜா.',
    },
  },
  longDistance: {
    icon: 'longDistance',
    label: { en: 'Long distance', ta: 'தொலைவில் இருந்தாலும்' },
    message: {
      en: 'Miles may keep us apart, but you are never far from my thoughts. Until we meet again, let this rose bring a little piece of my heart to yours.',
      ta: 'எவ்வளவு தொலைவில் இருந்தாலும் என் நினைவில் நீ எப்போதும் அருகில்தான். மீண்டும் சந்திக்கும் வரை, என் அன்பின் ஒரு சிறு பகுதியை இந்த ரோஜா உன்னிடம் கொண்டு சேர்க்கட்டும்.',
    },
  },
  justBecause: {
    icon: 'justBecause',
    label: { en: 'Just because', ta: 'அன்பைச் சொல்ல' },
    message: {
      en: 'No special reason, just a little reminder that you make my ordinary days feel extraordinary. I’m lucky to have you in my life.',
      ta: 'சிறப்பான காரணம் எதுவும் இல்லை; என் சாதாரண நாட்களையும் நீ அழகாக்குகிறாய் என்பதைச் சொல்லத்தான் இந்த ரோஜா. என் வாழ்க்கையில் நீ இருப்பது எனக்கு மகிழ்ச்சி.',
    },
  },
};

export const templateCopy = {
  en: {
    title: 'Find the right words',
    subtitle: 'Choose an occasion for an editable message. Nothing is added until you choose to use it.',
    use: 'Use this message',
    replace: 'Replace my message',
    added: 'Message added. Make it your own below.',
  },
  ta: {
    title: 'உங்கள் அன்பை வார்த்தைகளில் சொல்லுங்கள்',
    subtitle: 'ஒரு தருணத்தைத் தேர்ந்தெடுத்து மாதிரி செய்தியைப் பாருங்கள். நீங்கள் விரும்பினால் மட்டுமே அது சேர்க்கப்படும்.',
    use: 'இந்தச் செய்தியைப் பயன்படுத்து',
    replace: 'என் செய்தியை மாற்று',
    added: 'செய்தி சேர்க்கப்பட்டது. கீழே உங்கள் விருப்பப்படி மாற்றலாம்.',
  },
};
