// Aggregate event sink; do not log requests, identifiers, URLs, headers, or payloads.
const events = new Set(['visit', 'demo', 'checkout', 'paid_observed', 'free_observed']);
const sources = new Set(['unattributed', 'instagram', 'reddit', 'linkedin', 'facebook', 'google', 'whatsapp', 'youtube', 'x', 'other', 'internal_test']);
const maxBytes = 256;
const response = (status = 204) => new Response(null, {status, headers: {'Cache-Control': 'no-store'}});
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/__sf/analytics') return env.ASSETS.fetch(request);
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
        Object.keys(payload).length !== 2 ||
        !events.has(payload.event) || !sources.has(payload.source)) return response(400);
      const environment = ['sendflowers.site','www.sendflowers.site'].includes(url.hostname) ? 'production' : 'preview';
      // No unique index or individual identifiers; bucket only by event.
      const point = {indexes: [payload.event], blobs: [payload.event, payload.source, environment], doubles: [1]};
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
