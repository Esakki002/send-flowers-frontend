// Only named, public routes receive a visible HTML preview. The same response
// goes to every visitor (not just search engines); React replaces it on mount.
// The SPA shell and private cards are never enriched by this module.
import en from '../src/locales/en.json' with { type: 'json' };
import ta from '../src/locales/ta.json' with { type: 'json' };
import { origin, slugs, occasions, occasionPath, escapeHtml as esc } from '../src/content/occasions.mjs';

const copy = { en, ta };
const paths = {
  '/': ['en', false], '/en': ['en', false], '/ta': ['ta', false],
  '/demo/rose': ['en', true], '/en/demo/rose': ['en', true], '/ta/demo/rose': ['ta', true],
};
export const publicSeoPaths = Object.keys(paths).flatMap(p => p === '/' ? [p] : [p, p+'/']);

const meta = {
  en: {
    homeTitle: 'Send a Personalized 3D Digital Rose Online | SendFlowers',
    homeDescription: 'Send a rotating 3D digital rose with your own message or voice note for ₹99. Share a private link with someone you love. No app or login required.',
    sampleTitle: 'Free 3D Digital Rose Sample | SendFlowers',
    sampleDescription: 'Preview the free fictional 3D rose gift before creating your own personalized digital rose.',
    occasions: 'Digital roses for special occasions',
    price: '₹99 one-time payment. No app or account required.',
    samplePrice: 'This sample is free. Creating your own rose costs ₹99.',
    needJs: 'Enable JavaScript to personalize a rose or open the interactive 3D preview.',
  },
  ta: {
    homeTitle: '3D டிஜிட்டல் ரோஜாவை அனுப்புங்கள் | SendFlowers',
    homeDescription: 'உங்கள் அன்புச் செய்தி அல்லது குரல் பதிவுடன் ₹99க்கு ஒரு 3D டிஜிட்டல் ரோஜாவை அனுப்புங்கள். தனி செயலியோ உள்நுழைவோ தேவையில்லை.',
    sampleTitle: 'இலவச 3D ரோஜா மாதிரி | SendFlowers',
    sampleDescription: 'உங்கள் சொந்த டிஜிட்டல் ரோஜாவை உருவாக்கும் முன் இந்த இலவச மாதிரியைப் பாருங்கள்.',
    occasions: 'சிறப்புத் தருணங்களுக்கான டிஜிட்டல் ரோஜாக்கள்',
    price: 'ஒருமுறை ₹99 கட்டணம். தனி செயலியோ கணக்கோ தேவையில்லை.',
    samplePrice: 'இந்த மாதிரி இலவசம். உங்கள் சொந்த ரோஜாவை உருவாக்க ₹99 கட்டணம்.',
    needJs: 'ரோஜாவை உருவாக்கவும் 3D மாதிரியைப் பார்க்கவும் JavaScript-ஐ இயக்குங்கள்.',
  },
};
const homePath = lang => lang === 'ta' ? '/ta' : '/';
const demoPath = lang => lang === 'ta' ? '/ta/demo/rose' : '/demo/rose';
const localizedPath = (lang, sample) => sample ? demoPath(lang) : homePath(lang);

export function publicPage(pathname) {
  return Object.hasOwn(paths, pathname.replace(/\/+$/, '') || '/') ?
    paths[pathname.replace(/\/+$/, '') || '/'] : null;
}

function preview(lang, sample) {
  const t = copy[lang], m = meta[lang], other = lang === 'ta' ? 'en' : 'ta';
  const heading = sample ? m.sampleTitle.replace(' | SendFlowers','') : t.hero.title;
  const description = sample ? t.sample.description : t.hero.subtitle;
  const secondaryPath = sample ? homePath(lang) : demoPath(lang);
  return `<div class="occasion-shell" lang="${lang}">
  <header class="occasion-nav"><a class="occasion-brand" href="${homePath(lang)}"><img src="/favicon.svg" width="27" height="27" alt="">SendFlowers</a><a class="occasion-language" href="${localizedPath(other,sample)}" lang="${other}" hreflang="${other}">${lang==='ta'?'English':'தமிழ்'}</a></header>
  <main class="occasion-main">
    <div class="occasion-hero"><div>
      <p class="occasion-eyebrow">${esc(sample?t.sample.badge:t.hero.eyebrow)}</p>
      <h1>${esc(heading)}</h1><p>${esc(description)}</p>
      ${sample?`<blockquote>${esc(t.sample.message)}</blockquote>`:''}
      <div class="occasion-actions"><a class="occasion-primary" href="${homePath(lang)}#create">${esc(sample?t.sample.create:t.hero.ctaSend)} · ₹99</a><a class="occasion-secondary" href="${secondaryPath}">${esc(sample?t.sample.back:t.hero.ctaSample)}</a></div>
      <small>${esc(sample?m.samplePrice:m.price)}</small>
    </div><div class="occasion-illustration"><div class="occasion-art-inner"><img width="320" height="320" src="/models/rose-fallback.png" alt="${lang==='ta'?'சிவப்பு டிஜிட்டல் ரோஜா':'Red digital rose'}"></div></div></div>
    ${sample?'':`<section class="occasion-tips"><h2>${esc(t.howItWorks.title)}</h2><ol><li><h3>${esc(t.howItWorks.step1)}</h3><p>${esc(t.howItWorks.step1Desc)}</p></li><li><h3>${esc(t.howItWorks.step2)}</h3><p>${esc(t.howItWorks.step2Desc)}</p></li></ol></section>`}
    <section class="occasion-related"><h2>${esc(m.occasions)}</h2><ul>${slugs.map(s=>`<li><a href="${occasionPath(s,lang)}">${esc(occasions[s][lang].name)}</a></li>`).join('')}</ul></section>
    <noscript><p>${esc(m.needJs)}</p></noscript>
  </main>
  <footer class="occasion-footer"><a href="${homePath(lang)}">SendFlowers</a> · <a href="/analytics-privacy.html">Analytics privacy</a><p class="occasion-credit">3D Rose: <a href="https://sketchfab.com/3d-models/red-rose-ninja-d85844b324954542863cf098d5701f3f">Red Rose ninja</a> by NINJA 55 (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>).</p></footer>
  </div>`;
}
export function renderPublicShell(html, pathname) {
  const page = publicPage(pathname);
  if (!page || !html.includes('<div id="root"></div>')) return html;
  const [lang, sample] = page, m=meta[lang];
  const title = sample ? m.sampleTitle : m.homeTitle;
  const description = sample ? m.sampleDescription : m.homeDescription;
  const canonical = origin + localizedPath(lang,sample);
  const metaTag = (key, value) => `<meta ${key} content="${esc(value)}">`;
  return html
    .replace('<html lang="en">', `<html lang="${lang}">`)
    .replace(/<title>[^<]*<\/title>/, () => `<title>${esc(title)}</title>`)
    .replace(/<meta name="description"[^>]*>/, () => metaTag('name="description"',description))
    .replace(/<meta property="og:title"[^>]*>/, () => metaTag('property="og:title"',title))
    .replace(/<meta property="og:description"[^>]*>/, () => metaTag('property="og:description"',description))
    .replace(/<meta name="twitter:title"[^>]*>/, () => metaTag('name="twitter:title"',title))
    .replace(/<meta name="twitter:description"[^>]*>/, () => metaTag('name="twitter:description"',description))
    .replace('</head>', () => `<link rel="canonical" href="${canonical}"><link rel="alternate" hreflang="en" href="${origin+localizedPath('en',sample)}"><link rel="alternate" hreflang="ta" href="${origin+localizedPath('ta',sample)}"><link rel="alternate" hreflang="x-default" href="${origin+localizedPath('en',sample)}">${metaTag('property="og:url"',canonical)}<link rel="stylesheet" href="/occasion.css"></head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${preview(lang,sample)}</div>`);
}

export async function servePublicSeo(request, env) {
  const url = new URL(request.url);
  if (!publicPage(url.pathname) || !['GET','HEAD'].includes(request.method)) return null;
  // Read the compiled shell explicitly; no user query, cookies, or private data
  // enter the generated HTML. Forwarding conditional headers could yield a 304
  // for the unmodified asset rather than the localized public page.
  const shellUrl = new URL('/', url.origin);
  const response = await env.ASSETS.fetch(new Request(shellUrl));
  if (response.status !== 200 || !response.headers.get('content-type')?.includes('text/html')) return null;
  const html = await response.text();
  const enriched = renderPublicShell(html,url.pathname);
  const headers = new Headers(response.headers);
  for (const key of ['content-length','etag','content-encoding','last-modified','content-range','accept-ranges']) headers.delete(key);
  return new Response(request.method==='HEAD'?null:enriched,{status:200,headers});
}
