// Cloudflare Access may route through the static-assets router: verify the signed
// assertion ourselves, not the caller-controlled email header or cookie.
const enc=new TextEncoder();
const b64url=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(s.length/4)*4,'=')),c=>c.charCodeAt(0));
const decode=s=>JSON.parse(new TextDecoder().decode(b64url(s)));
let cache={issuer:'',until:0,keys:[]};
export async function ownerAuthorized(request,env,{now=Date.now(),fetcher=fetch}={}) {
  const issuer=env.ACCESS_TEAM_DOMAIN?.replace(/\/$/,'');
  const aud=env.ACCESS_AUD, owner=env.ANALYTICS_OWNER_EMAIL?.trim().toLowerCase();
  if(!issuer||!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer)||!aud||!owner) return false;
  const token=request.headers.get('Cf-Access-Jwt-Assertion');
  if(!token||token.length>16000) return false;
  try {
    const parts=token.split('.'); if(parts.length!==3)return false;
    const [h,p,s]=parts, header=decode(h), claims=decode(p), t=Math.floor(now/1000);
    if(header.alg!=='RS256'||typeof header.kid!=='string'||claims.iss!==issuer||
      !Array.isArray(claims.aud)||!claims.aud.includes(aud)||
      typeof claims.email!=='string'||claims.email.toLowerCase()!==owner||
      !Number.isFinite(claims.exp)||claims.exp<=t||!Number.isFinite(claims.iat)||claims.iat>t+60||
      (claims.nbf!==undefined&&(!Number.isFinite(claims.nbf)||claims.nbf>t+60)))return false;
    if(cache.issuer!==issuer || cache.until<=now || !cache.keys.some(k=>k.kid===header.kid)) {
      const response=await fetcher(issuer+'/cdn-cgi/access/certs',{method:'GET',redirect:'error',headers:{Accept:'application/json'}});
      if(!response.ok)return false;
      const jwks=await response.json();
      if(!Array.isArray(jwks.keys)) return false;
      cache={issuer,until:now+5*60*1000,keys:jwks.keys};
    }
    const jwk=cache.keys.find(k=>k.kid===header.kid&&k.kty==='RSA'&&(!k.alg||k.alg==='RS256')&&(!k.use||k.use==='sig'));
    if(!jwk)return false;
    const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
    return await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,b64url(s),enc.encode(h+'.'+p));
  } catch {return false;}
}
