import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isChristmasSeason} from '../src/utils/season.mjs';
import {slugs, occasions, staticPage, pageBody, occasionPath, createPath, sitemapXml, origin} from '../src/content/occasions.mjs';
import {occasionPages} from '../build/occasion-pages.mjs';

test('Christmas uses Indian dates and expires on January 1 without deployment',()=>{
  assert.equal(isChristmasSeason(new Date('2026-12-19T18:29:59Z')),false);
  assert.equal(isChristmasSeason(new Date('2026-12-19T18:30:00Z')),true);
  assert.equal(isChristmasSeason(new Date('2026-12-25T10:00:00Z')),true);
  assert.equal(isChristmasSeason(new Date('2026-12-31T18:29:59Z')),true);
  assert.equal(isChristmasSeason(new Date('2026-12-31T18:30:00Z')),false);
  assert.equal(isChristmasSeason(new Date('2027-07-01T00:00:00Z')),false);
});
test('all five localized occasion pages have unique static content, canonical/alternate metadata and working links',()=>{
  const all = [];
  for(const slug of slugs) for(const lang of ['en','ta']){
    const html=staticPage(slug,lang);
    const alt=lang==='en'?'ta':'en';
    assert.ok(html.startsWith('<!DOCTYPE html>'));
    assert.ok(html.includes(`<html lang="${lang}">`));
    assert.ok(html.includes(`<h1>${occasions[slug][lang].title}</h1>`));
    assert.ok(html.includes(`rel="canonical" href="${origin+occasionPath(slug,lang)}"`));
    assert.ok(html.includes(`hreflang="${alt}" href="${origin+occasionPath(slug,alt)}"`));
    assert.ok(html.includes(`href="${createPath(slug,lang)}"`));
    assert.equal((html.match(/<h1>/g)||[]).length,1);
    assert.ok(html.includes(occasions[slug][lang].example));
    all.push(html);
  }
  assert.equal(new Set(all).size,10);
  assert.throws(()=>pageBody('__proto__','en'));
  assert.throws(()=>pageBody('birthday','<script>'));
});
test('Vite build emits all ten HTML files, sitemap, CSS, robots; no gift routes in sitemap',()=>{
  const files=[];
  occasionPages().generateBundle.call({emitFile:f=>files.push(f)});
  assert.equal(files.length,13);
  for(const slug of slugs) for(const lang of ['en','ta']) {
    const path=occasionPath(slug,lang);
    assert.ok(files.some(f=>f.fileName===path.slice(1)+'index.html'));
    assert.ok(sitemapXml().includes(`<loc>${origin+path}</loc>`));
  }
  assert.equal((sitemapXml().match(/<loc>/g)||[]).length,14);
  assert.ok(files.find(f=>f.fileName==='robots.txt').source.includes('Sitemap: '+origin+'/sitemap.xml'));
  assert.ok(files.find(f=>f.fileName==='occasion.css').source.includes('.occasion-shell'));
  assert.ok(sitemapXml().startsWith('<?xml version="1.0"'));
});

test('homepage always renders the standard rose hero without seasonal decoration',()=>{
  const home=readFileSync(new URL('../src/pages/Home.tsx',import.meta.url),'utf8');
  const hero=readFileSync(new URL('../src/components/Hero.tsx',import.meta.url),'utf8');
  assert.match(home,/<Hero\s*\/>/);
  assert.doesNotMatch(home,/ChristmasTheme|HolidaySnow|christmas-active/);
  assert.doesNotMatch(hero,/christmas-scene|HolidaySnow|christmas-active/);
  assert.match(hero,/<RoseViewer/);
});
