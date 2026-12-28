import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const origin='https://sendflowers.site';
let serial=0;
async function documentAt(href, {gpc=false,dnt='0',localOptOut=false}={}) {
  globalThis.window={location:new URL(href,origin),localStorage:{getItem:k=>k==='sf_analytics_off'&&localOptOut?'1':null}};
  Object.defineProperty(globalThis,'navigator',{value:{globalPrivacyControl:gpc,doNotTrack:dnt},configurable:true});
  // A fresh import reproduces a full document navigation (not just a hash change).
  return import(`../src/utils/analytics.ts?referralDocument=${++serial}`);
}

test('public sample journeys retain the same bounded source at checkout, EN and TA',async()=>{
  const saved={window:globalThis.window,navigator:Object.getOwnPropertyDescriptor(globalThis,'navigator'),fetch:globalThis.fetch};
  const requests=[];
  try {
    globalThis.fetch=async(url,opts)=>{requests.push({url,body:JSON.parse(opts.body)});return new Response(null,{status:204})};
    for(const [home,sample,raw,bucket] of [
      ['/','/demo/rose','IG','instagram'], ['/ta','/ta/demo/rose','YouTube','youtube'],
      ['/en','/en/demo/rose','pin','pinterest'], ['/ta','/ta/demo/rose','private%40example.test','other'],
      ['/','/demo/rose','internal_test','internal_test']
    ]) {
      requests.length=0;
      const h=await documentAt(`${home}?utm_source=${raw}&utm_campaign=private%40example.test`);
      h.track('visit');const toSample=h.publicReferralHref(sample);h.track('demo');
      assert.equal(toSample,`${sample}?utm_source=${bucket}`);
      const s=await documentAt(toSample);
      assert.equal(s.publicReferralHref(home),`${home}?utm_source=${bucket}`);
      const create=s.publicReferralHref(`${home}#create`);
      assert.equal(create,`${home}?utm_source=${bucket}#create`);
      const c=await documentAt(create);c.track('checkout');
      // Compose uses this exact accessor in the existing order/redeem payload.
      assert.equal(c.analyticsSource(),bucket);
      assert.deepEqual(requests.map(x=>x.body),['visit','demo','checkout'].map(event=>({event,source:bucket})));
      assert.ok(requests.every(x=>x.url==='/__sf/analytics'));
    }
    const direct=await documentAt('/ta/demo/rose?utm_source=ig');
    assert.equal(direct.publicReferralHref('/ta#create'),'/ta?utm_source=instagram#create');
    const creator=await documentAt('/?utm_source=youtube#create');assert.equal(creator.analyticsSource(),'youtube');
    const untagged=await documentAt('/demo/rose');assert.equal(untagged.publicReferralHref('/#create'),'/#create');assert.equal(untagged.analyticsSource(),'unattributed');
    const allowed=await documentAt('/?utm_source=ig');
    for(const target of ['/private-card','#create','/c/private-card','https://sendflowers.site/demo/rose','/?foo=1','/demo/rose#private','/ta?returnGift=1#create']) assert.equal(allowed.publicReferralHref(target),target);
    const recipient=await documentAt('/c/private-card?utm_source=ig');assert.equal(recipient.publicReferralHref('/#create'),'/#create');
    for(const preferences of [{gpc:true},{dnt:'1'},{dnt:'yes'},{localOptOut:true}]) {
      requests.length=0;
      const disabled=await documentAt('/ta/demo/rose?utm_source=ig',preferences);
      assert.equal(disabled.publicReferralHref('/ta#create'),'/ta#create');assert.equal(disabled.analyticsSource(),undefined);
      disabled.track('checkout');assert.equal(requests.length,0);
    }
  } finally {
    if(saved.window===undefined) delete globalThis.window; else globalThis.window=saved.window;
    Object.defineProperty(globalThis,'navigator',saved.navigator);globalThis.fetch=saved.fetch;
  }
});

test('all four sample anchors use public forwarding; actual recipient link remains unchanged',async()=>{
  const read=path=>readFile(new URL('../src/'+path,import.meta.url),'utf8');
  const [hero,demo,card,home,compose]=await Promise.all(['components/Hero.tsx','components/ProductDemo.tsx','components/RoseCardView.tsx','pages/Home.tsx','components/Compose.tsx'].map(read));
  assert.match(hero,/href=\{publicReferralHref\(i18n\.language === "ta" \? "\/ta\/demo\/rose" : "\/demo\/rose"\)\}/);
  assert.match(demo,/href=\{publicReferralHref\(tamil \? '\/ta\/demo\/rose' : '\/demo\/rose'\)\}/);
  assert.match(card,/\{sample && \([\s\S]*?href=\{publicReferralHref\(homeUrl\)\}/);
  assert.match(card,/href=\{sample \? publicReferralHref\(`\$\{homeUrl\}#create`\) : `\$\{homeUrl\}\?returnGift=1#create`\}/);
  assert.match(home,/getElementById\(hash\.slice\(1\)\)/);
  assert.match(compose,/analyticsSource: analyticsSource\(\)/);
});
