import { getApiUrl } from './api.ts';

type AnalyticsEvent = 'visit' | 'demo' | 'checkout' | 'paid_observed' | 'free_observed';

const sourceAliases: Record<string, string> = {
  instagram: 'instagram', ig: 'instagram', reddit: 'reddit', linkedin: 'linkedin',
  facebook: 'facebook', fb: 'facebook', google: 'google', whatsapp: 'whatsapp',
  youtube: 'youtube', pinterest: 'pinterest', pin: 'pinterest', internal_test: 'internal_test', x: 'x', twitter: 'x',
};
const seen = new Set<AnalyticsEvent>();
let source: string | undefined;
function optedOut(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return true;
  const preferences = navigator as Navigator & {globalPrivacyControl?: boolean; msDoNotTrack?: string};
  try { if (window.localStorage?.getItem('sf_analytics_off') === '1') return true; } catch {}
  return preferences.globalPrivacyControl === true || navigator.doNotTrack === '1' ||
    navigator.doNotTrack === 'yes' || preferences.msDoNotTrack === '1';
}
export function analyticsSource(): string | undefined {
  try {
    if (optedOut()) return undefined;
    if (source === undefined) {
    // Use only recognized, bounded names; never send raw UTM, referrer, URL or query.
    const raw = new URLSearchParams(window.location.search).get('utm_source');
    const key = raw?.trim().toLowerCase() ?? '';
      source = raw ? (Object.prototype.hasOwnProperty.call(sourceAliases, key) ? sourceAliases[key] : 'other') : 'unattributed';
    }
    return source;
  } catch { return undefined; }
}
// Only the public sample round-trip may carry a bounded referral bucket.
// Keep normal full-page navigation and the #create anchor; never forward raw
// query parameters, referrers, recipient URLs, or any identifiers.
const publicReferralPaths = new Set(['/', '/en', '/ta', '/demo/rose', '/en/demo/rose', '/ta/demo/rose']);
export function publicReferralHref(href: string): string {
  try {
    const [path, hash] = href.split('#');
    const currentPath = window.location.pathname.replace(/\/+$/, '') || '/';
    if (!publicReferralPaths.has(currentPath) || !publicReferralPaths.has(path) ||
        (hash !== undefined && (hash !== 'create' || !['/', '/en', '/ta'].includes(path))) ||
        href.split('#').length > 2) return href;
    const bucket = analyticsSource();
    if (!bucket || bucket === 'unattributed') return href;
    return `${path}?utm_source=${encodeURIComponent(bucket)}${hash ? `#${hash}` : ''}`;
  } catch { return href; }
}

async function sendEvent(event: AnalyticsEvent, source: string): Promise<void> {
  const init: RequestInit = {
    method: 'POST', headers: {'Content-Type': 'application/json'},
    credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true,
    redirect: 'error', body: JSON.stringify({event, source}),
  };
  const result = await fetch('/__sf/analytics', init);
  // Only a missing/nonfunctional static route permits the alternate collector.
  // A challenge, network failure, rate limit or security denial never does.
  if (result.redirected || result.headers.get('cf-mitigated')) return;
  const absent = result.status === 404 || result.status === 405 ||
    (result.status === 200 && /^text\/html(?:\s*;|$)/i.test(result.headers.get('content-type') || ''));
  if (absent && !optedOut()) {
    await fetch(getApiUrl('/api/analytics/event'), init);
  }
}
export function track(event: AnalyticsEvent): void {
  try {
    const bucket = analyticsSource();
    if (!bucket) return;
    // StrictMode/remounts and repeated demo play do not inflate one document's counts.
    if (event === 'visit' || event === 'demo') {
      if (seen.has(event)) return;
      seen.add(event);
    }
    void sendEvent(event, bucket).catch(() => {});
  } catch {}
}
