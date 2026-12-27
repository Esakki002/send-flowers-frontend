import {ownerPublicKey} from './owner-session-public.js';
const b64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(s.length/4)*4,'=')),c=>c.charCodeAt(0));
const decode=s=>JSON.parse(new TextDecoder().decode(b64(s)));
const COOKIE='__Host-sf_owner';
let keyPromise;
export async function validateOwnerSession(token, now=Date.now(), jwk=ownerPublicKey) {
  if (!token || typeof token!=='string' || token.length>3000) return false;
  try{
    const parts=token.split('.');if(parts.length!==3)return false;
    const [h,p,s]=parts, header=decode(h), c=decode(p), t=Math.floor(now/1000);
    if(header.alg!=='RS256'||header.typ!=='JWT'||c.iss!=='sendflowers-backend-prod'||c.aud!=='sendflowers-owner-analytics'||c.sub!=='owner'||
      !Number.isInteger(c.exp)||!Number.isInteger(c.iat)||c.exp<=t||c.iat>t+60||c.exp-c.iat!==7200)return false;
    const key=jwk===ownerPublicKey?(await (keyPromise??=crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']))):await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
    return await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,b64(s),new TextEncoder().encode(h+'.'+p));
  }catch{return false;}
}
export function readOwnerCookie(request) {
  return request.headers.get('Cookie')?.split(';').map(s=>s.trim()).find(s=>s.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);
}
export const setOwnerCookie=token=>COOKIE+'='+token+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=7200';
export const clearOwnerCookie=COOKIE+'=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0';
