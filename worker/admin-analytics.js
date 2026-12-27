import { validateOwnerSession, readOwnerCookie } from './owner-session.js';
import { ownerLogin } from './owner-login.js';
const ROOT='/admin/analytics';
const headers={'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow, nosnippet','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self' https://sendflowers-backend-prod.onrender.com; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"};
const reject=(s,msg)=>new Response(msg,{status:s,headers:{...headers,'Content-Type':'text/plain; charset=utf-8'}});
const queryData=async(env,days)=>{
  const where="timestamp >= NOW() - INTERVAL '"+days+"' DAY AND blob3 = 'production' AND blob2 != 'internal_test'";
  const from='FROM events.analyticsEngine.sendflowers_conversion WHERE '+where;
  const qs=[
    `SELECT blob1 AS event, blob2 AS source, COUNT(*) AS n ${from} AND blob1 IN ('visit','demo','checkout','paid_observed','free_observed','session_start','page_view') GROUP BY event,source LIMIT 200`,
    `SELECT blob1 AS event, blob4 AS page, blob5 AS section, blob6 AS target, blob7 AS device, blob8 AS cell, COUNT(*) AS n, SUM(double1) AS amount ${from} AND blob1 IN ('section_seen','active_time','click','heat_click','scroll_depth','page_view') GROUP BY event,page,section,target,device,cell LIMIT 10000`,
    `SELECT toStartOf${days===1?'Hour':'Day'}(timestamp) AS bucket, blob1 AS event, COUNT(*) AS n ${from} AND blob1 IN ('visit','page_view','session_start','checkout','paid_observed') GROUP BY bucket,event ORDER BY bucket LIMIT 500`,
    `SELECT blob4 AS page, double1 AS depth, COUNT(*) AS n ${from} AND blob1='scroll_depth' GROUP BY page,depth LIMIT 100`
  ];
  if(!env.ANALYTICS_SQL?.query)throw Error('Analytics SQL unavailable');
  const results=await Promise.all(qs.map(query=>env.ANALYTICS_SQL.query({query})));
  if(results.some((r,i)=>!Array.isArray(r?.data)||r.data.length>=[200,10000,500,100][i]))throw Error('Analytics result unavailable or truncated');
  return {range:days,generatedAt:new Date().toISOString(),totals:results[0].data,detail:results[1].data,trend:results[2].data,scroll:results[3].data};
};
export async function handleAdmin(request, env, auth=async(req)=>validateOwnerSession(readOwnerCookie(req))){
  const url=new URL(request.url);
  if(!['sendflowers.site','www.sendflowers.site'].includes(url.hostname))return reject(404,'Not found');
  const name=url.pathname===ROOT?'':url.pathname.slice(ROOT.length+1);
  if (['auth/request','auth/verify','auth/session','auth/logout'].includes(name))return ownerLogin(request,headers);
  if(request.method!=='GET')return reject(405,'Method not allowed');
  const authorized=await auth(request,env);
  const assetNames={'app.js':'text/javascript; charset=utf-8','style.css':'text/css; charset=utf-8','login.js':'text/javascript; charset=utf-8'};
  // No data is in either static asset. The private API separately enforces the cookie.
  if(name==='login.js'||name==='style.css'||(name==='app.js'&&authorized)) {
    const asset=await env.ASSETS.fetch(new Request(url.origin+'/__sf-admin/'+name));
    if(!asset.ok)return reject(503,'Dashboard unavailable.');
    return new Response(asset.body,{headers:{...headers,'Content-Type':assetNames[name]}});
  }
  if(name===''){
    const file=authorized?'dashboard':'login';
    const asset=await env.ASSETS.fetch(new Request(url.origin+'/__sf-admin/'+file));
    if(!asset.ok)return reject(503,'Dashboard unavailable.');
    return new Response(asset.body,{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}});
  }
  if(!authorized)return reject(403,'Owner authentication required.');
  if(name==='data') {
    const day=url.searchParams.get('days')||'7';
    if(!['1','7','30'].includes(day)||[...url.searchParams.keys()].some(k=>k!=='days'))return reject(400,'Invalid range');
    try {return Response.json(await queryData(env,Number(day)),{headers});}
    catch{return Response.json({error:'Analytics data unavailable. Do not interpret this as zero traffic.'},{status:503,headers});}
  }
  return reject(404,'Not found');
}
