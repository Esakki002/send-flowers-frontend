import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/analytics.js';
import {ownerAuthorized} from '../worker/owner-auth.js';
import {handleAdmin} from '../worker/admin-analytics.js';
const origin='https://sendflowers.site', envBase={ACCESS_TEAM_DOMAIN:'https://analytics-team.cloudflareaccess.com',ACCESS_AUD:'test-audience',ANALYTICS_OWNER_EMAIL:'owner@example.test'};
const send=(p,headers={})=>new Request(origin+'/__sf/analytics',{method:'POST',body:JSON.stringify(p),headers:{Origin:origin,'Content-Type':'application/json',...headers}});
const p={event:'click',source:'pinterest',page:'home_ta',section:'pricing',target:'pricing_create',device:'mobile',cell:'none',value:1};
test('bounded engagement events use anonymous categories and never raw input',async()=>{
 const points=[];const env={ANALYTICS:{writeDataPoint:x=>points.push(x)}};
 assert.equal((await worker.fetch(send(p),env)).status,204);
 assert.deepEqual(points[0],{indexes:['click'],blobs:['click','pinterest','production','home_ta','pricing','pricing_create','mobile','none'],doubles:[1]});
 for(const attack of [{...p,page:'/c/private-card'},{...p,target:'private message'},{...p,device:'fingerprint'},{...p,email:'a@example.test'},{...p,event:'heat_click',target:'none',cell:'2-2',section:'create'},{...p,event:'active_time',target:'none',value:600},{...p,event:'scroll_depth',section:'none',target:'none',value:34}])assert.equal((await worker.fetch(send(attack),env)).status,400);
 assert.equal((await worker.fetch(send(p,{'Sec-GPC':'1'}),env)).status,204);assert.equal(points.length,1);
});
test('valid aggregate events work without exposing raw coordinates',async()=>{
 const points=[];const env={ANALYTICS:{writeDataPoint:x=>points.push(x)}};
 for(const body of [{...p,event:'heat_click',target:'none',cell:'1-2'},{...p,event:'active_time',target:'none',value:14},{...p,event:'scroll_depth',section:'none',target:'none',value:75},{...p,event:'session_start',section:'none',target:'none'}])assert.equal((await worker.fetch(send(body),env)).status,204);
 assert.equal(points.length,4);
});
test('dashboard and SQL are fail-closed, owner-only, production-only and no-store',async()=>{
 let calls=0;
 const env={...envBase,ANALYTICS_SQL:{query:async({query})=>{calls++;assert.match(query,/blob3 = 'production' AND blob2 != 'internal_test'/);assert.match(query,/INTERVAL '7' DAY/);return {data:[]}}},ASSETS:{fetch:async()=>new Response('dashboard')}};
 const req=path=>new Request(origin+path);
 assert.equal((await worker.fetch(req('/admin/analytics'),{ASSETS:env.ASSETS})).status,200);
 assert.equal((await worker.fetch(req('/admin/analytics/data'),env)).status,403);
 assert.equal((await worker.fetch(req('/__sf-admin/dashboard.html'),env)).status,404);
 assert.equal((await worker.fetch(new Request('https://preview.workers.dev/admin/analytics/data'),env)).status,404);
 assert.equal(calls,0);
 const success=await handleAdmin(req('/admin/analytics/data?days=7'),env,async()=>true);
 assert.equal(success.status,200);assert.match(success.headers.get('Cache-Control'),/no-store/);assert.equal(calls,4);
 assert.deepEqual((await success.json()).totals,[]);
 assert.equal((await handleAdmin(req('/admin/analytics/data?days=7%27%20OR%201%3D1'),env,async()=>true)).status,400);
 assert.equal((await handleAdmin(req('/admin/analytics/data?days=7'),{...env,ANALYTICS_SQL:undefined},async()=>true)).status,503);
 assert.equal(calls,4);
});
test('only verified Cloudflare Access assertion for owner and intended audience is accepted',async()=>{
 const keys=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
 const jwk={...await crypto.subtle.exportKey('jwk',keys.publicKey),kid:'test-key',alg:'RS256',use:'sig'};
 const enc=new TextEncoder(),b64=p=>Buffer.from(p).toString('base64url'),now=Date.now(),t=Math.floor(now/1000);
 const claims={iss:envBase.ACCESS_TEAM_DOMAIN,aud:[envBase.ACCESS_AUD],email:envBase.ANALYTICS_OWNER_EMAIL,iat:t-30,exp:t+300};
 const mk=async(c,header={alg:'RS256',kid:'test-key'})=>{const token=b64(JSON.stringify(header))+'.'+b64(JSON.stringify(c));const sig=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',keys.privateKey,enc.encode(token));return token+'.'+b64(sig)};
 const verify=async token=>ownerAuthorized(new Request(origin+'/admin/analytics',{headers:{'Cf-Access-Jwt-Assertion':token,'Cf-Access-Authenticated-User-Email':envBase.ANALYTICS_OWNER_EMAIL}}),envBase,{now,fetcher:async url=>{assert.equal(url,envBase.ACCESS_TEAM_DOMAIN+'/cdn-cgi/access/certs');return Response.json({keys:[jwk]})}});
 const genuine=await mk(claims);assert.equal(await verify(genuine),true);
 assert.equal(await verify(genuine.split('.').slice(0,2).join('.')+'.invalid'),false);
 for(const c of [{...claims,email:'intruder@example.test'},{...claims,aud:['different']},{...claims,exp:t-1},{...claims,iss:'https://different.cloudflareaccess.com'}])assert.equal(await verify(await mk(c)),false);
 assert.equal(await verify(await mk(claims,{alg:'none',kid:'test-key'})),false);
 assert.equal(await ownerAuthorized(new Request(origin+'/admin/analytics',{headers:{'Cf-Access-Authenticated-User-Email':envBase.ANALYTICS_OWNER_EMAIL}}),envBase),false);
});

import {validateOwnerSession,readOwnerCookie,setOwnerCookie} from '../worker/owner-session.js';
import {ownerLogin} from '../worker/owner-login.js';
test('backend-signed session requires valid signature and exact scope',async()=>{
 const keys=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
 const jwk=await crypto.subtle.exportKey('jwk',keys.publicKey), now=Date.now(),t=Math.floor(now/1000);
 const claims={iss:'sendflowers-backend-prod',aud:'sendflowers-owner-analytics',sub:'owner',iat:t,exp:t+7200};
 const mk=async c=>{const b64=x=>Buffer.from(JSON.stringify(x)).toString('base64url');const body=b64({alg:'RS256',typ:'JWT'})+'.'+b64(c);const sig=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',keys.privateKey,new TextEncoder().encode(body));return body+'.'+Buffer.from(sig).toString('base64url')};
 const token=await mk(claims);
 assert.equal(await validateOwnerSession(token,now,jwk),true);
 assert.equal(await validateOwnerSession(token,now+7201*1000,jwk),false);
 assert.equal(await validateOwnerSession(await mk({...claims,sub:'not-owner'}),now,jwk),false);
 assert.equal(await validateOwnerSession(token.slice(0,-8)+'tampered',now,jwk),false);
 const cookie=setOwnerCookie(token);assert.match(cookie,/HttpOnly; SameSite=Strict/);assert.match(cookie,/Secure/);
 assert.equal(readOwnerCookie(new Request(origin+'/admin/analytics/data',{headers:{Cookie:cookie.split(';')[0]}})),token);
});
test('login proxy validates same-origin, never returns a session token to JS, and rejects forged upstream token',async()=>{
 const req=(path,body,from=origin)=>new Request(origin+'/admin/analytics/auth/'+path,{method:'POST',headers:{Origin:from,'Content-Type':'application/json'},body:JSON.stringify(body)});
 let calls=0;
 const fetcher=async(url,options)=>{calls++;assert.match(url,/sendflowers-backend-prod\.onrender\.com\/api\/owner-analytics\/auth\//);return Response.json(url.endsWith('/request')?{challenge:'a'.repeat(32)}:{token:'forged'})};
 assert.equal((await ownerLogin(req('request',{email:'owner@example.test'},'https://evil.test'),{},fetcher)).status,403);
 assert.equal(calls,0);
 const sent=await ownerLogin(req('request',{email:'owner@example.test'}),{},fetcher);assert.equal(sent.status,200);assert.deepEqual(await sent.json(),{challenge:'a'.repeat(32)});
 const forged=await ownerLogin(req('verify',{challenge:'a'.repeat(32),code:'12345678'}),{},fetcher);assert.equal(forged.status,503);assert.equal(forged.headers.get('Set-Cookie'),null);
 const logout=await ownerLogin(req('logout',{}),{},fetcher);assert.equal(logout.status,200);assert.match(logout.headers.get('Set-Cookie'),/Max-Age=0/);
});

test('session exchange rejects a forged token; public data is not unlocked',async()=>{
 const req=new Request(origin+'/admin/analytics/auth/session',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({token:'fake.invalid.token'})});
 const res=await ownerLogin(req,{},async()=>{throw Error('No upstream call expected')});
 assert.equal(res.status,403);assert.equal(res.headers.get('Set-Cookie'),null);
});
