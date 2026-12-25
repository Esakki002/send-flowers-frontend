import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { staticPage, slugs, occasions } from '../src/content/occasions.mjs';

const base=new URL('../',import.meta.url);
const sprite=await readFile(new URL('public/icons/gift-icons.svg',base),'utf8');
const ids=new Set([...sprite.matchAll(/<symbol id="([^"]+)"/g)].map(m=>m[1]));
const checkUITokens=(text)=>assert.ok(!/[\u{1F300}-\u{1FAFF}\u2744\u2726\uFE0F]/u.test(text),'decorative emoji present');

test('all ten public occasion pages use same-origin SVG symbols and no decorative emoji',()=>{
  for(const slug of slugs) for(const lang of ['en','ta']){
    assert.ok(ids.has(occasions[slug].icon));
    const html=staticPage(slug,lang);
    for(const [,id] of html.matchAll(/\/icons\/gift-icons\.svg#([a-zA-Z]+)/g))assert.ok(ids.has(id),id);
    assert.ok(html.includes('/icons/gift-icons.svg#'+occasions[slug].icon));
    checkUITokens(html);
  }
});
test('new gift UI uses the branded icon system and no keyboard emoji decoration', async()=>{
  for(const path of ['src/components/ChristmasTheme.tsx','src/components/OccasionLinks.tsx','src/components/OccasionTemplates.tsx','src/components/GiftCustomization.tsx','src/components/Compose.tsx','src/components/OrderHistory.tsx','src/components/RoseCardView.tsx','src/pages/Receiver.tsx','src/utils/occasionTemplates.ts']){
    const source=await readFile(new URL(path,base),'utf8');
    checkUITokens(source);
    for(const [,id] of source.matchAll(/name="([a-zA-Z]+)"(?=[^>]*\/?>)/g)){
      if(source.includes('<BrandIcon name="'+id+'"'))assert.ok(ids.has(id),id);
    }
  }
});
