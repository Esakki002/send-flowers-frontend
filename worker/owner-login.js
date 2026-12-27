import {validateOwnerSession,setOwnerCookie,clearOwnerCookie} from './owner-session.js';
const API='https://sendflowers-backend-prod.onrender.com/api/owner-analytics/auth/';
export async function ownerLogin(request, headers, fetcher=fetch) {
  const url=new URL(request.url), action=url.pathname.split('/').pop();
  const reply=(code,body,extra={})=>Response.json(body,{status:code,headers:{...headers,...extra}});
  if(request.method!=='POST'||request.headers.get('Origin')!==url.origin||
    (request.headers.get('Sec-Fetch-Site')&&!['same-origin','none'].includes(request.headers.get('Sec-Fetch-Site'))))return reply(403,{error:'Request denied.'});
  if(action==='logout')return reply(200,{ok:true},{'Set-Cookie':clearOwnerCookie});
  if(!['request','verify','session'].includes(action)||!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json'))return reply(400,{error:'Invalid request.'});
  try{
    const reader=request.body?.getReader();if(!reader)return reply(400,{error:'Invalid request.'});
    let chunks=[],size=0;while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>(action==='session'?4096:512)){await reader.cancel();return reply(413,{error:'Request too large.'})}chunks.push(value)}
    const raw=new Uint8Array(size);let pos=0;for(const part of chunks){raw.set(part,pos);pos+=part.byteLength;}
    const body=JSON.parse(new TextDecoder().decode(raw));if(!body||typeof body!=='object'||Array.isArray(body))return reply(400,{error:'Invalid request.'});
    if(action==='session'){
      if(Object.keys(body).length!==1 || typeof body.token!=='string' || !(await validateOwnerSession(body.token)))return reply(403,{error:'Invalid or expired session.'});
      return reply(200,{ok:true},{'Set-Cookie':setOwnerCookie(body.token)});
    }
    if(action==='request'&&(Object.keys(body).length!==1||typeof body.email!=='string'||body.email.length>254))return reply(400,{error:'Enter your email address.'});
    if(action==='verify'&&(Object.keys(body).length!==2||typeof body.challenge!=='string'||!/^[A-Za-z0-9_-]{32}$/.test(body.challenge)||typeof body.code!=='string'||!/^\d{8}$/.test(body.code)))return reply(400,{error:'Enter the eight-digit code.'});
    const upstream=await fetcher(API+action,{method:'POST',headers:{'Content-Type':'application/json','Origin':url.origin},body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(45000)});
    if(!upstream.ok) {
      const message=upstream.status===429?'Please wait before requesting another code.':upstream.status===403?'Invalid or expired code.':'Sign-in is temporarily unavailable. Please try again.';
      return reply(upstream.status===429?429:upstream.status===403?403:503,{error:message});
    }
    const data=await upstream.json();
    if(action==='request'&&typeof data.challenge==='string'&&/^[A-Za-z0-9_-]{32}$/.test(data.challenge))return reply(200,{challenge:data.challenge});
    if(action==='verify'&&await validateOwnerSession(data.token))return reply(200,{ok:true},{'Set-Cookie':setOwnerCookie(data.token)});
    return reply(503,{error:'Sign-in is temporarily unavailable.'});
  }catch{return reply(503,{error:'Sign-in is temporarily unavailable. Please try again.'})}
}
