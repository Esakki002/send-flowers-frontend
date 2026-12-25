import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/analytics.js';
const url = 'https://sendflowers.site/__sf/analytics';
const make = (body, options={}) => new Request(url,{method:'POST',body:JSON.stringify(body),...options,headers:{Origin:'https://sendflowers.site','Content-Type':'application/json',...options.headers}});
test('only event / source / production environment are written',async()=>{
  const points=[];
  const env={ANALYTICS:{writeDataPoint:(point)=>points.push(point)}};
  assert.equal((await worker.fetch(make({event:'visit',source:'instagram'}),env)).status,204);
  assert.deepEqual(points,[{indexes:['visit'],blobs:['visit','instagram','production'],doubles:[1]}]);
  for (const payload of [{event:'paid_verified',source:'instagram'}, {event:'visit',source:'user@example.test'}, {event:'visit',source:'instagram',deviceId:'123'}]) {
    assert.equal((await worker.fetch(make(payload),env)).status,400);
  }
  assert.equal(points.length,1);
});
test('reject cross-origin, skip privacy opt-out, reject oversized payload; asset fallback untouched',async()=>{
  let n=0;
  const env={ANALYTICS:{writeDataPoint:()=>n++},ASSETS:{fetch:async()=>new Response('shell')}};
  const event={event:'demo',source:'unattributed'};
  assert.equal((await worker.fetch(make(event,{headers:{Origin:'https://evil.test'}}),env)).status,403);
  assert.equal((await worker.fetch(make(event,{headers:{'Sec-GPC':'1'}}),env)).status,204);
  assert.equal((await worker.fetch(make(event,{headers:{'DNT':'1'}}),env)).status,204);
  assert.equal((await worker.fetch(make({event:'demo',source:'x'.repeat(300)}),env)).status,413);
  assert.equal(n,0);
  assert.equal(await (await worker.fetch(new Request('https://sendflowers.site/ta/demo/rose'),env)).text(),'shell');
});
test('analytics unavailable is best-effort 204',async()=>{
  assert.equal((await worker.fetch(make({event:'checkout',source:'reddit'}),{ANALYTICS:{writeDataPoint:()=>{throw Error('binding unavailable')}}})).status,204);
});
test('browser sources are bounded and privacy switches prevent even fetch',async()=>{
  const previous={window:globalThis.window,navigator:Object.getOwnPropertyDescriptor(globalThis,'navigator'),fetch:globalThis.fetch};
  const calls=[];
  try {
    globalThis.window={location:{search:'?utm_source=IG&utm_campaign=private@example.test'}};
    Object.defineProperty(globalThis,'navigator',{value:{doNotTrack:'0'},configurable:true});
    globalThis.fetch=async(...args)=>{calls.push(args);throw Error('network failure')};
    const mod=await import('../src/utils/analytics.ts?case=browser');
    mod.track('visit'); mod.track('visit'); mod.track('demo');
    assert.equal(calls.length,2);
    assert.deepEqual(JSON.parse(calls[0][1].body),{event:'visit',source:'instagram'});
    assert.equal(calls[0][1].credentials,'omit');
    assert.equal(calls[0][1].referrerPolicy,'no-referrer');
    globalThis.navigator.globalPrivacyControl=true;
    mod.track('checkout');
    assert.equal(mod.analyticsSource(),undefined);
    assert.equal(calls.length,2);
    globalThis.navigator.globalPrivacyControl=false;
    globalThis.window.location.search='?utm_source=private%40example.test';
    const other=await import('../src/utils/analytics.ts?case=unrecognized');
    assert.equal(other.analyticsSource(),'other');
  } finally {
    if(previous.window===undefined) delete globalThis.window; else globalThis.window=previous.window;
    Object.defineProperty(globalThis,'navigator',previous.navigator);
    globalThis.fetch=previous.fetch;
  }
});

test('internal test fails explicitly without binding and records only excluded source',async()=>{
  const payload={event:'visit',source:'internal_test'};
  assert.equal((await worker.fetch(make(payload),{})).status,503);
  const points=[];
  assert.equal((await worker.fetch(make(payload),{ANALYTICS:{writeDataPoint:p=>points.push(p)}})).status,204);
  assert.equal(points[0].blobs[1],'internal_test');
});

test('fallback only for missing static analytics route; never duplicate a confirmed event or bypass blocks',async()=>{
  const previous={window:globalThis.window,navigator:Object.getOwnPropertyDescriptor(globalThis,'navigator'),fetch:globalThis.fetch};
  try {
    globalThis.window={location:{search:'?utm_source=reddit'}};
    Object.defineProperty(globalThis,'navigator',{value:{doNotTrack:'0'},configurable:true});
    const mod=await import('../src/utils/analytics.ts?case=fallback');
    for (const scenario of [
      {status:404,fallback:true}, {status:405,fallback:true},
      {status:200,type:'text/html; charset=utf-8',fallback:true},
      {status:200,type:'application/json',fallback:false},
      {status:204,fallback:false}, {status:403,fallback:false}, {status:429,fallback:false},
      {status:503,fallback:false}, {status:200,type:'text/html',challenge:true,fallback:false},
      {status:405,challenge:true,fallback:false}, {network:true,fallback:false},
      {status:405,optOutAfter:true,fallback:false},
    ]) {
      const calls=[];
      globalThis.navigator.globalPrivacyControl=false;
      globalThis.fetch=async(...args)=>{
        calls.push(args);
        if(calls.length===2) return new Response(null,{status:204});
        if(scenario.network) throw Error('network blocked');
        if(scenario.optOutAfter) globalThis.navigator.globalPrivacyControl=true;
        return new Response(null,{status:scenario.status,headers:{
          ...(scenario.type?{'Content-Type':scenario.type}:{}),
          ...(scenario.challenge?{'cf-mitigated':'challenge'}:{})
        }});
      };
      mod.track('checkout');
      await new Promise(resolve=>setImmediate(resolve));
      assert.equal(calls.length,scenario.fallback?2:1,JSON.stringify(scenario));
      if(scenario.fallback) {
        assert.equal(calls[1][0],'/api/analytics/event');
        assert.deepEqual(JSON.parse(calls[1][1].body),{event:'checkout',source:'reddit'});
        assert.equal(calls[1][1].credentials,'omit');
        assert.equal(calls[1][1].referrerPolicy,'no-referrer');
        assert.equal(calls[1][1].redirect,'error');
      }
    }
  } finally {
    if(previous.window===undefined) delete globalThis.window; else globalThis.window=previous.window;
    Object.defineProperty(globalThis,'navigator',previous.navigator);
    globalThis.fetch=previous.fetch;
  }
});
