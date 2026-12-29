import { handleAdmin } from './admin-analytics.js';
import { servePublicSeo } from './public-seo.js';
// Aggregate event sink; do not log requests, identifiers, URLs, headers, or payloads.
const events = new Set(['visit', 'demo', 'checkout', 'paid_observed', 'free_observed']);
const sources = new Set(['unattributed', 'instagram', 'reddit', 'linkedin', 'facebook', 'google', 'whatsapp', 'youtube', 'pinterest', 'x', 'other', 'internal_test']);
const maxBytes = 512;
const pages = new Set(['home_en','home_ta','sample_en','sample_ta',...['birthday','anniversary','apology','valentine','christmas'].flatMap(s=>['occasion_'+s+'_en','occasion_'+s+'_ta'])]);
const sections = new Set(['none','nav','hero','how-it-works','features','occasions','demo','pricing','create','faq','sample','occasion_intro','occasion_tips','occasion_example','occasion_related']);
const heatSections = new Set([...sections].filter(s=>!['none','nav','create'].includes(s)));
const targets = new Set(['hero_create','hero_sample','demo_sample','demo_create','demo_video','pricing_create','nav_how','nav_demo','nav_features','nav_pricing','nav_faq','compose_submit','compose_coupon','faq_toggle','occasion_link','occasion_create','occasion_sample','sample_back','sample_create']);
const validNew = p => {
  if(Object.keys(p).length!==8 || !['event','source','page','section','target','device','cell','value'].every(k=>Object.hasOwn(p,k)) || !pages.has(p.page)||!sections.has(p.section)||!['mobile','desktop'].includes(p.device)||!Number.isInteger(p.value)) return false;
  if(['page_view','session_start'].includes(p.event))return p.section==='none'&&p.target==='none'&&p.cell==='none'&&p.value===1;
  if(p.event==='section_seen')return !['none','nav'].includes(p.section)&&p.target==='none'&&p.cell==='none'&&p.value===1;
  if(p.event==='active_time')return !['none','nav'].includes(p.section)&&p.target==='none'&&p.cell==='none'&&p.value>=1&&p.value<=60;
  if(p.event==='scroll_depth')return p.section==='none'&&p.target==='none'&&p.cell==='none'&&[25,50,75,100].includes(p.value);
  if(p.event==='click')return p.section!=='none'&&targets.has(p.target)&&p.cell==='none'&&p.value===1;
  if(p.event==='heat_click')return heatSections.has(p.section)&&p.target==='none'&&typeof p.cell==='string'&&/^[0-4]-[0-4]$/.test(p.cell)&&p.value===1;
  return false;
};
const response = (status = 204) => new Response(null, {status, headers: {'Cache-Control': 'no-store'}});
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/admin/analytics' || url.pathname.startsWith('/admin/analytics/')) return handleAdmin(request, env);
    if (url.pathname.startsWith('/__sf-admin/')) return response(404);
    if (url.pathname !== '/__sf/analytics') {
      const publicResponse = await servePublicSeo(request,env);
      return publicResponse || env.ASSETS.fetch(request);
    }
    if (request.method !== 'POST') return response(405);
    if (url.search || request.headers.get('Origin') !== url.origin) return response(403);
    if (request.headers.get('Sec-Fetch-Site') && request.headers.get('Sec-Fetch-Site') !== 'same-origin') return response(403);
    if (request.headers.get('DNT') === '1' || request.headers.get('Sec-GPC') === '1') return response();
    if (!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json')) return response(415);
    if (Number(request.headers.get('Content-Length')) > maxBytes) return response(413);
    try {
      const reader = request.body?.getReader();
      if (!reader) return response(400);
      let bytes = 0, message = '';
      const decoder = new TextDecoder();
      while (true) {
        const {value, done} = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        if (bytes > maxBytes) { await reader.cancel(); return response(413); }
        message += decoder.decode(value, {stream: true});
      }
      message += decoder.decode();
      const payload = JSON.parse(message);
      if (!payload || typeof payload !== 'object' || Array.isArray(payload) ||
        !sources.has(payload.source)) return response(400);
      const legacy = Object.keys(payload).length === 2 && events.has(payload.event) && Object.hasOwn(payload,'source');
      if (!legacy && !validNew(payload)) return response(400);
      const environment = ['sendflowers.site','www.sendflowers.site'].includes(url.hostname) ? 'production' : 'preview';
      // No unique index or individual identifiers; bucket only by event.
      const point = legacy ?
        {indexes:[payload.event],blobs:[payload.event,payload.source,environment],doubles:[1]} :
        {indexes:[payload.event],blobs:[payload.event,payload.source,environment,payload.page,payload.section,payload.target,payload.device,payload.cell],doubles:[payload.value]};
      if (payload.source === 'internal_test') {
        // Explicit excluded smoke signal. Verify binding invocation; confirm ingestion with SQL.
        try { env.ANALYTICS.writeDataPoint(point); return response(); }
        catch { return response(503); }
      }
      env.ANALYTICS?.writeDataPoint(point);
      return response();
    } catch {
      // Bad requests and unavailable analytics must never impede the site.
      return response();
    }
  },
};
