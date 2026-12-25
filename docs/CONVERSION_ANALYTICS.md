# SendFlowers conversion analytics (owner-only)

Cloudflare Workers Analytics Engine is used only for public-site aggregate events. On Workers Free, Cloudflare lists **100,000 writes and 10,000 queries per day** (billing availability is described in its [pricing page](https://developers.cloudflare.com/analytics/analytics-engine/pricing/)). The analytics endpoint consumes a Worker request; check the separate [Workers limits](https://developers.cloudflare.com/workers/platform/limits/). Keep Workers Free. Static files and SPA navigation are still served by static assets and do not invoke this event Worker first. Dataset `sendflowers_conversion` is created when first written to; no new database or paid purchase.

## Event definitions

- `visit`: landing page loaded, once per document (not a unique visitor).
- `demo`: video play or sample CTA click, once per document.
- `checkout`: valid checkout submission, including coupon redemption.
- `paid_observed` / `free_observed`: browser displayed a successful completion. Client-side, approximate, can be missed, replayed, faked, or affected by mock mode. **Not verified revenue.**
- Render backend logs `paid_verified` / `free_verified` as separate operational conversion log entries only after durable creation/finalization wins; genuine production paid capture only, never mock or provider test mode. Same retry should produce no second entry. A crash before log emission can still miss an entry. Actual stored transaction records remain the financial source of truth.

Source is a fixed bucket derived from recognized UTM source aliases (instagram, reddit, linkedin, facebook, google, whatsapp, youtube, x); unrecognized input maps to other; no UTM is unattributed. No referrer read, user tracking, cookies, unique IDs, card IDs, IP capture, or raw URL/query in the event. Browser GPC/DNT skips events and source attribution; payment operational logs still count durable completions without attribution. Cloudflare and Render's existing infrastructure logs are separate from this event dataset.

## Private query

Use the owner's Cloudflare Analytics Engine SQL API with an owner-created read-scoped account token as described in [official SQL API documentation](https://developers.cloudflare.com/analytics/analytics-engine/sql-api/). Do not expose this token to the frontend, share it with customers, upgrade the account, or publish a query endpoint. Use Cloudflare's authenticated dashboard if query support is available in the account; otherwise run SQL API from the owner's private terminal:

```sh
curl --fail-with-body -X POST "https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/analytics_engine/sql" \
  -H "Authorization: Bearer ${CF_ANALYTICS_READ_TOKEN}" \
  --data-binary @conversion-query.sql
```

Save the following private query as `conversion-query.sql`:

```sql
SELECT
  toDate(timestamp) AS day,
  blob2 AS source,
  blob1 AS event,
  SUM(_sample_interval * double1) AS count
FROM sendflowers_conversion
WHERE timestamp >= NOW() - INTERVAL '30' DAY
  AND blob3 = 'production'
  AND blob2 != 'internal_test'
GROUP BY day, source, event
ORDER BY day, source, event
FORMAT JSON
```

Cloudflare may sample points; `_sample_interval` provides weighted counts. Compare event totals by date/source to identify patterns. Without unique IDs you cannot construct a person-level funnel; event ratios are approximate diagnostic metrics, not conversion rates for individual users.

For verified outcomes search Render backend logs for `[sendflowers.conversion]` / `"event":"paid_verified"` and `"event":"free_verified"`; aggregate the JSON fields `event`, `amount_inr`, and `source` by log date and source. The rendered log format has a timestamp prefix. Render retention is plan-specific; save aggregate daily counts privately if historical reporting matters. No public analytics UI is included.

## Excluded post-deploy smoke check

The owner can send a single synthetic event without creating any gift or payment, then privately query for source `internal_test`; this bucket is excluded from every real report. HTTP 204 confirms the binding accepted the write call, not that data is queryable yet.

```sh
curl -i -X POST https://sendflowers.site/__sf/analytics \
  -H 'Origin: https://sendflowers.site' -H 'Content-Type: application/json' \
  --data '{"event":"visit","source":"internal_test"}'
```

Check with `SELECT SUM(_sample_interval * double1) AS count FROM sendflowers_conversion WHERE blob2 = 'internal_test' AND timestamp >= NOW() - INTERVAL '1' HOUR FORMAT JSON`. Invocation logs are disabled on the new event Worker to avoid recording request metadata.

## Static-host fallback (Render Free)

If the static host returns 404, 405, or unexpected HTTP 200 HTML for the Worker analytics POST, the browser sends the same two-field event once to the existing Render API `/api/analytics/event`. No alternate request is sent after HTTP 204, security errors (403, 429, Cloudflare challenge), redirects, network failure, other statuses, or a privacy opt-out. This path does not write to the database, delay checkout, store an identity, or require another service. The server accepts only the production site origin, production backend mode, known event/source buckets, and 256-byte maximum bodies; it applies a shared per-process 180-request/minute bucket without extracting IPs. The endpoint is publicly callable and event data is necessarily approximate, not proof of a person or transaction.

In the private Render logs, filter for `[sendflowers.browser_analytics]` and `"collector":"render_fallback"`; exclude `"internal_test":true`. Count records (each has `count:1`) by timestamp/date, event and source. This is an alternate collector, not evidence Analytics Engine received data. Check Worker SQL and Render logs separately; if both collect during different configurations, combine only known nonoverlapping periods or label the totals separately. Render Free log retention is limited and plan-dependent; record aggregate daily counts privately before logs expire. Verified paid/free totals remain separately logged via `[sendflowers.conversion]`, with durable transaction records the ultimate financial source of truth.

For an isolated deployment smoke check against the **configured production backend API**, send `{"event":"visit","source":"internal_test"}` to `POST /api/analytics/event` with `Origin: https://sendflowers.site` and `Content-Type: application/json`; check 204 and the excluded log record. No gift or actual payment is needed. Never use production orders for analytics testing. Worker ingestion remains unconfirmed until the private dataset is queried.
