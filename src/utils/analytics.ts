type AnalyticsEvent = 'visit' | 'demo' | 'checkout' | 'paid_observed' | 'free_observed';

const sourceAliases: Record<string, string> = {
  instagram: 'instagram', ig: 'instagram', reddit: 'reddit', linkedin: 'linkedin',
  facebook: 'facebook', fb: 'facebook', google: 'google', whatsapp: 'whatsapp',
  youtube: 'youtube', x: 'x', twitter: 'x',
};
const seen = new Set<AnalyticsEvent>();
let source: string | undefined;
function optedOut(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return true;
  const preferences = navigator as Navigator & {globalPrivacyControl?: boolean; msDoNotTrack?: string};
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
export function track(event: AnalyticsEvent): void {
  try {
    const bucket = analyticsSource();
    if (!bucket) return;
    // StrictMode/remounts and repeated demo play do not inflate one document's counts.
    if (event === 'visit' || event === 'demo') {
      if (seen.has(event)) return;
      seen.add(event);
    }
    void fetch('/__sf/analytics', {
      method: 'POST', headers: {'Content-Type': 'application/json'},
      credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true,
      body: JSON.stringify({event, source: bucket}),
    }).catch(() => {});
  } catch {}
}
