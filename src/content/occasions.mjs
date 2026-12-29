/** Content shared by the static SEO generator, SPA fallback, and home index. */
export const origin = 'https://sendflowers.site';
export const slugs = ['birthday', 'anniversary', 'apology', 'valentine', 'christmas'];
export const occasions = {
  birthday: {
    icon: 'birthday', accent: 'birthday',
    en: {
      name: 'Birthday', title: 'A birthday rose they can keep', description: 'Send a personalized digital birthday rose with a heartfelt message, voice note or memory photo. Share a little surprise with someone you love.',
      intro: 'When you can’t be there to celebrate, a little surprise can make someone feel remembered. Give them a rose with the words only you could write.',
      tips: [['Make it personal', 'Mention a favourite memory from the past year, or something you hope they get to experience in the next.'], ['Add your own voice', 'Record a warm birthday wish. It feels different from a copied greeting.'], ['Share it on their big day', 'Create your card, choose a reveal time if you like, and send the link to the person you’re celebrating.']],
      example: 'Happy birthday! I hope today gives you just as many reasons to smile as you give me. Here’s a little rose to remind you how special you are.',
    },
    ta: {
      name: 'பிறந்தநாள்', title: 'நினைவில் நிற்கும் பிறந்தநாள் ரோஜா', description: 'அன்பான செய்தி, குரல் பதிவு அல்லது புகைப்படத்துடன் ஒரு டிஜிட்டல் பிறந்தநாள் ரோஜாவை அனுப்புங்கள்.',
      intro: 'நேரில் வாழ்த்த முடியாதபோது, உங்கள் அன்பை நினைவூட்டும் ஒரு சிறிய பரிசை அனுப்புங்கள். நீங்கள் மட்டுமே சொல்லக்கூடிய வார்த்தைகளுடன் ஒரு ரோஜாவைப் பரிசளியுங்கள்.',
      tips: [['தனிப்பட்ட நினைவு', 'கடந்த ஆண்டின் அழகான நினைவையோ, வரவிருக்கும் ஆண்டுக்கான உங்கள் ஆசையையோ எழுதுங்கள்.'], ['உங்கள் குரலில் வாழ்த்து', 'நீங்களே குரல் பதிவு செய்து பிறந்தநாள் வாழ்த்தைத் தெரிவியுங்கள்.'], ['சிறப்பு நாளில் பகிருங்கள்', 'அட்டையை உருவாக்கி, விரும்பினால் திறக்கும் நேரத்தைத் தேர்வு செய்து இணைப்பைப் பகிருங்கள்.']],
      example: 'இனிய பிறந்தநாள் வாழ்த்துகள்! உன் முகத்தில் எப்போதும் புன்னகை இருக்கட்டும். நீ எவ்வளவு சிறப்பானவர் என்பதை நினைவூட்ட இந்தச் சிறிய ரோஜா.',
    },
  },
  anniversary: {
    icon: 'anniversary', accent: 'anniversary',
    en: {
      name: 'Anniversary', title: 'An anniversary rose for your favourite person', description: 'Celebrate an anniversary with a digital rose, a personal love note, and a memory photo. Make a surprise that opens on your special date.',
      intro: 'From your first hello to the little moments you share today, your story deserves a keepsake. Send a rose with a memory only the two of you understand.',
      tips: [['Remember where it began', 'Write about the first time you met or the moment you knew they were special.'], ['Choose a meaningful look', 'Pick a flower colour and background that remind you of your favourite day together.'], ['Plan a reveal', 'Set an unlock date and time for your anniversary and share the link ahead of time.']],
      example: 'Every ordinary day with you has turned into something worth remembering. Happy anniversary, my favourite person. I’d choose you all over again.',
    },
    ta: {
      name: 'ஆண்டு விழா', title: 'உங்கள் அன்புக்குரியவருக்கான ஆண்டு விழா ரோஜா', description: 'அன்பு நிறைந்த செய்தி, புகைப்படம், சிறப்பு நாளில் திறக்கும் பரிசுடன் உங்கள் ஆண்டு விழாவைக் கொண்டாடுங்கள்.',
      intro: 'முதல் சந்திப்பில் தொடங்கி இன்று வரை நீங்கள் பகிர்ந்த எல்லா சிறிய தருணங்களும் அழகான நினைவுகள். அந்த நினைவுகளுடன் ஒரு ரோஜாவைப் பரிசளியுங்கள்.',
      tips: [['முதல் சந்திப்பை நினைவுகூருங்கள்', 'நீங்கள் முதலில் சந்தித்த நாள் அல்லது அது சிறப்பான தருணமாக மாறியதை எழுதுங்கள்.'], ['அழகான தோற்றத்தைத் தேர்வுசெய்யுங்கள்', 'உங்கள் நினைவுகளுக்குப் பொருத்தமான ரோஜா நிறத்தையும் பின்னணியையும் தேர்வுசெய்யுங்கள்.'], ['சிறப்பு நேரத்தை அமைக்கவும்', 'ஆண்டு விழா நாளில் திறக்கும் நேரத்தைத் தேர்வுசெய்து முன்பே இணைப்பைப் பகிருங்கள்.']],
      example: 'உன்னுடன் இருக்கும் ஒவ்வொரு சாதாரண நாளும் அழகான நினைவாகிவிட்டது. இனிய ஆண்டு விழா வாழ்த்துகள். மீண்டும் வாய்ப்பு கிடைத்தாலும் உன்னையே தேர்வுசெய்வேன்.',
    },
  },
  apology: {
    icon: 'apology', accent: 'apology',
    en: {
      name: 'Apology', title: 'A gentle rose to say you’re sorry', description: 'Send a thoughtful digital apology rose with honest words and an optional voice note. A small gesture to accompany a sincere apology.',
      intro: 'A gift can’t erase what happened, but thoughtful words can be a beginning. Use a rose to express your apology without asking for anything in return.',
      tips: [['Be specific and honest', 'Name what you did, acknowledge how it affected them, and avoid excuses.'], ['Keep the message simple', 'A few sincere sentences mean more than a long explanation that puts pressure on them.'], ['Give them space', 'Send the link once. Let them decide when or whether they want to respond.']],
      example: 'I’m sorry for hurting you. I understand that my words mattered, and I want to do better. Please take all the time you need.',
    },
    ta: {
      name: 'மன்னிப்பு', title: 'மன்னிப்புக் கேட்க அன்பான ஒரு ரோஜா', description: 'உண்மையான வார்த்தைகளும் விருப்பமான குரல் பதிவும் கொண்ட ஒரு டிஜிட்டல் ரோஜா மூலம் மன்னிப்புக் கேளுங்கள்.',
      intro: 'ஒரு பரிசால் நடந்ததை மாற்ற முடியாது. ஆனால் உண்மையான வார்த்தைகள் ஒரு நல்ல தொடக்கமாகலாம். பதிலை எதிர்பார்க்காமல் உங்கள் மன்னிப்பைத் தெரிவியுங்கள்.',
      tips: [['உண்மையாகப் பேசுங்கள்', 'நீங்கள் செய்த தவறையும் அதனால் ஏற்பட்ட பாதிப்பையும் ஒப்புக்கொள்ளுங்கள்.'], ['எளிமையாக எழுதுங்கள்', 'சில உண்மையான வார்த்தைகள் நீண்ட விளக்கத்தைவிட அர்த்தமுள்ளவை.'], ['அவர்களுக்கு நேரம் கொடுங்கள்', 'ஒருமுறை இணைப்பைப் பகிருங்கள். எப்போது பதிலளிப்பது என்பதை அவர்கள் தீர்மானிக்கட்டும்.']],
      example: 'உன்னை வருத்தியதற்கு மன்னித்துவிடு. என் வார்த்தைகளால் உனக்கு ஏற்பட்ட பாதிப்பைப் புரிந்துகொள்கிறேன். உனக்குத் தேவையான நேரத்தை எடுத்துக்கொள்.',
    },
  },
  valentine: {
    icon: 'valentine', accent: 'valentine',
    en: {
      name: 'Valentine’s Day', title: 'A Valentine’s rose, even from miles away', description: 'Send a digital Valentine’s Day rose with a love letter, photo or voice note. A romantic online surprise for someone special.',
      intro: 'Distance doesn’t have to get in the way of a Valentine’s Day surprise. Send a digital rose carrying your own words, your voice and a little piece of your story.',
      tips: [['Write the words you mean', 'Tell them one thing you love about them that they might not know.'], ['Add a shared memory', 'Choose a photo you’re comfortable sharing with the recipient and make the card feel like yours.'], ['Make it a surprise', 'Share the private gift link so they can open it in their own browser.']],
      example: 'No matter how far apart we are, you’re always my favourite thought. Happy Valentine’s Day, love.',
    },
    ta: {
      name: 'காதலர் தினம்', title: 'தொலைவில் இருந்தாலும் காதலர் தின ரோஜா', description: 'காதல் கடிதம், புகைப்படம் அல்லது குரல் பதிவுடன் டிஜிட்டல் காதலர் தின ரோஜாவை அனுப்புங்கள்.',
      intro: 'தூரம் உங்கள் காதலர் தின ஆச்சரியத்துக்குத் தடையில்லை. உங்கள் வார்த்தைகள், உங்கள் குரல், உங்கள் நினைவுகளுடன் ஒரு ரோஜாவை அனுப்புங்கள்.',
      tips: [['மனதில் இருப்பதை எழுதுங்கள்', 'அவர்களுக்கே தெரியாத, அவர்களைப் பற்றி நீங்கள் நேசிக்கும் ஒரு விஷயத்தைச் சொல்லுங்கள்.'], ['ஒரு நினைவைச் சேருங்கள்', 'கூடவே பகிர விரும்பும் ஒரு அழகான புகைப்படத்தைச் சேருங்கள்.'], ['ஆச்சரியம் கொடுங்கள்', 'பரிசு இணைப்பைப் பகிருங்கள். அவர்களின் உலாவியிலேயே திறக்கலாம்.']],
      example: 'எவ்வளவு தூரத்தில் இருந்தாலும், என் மனதில் எப்போதும் நீயே. இனிய காதலர் தின வாழ்த்துகள்!',
    },
  },
  christmas: {
    icon: 'christmas', accent: 'christmas',
    en: {
      name: 'Christmas', title: 'A little Christmas magic in a digital rose', description: 'Send a Christmas digital rose gift with festive colours, a personal greeting, voice note or photo. A thoughtful surprise for friends and family.',
      intro: 'Send a bit of warmth wherever your favourite people are this Christmas. Choose a festive background, add a greeting in your own words, and deliver a gift they can enjoy from afar.',
      tips: [['Choose a festive look', 'Try the Christmas background and a rich red or cream rose.'], ['Create your own greeting', 'Share a favourite holiday memory or wish them peace, joy and a restful holiday.'], ['Wrap a digital surprise', 'Set a reveal date and share the link with loved ones. They can open it without an app.']],
      example: 'Merry Christmas! May your days be filled with warmth, laughter and little moments of joy. Sending this rose with lots of love.',
    },
    ta: {
      name: 'கிறிஸ்துமஸ்', title: 'கிறிஸ்துமஸ் மகிழ்ச்சியைத் தரும் டிஜிட்டல் ரோஜா', description: 'பண்டிகை நிறங்கள், தனிப்பட்ட வாழ்த்து, குரல் பதிவு அல்லது புகைப்படத்துடன் கிறிஸ்துமஸ் ரோஜாவை அனுப்புங்கள்.',
      intro: 'உங்கள் அன்புக்குரியவர்கள் எங்கு இருந்தாலும் கிறிஸ்துமஸ் மகிழ்ச்சியைப் பகிருங்கள். பண்டிகைப் பின்னணி, உங்கள் வார்த்தைகள் மற்றும் அழகான வாழ்த்துடன் பரிசை அனுப்புங்கள்.',
      tips: [['பண்டிகைத் தோற்றத்தைத் தேர்வு செய்யுங்கள்', 'கிறிஸ்துமஸ் பின்னணியுடன் சிவப்பு அல்லது வெண்மை நிற ரோஜாவைத் தேர்வு செய்யுங்கள்.'], ['உங்கள் சொந்த வாழ்த்தை உருவாக்குங்கள்', 'அழகான பண்டிகை நினைவையோ, அமைதியும் மகிழ்ச்சியும் நிறைந்த வாழ்த்தையோ பகிருங்கள்.'], ['ஆச்சரியப் பரிசு', 'திறக்கும் நாளைத் தேர்வுசெய்து இணைப்பைப் பகிருங்கள். தனி செயலி தேவையில்லை.']],
      example: 'இனிய கிறிஸ்துமஸ் வாழ்த்துகள்! உன் நாட்கள் அன்பும் சிரிப்பும் சிறிய மகிழ்ச்சிகளும் நிறைந்திருக்கட்டும். நிறைய அன்புடன் இந்த ரோஜா.',
    },
  },
};

export const homePath = (lang) => lang === 'ta' ? '/ta' : '/';
export const occasionPath = (slug, lang) => `${lang === 'ta' ? '/ta' : ''}/occasions/${slug}/`;
export const createPath = (slug, lang) => `${homePath(lang)}?occasion=${slug}#create`;
export const demoPath = (lang) => `${lang === 'ta' ? '/ta' : ''}/demo/rose`;
export const pageTitle = (entry, lang) => `${entry[lang].title} | SendFlowers`;
export const escapeHtml = (value) => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const lineIcon = (name) => `<svg class="occasion-line-icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><use href="/icons/gift-icons.svg#${name}"></use></svg>`;

export function pageBody(slug, lang) {
  const entry = occasions[slug];
  if (!entry || !slugs.includes(slug) || !['en','ta'].includes(lang)) throw new Error('Unknown occasion');
  const c = entry[lang], tamil = lang === 'ta', esc = escapeHtml;
  const create = createPath(slug, lang);
  const other = tamil ? 'en' : 'ta';
  return `
    <div class="occasion-shell occasion-${entry.accent}" lang="${lang}">
      <header class="occasion-nav">
        <a class="occasion-brand" href="${homePath(lang)}"><img src="/favicon.svg" width="27" height="27" alt="">SendFlowers</a>
        <a class="occasion-language" href="${occasionPath(slug, other)}" lang="${other}" hreflang="${other}">${tamil ? 'English' : 'தமிழ்'}</a>
      </header>
      <main class="occasion-main">
        <nav aria-label="${tamil ? 'பக்க வழிகாட்டி' : 'Breadcrumb'}" class="occasion-breadcrumb"><a href="${homePath(lang)}">${tamil ? 'முகப்பு' : 'Home'}</a> <span aria-hidden="true">/</span> <span>${esc(c.name)}</span></nav>
        <div class="occasion-hero">
          <div>
            <span class="occasion-eyebrow">${lineIcon(entry.icon)} ${esc(c.name)}</span>
            <h1>${esc(c.title)}</h1>
            <p>${esc(c.intro)}</p>
            <div class="occasion-actions">
              <a data-sf-click="occasion_create" class="occasion-primary" href="${create}">${tamil ? 'ரோஜாவை உருவாக்குங்கள்' : 'Create your rose'} · ₹99</a>
              <a data-sf-click="occasion_sample" class="occasion-secondary" href="${demoPath(lang)}">${tamil ? 'மாதிரியைப் பாருங்கள்' : 'See a sample'}</a>
            </div>
            <small>${tamil ? 'செயலியோ உள்நுழைவோ தேவையில்லை. டிஜிட்டல் பரிசு இணைப்பு.' : 'No app or login required. A digital gift link.'}</small>
          </div>
          <div class="occasion-illustration" aria-hidden="true"><div class="occasion-art-inner"><img width="320" height="320" src="/models/rose-fallback.png" alt=""><span class="occasion-art-badge">${lineIcon(entry.icon)}</span></div></div>
        </div>
        <section class="occasion-tips">
          <h2>${tamil ? 'உங்கள் பரிசைச் சிறப்பாக்க மூன்று வழிகள்' : 'Three ways to make it meaningful'}</h2>
          <ol>${c.tips.map(([label, detail], i) => `<li><span class="occasion-number">${String(i+1).padStart(2,'0')}</span><h3>${esc(label)}</h3><p>${esc(detail)}</p></li>`).join('')}</ol>
        </section>
        <section class="occasion-example">
          <p class="occasion-eyebrow">${tamil ? 'செய்திக்கான ஓர் உதாரணம்' : 'A message idea'}</p>
          <blockquote>“${esc(c.example)}”</blockquote>
          <a data-sf-click="occasion_create" class="occasion-primary" href="${create}">${tamil ? 'உங்கள் சொந்த செய்தியை எழுதுங்கள்' : 'Write your own message'} →</a>
        </section>
        <section class="occasion-related">
          <h2>${tamil ? 'மற்ற சிறப்பு தருணங்கள்' : 'More moments worth celebrating'}</h2>
          <ul>${slugs.filter(s=>s!==slug).map(s=>`<li><a href="${occasionPath(s,lang)}">${lineIcon(occasions[s].icon)} ${esc(occasions[s][lang].name)} ${lineIcon("arrow")}</a></li>`).join('')}</ul>
        </section>
      </main>
      <footer class="occasion-footer"><a href="${homePath(lang)}">SendFlowers</a><p>${tamil ? 'டிஜிட்டல் ரோஜா · அன்பால் உருவாக்கப்பட்டது' : 'A digital rose, made with love.'}</p><p class="occasion-credit"><a href="/analytics-privacy.html">Analytics privacy</a> · <button type="button" data-sf-privacy-toggle>Opt out of analytics</button></p><p class="occasion-credit">3D Rose: <a href="https://sketchfab.com/3d-models/red-rose-ninja-d85844b324954542863cf098d5701f3f">Red Rose ninja</a> by <a href="https://sketchfab.com/freefireninjagamer">NINJA 55</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>).</p></footer>
    </div>`;
}

export function staticPage(slug, lang) {
  const entry = occasions[slug], esc = escapeHtml;
  const name = esc(pageTitle(entry, lang)), description = esc(entry[lang].description);
  const canonical = origin + occasionPath(slug,lang);
  return `<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${name}</title><meta name="description" content="${description}">
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="en" href="${origin+occasionPath(slug,'en')}"><link rel="alternate" hreflang="ta" href="${origin+occasionPath(slug,'ta')}"><link rel="alternate" hreflang="x-default" href="${origin+occasionPath(slug,'en')}">
<meta property="og:type" content="website"><meta property="og:site_name" content="SendFlowers"><meta property="og:title" content="${name}"><meta property="og:description" content="${description}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${origin}/media/sendflowers-social-preview.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${name}"><meta name="twitter:description" content="${description}"><meta name="twitter:image" content="${origin}/media/sendflowers-social-preview.jpg">
<meta name="theme-color" content="#f7efea"><link rel="icon" href="/favicon.svg?v=navbar-rose" type="image/svg+xml"><link rel="stylesheet" href="/occasion.css">
<script defer src="/sf-engagement.js"></script></head><body style="margin:0">${pageBody(slug,lang)}</body></html>`;
}

export function sitemapXml() {
  const routes = ['/', '/ta', '/demo/rose', '/ta/demo/rose', ...slugs.flatMap(slug=>['en','ta'].map(lang=>occasionPath(slug,lang)))];
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+routes.map(r=>`  <url><loc>${origin+r}</loc></url>`).join('\n')+'\n</urlset>\n';
}
