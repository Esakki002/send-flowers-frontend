import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {publicPage, publicSeoPaths, renderPublicShell} from '../worker/public-seo.js';
import worker from '../worker/analytics.js';
import {sitemapXml} from '../src/content/occasions.mjs';
const shell = readFileSync(new URL('../index.html',import.meta.url),'utf8');
const config = JSON.parse(readFileSync(new URL('../wrangler.jsonc',import.meta.url),'utf8'));

test('every supported public root and free sample route gets readable HTML, canonical and alternate links',()=>{
  for(const path of publicSeoPaths) {
    const [lang,sample] = publicPage(path);
    const html = renderPublicShell(shell,path);
    const canonical = sample ? (lang==='en'?'/demo/rose':'/ta/demo/rose') : (lang==='en'?'/':'/ta');
    assert.match(html,/<div id="root"><div class="occasion-shell"/);
    assert.match(html,/<h1>[^<]+<\/h1>/);
    assert.equal((html.match(/<h1>/g)||[]).length,1);
    assert.ok(html.includes('<html lang="'+lang+'">'));
    assert.ok(html.includes('rel="canonical" href="https://sendflowers.site'+canonical+'"'));
    assert.ok(html.includes('hreflang="en"'));
    assert.ok(html.includes('hreflang="ta"'));
    assert.ok(html.includes('₹99'));
    assert.ok(html.includes('/src/main.tsx'));
    assert.ok(html.includes('/models/rose-fallback.png'));
    assert.ok(config.assets.run_worker_first.includes(path));
    if(sample) assert.match(html,lang==='en'?/Free sample · no payment/:/இலவச மாதிரி/);
    else {
      assert.ok(html.includes('href="'+(lang==='ta'?'/ta/demo/rose':'/demo/rose')+'"'));
      assert.ok(html.includes('/occasions/anniversary/'));
    }
  }
  assert.ok(sitemapXml().includes('<loc>https://sendflowers.site/demo/rose</loc>'));
  assert.ok(sitemapXml().includes('<loc>https://sendflowers.site/ta/demo/rose</loc>'));
});

test('private cards, admin, static files and unknown routes are not SEO-enriched',()=>{
  for(const path of ['/c/secret','/ta/c/secret','/rose-abc','/legacy','/demo/private','/admin/analytics','/api/order','/sitemap.xml','/occasions/birthday/','/__proto__','/en/c/secret']) {
    assert.equal(publicPage(path),null);
    assert.equal(renderPublicShell(shell,path),shell);
    assert.ok(!config.assets.run_worker_first.includes(path)||path==='/admin/analytics');
  }
});

test('public request serves same static HTML regardless of source or user agent, preserving private routes and HEAD',async()=>{
  const requests=[];
  const env={ASSETS:{fetch:async(req)=>{
    requests.push(req.url);
    return new Response(shell,{headers:{'content-type':'text/html','etag':'original-shell','cache-control':'public, max-age=0','content-length':'10','content-encoding':'gzip'}});
  }}};
  const normal=await worker.fetch(new Request('https://sendflowers.site/ta?utm_source=instagram'),env);
  const crawler=await worker.fetch(new Request('https://sendflowers.site/ta?private=never-echo',{headers:{'User-Agent':'Googlebot'}}),env);
  assert.equal(normal.status,200);
  const html=await normal.text();
  assert.equal(html,await crawler.text());
  assert.ok(!html.includes('never-echo'));
  assert.ok(!normal.headers.has('etag'));
  assert.ok(!normal.headers.has('content-length'));
  assert.ok(!normal.headers.has('content-encoding'));
  assert.equal(requests[0],'https://sendflowers.site/');
  assert.equal(requests[1],'https://sendflowers.site/');
  const head=await worker.fetch(new Request('https://sendflowers.site/demo/rose',{method:'HEAD'}),env);
  assert.equal(head.status,200);
  assert.equal(await head.text(),'');
  const card=await worker.fetch(new Request('https://sendflowers.site/c/secret'),env);
  assert.equal(await card.text(),shell);
  assert.equal(requests.at(-1),'https://sendflowers.site/c/secret');
});
