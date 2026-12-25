// Only identifiers are persisted; never store gift messages, email addresses,
// voice recordings, checkout credentials, or Razorpay signatures here.
export interface PendingPayment {
  orderId: string;
  recoveryToken: string;
}

const STORAGE_KEY = 'sf_pending_payment_v1';
export function loadPendingPayment(): PendingPayment | null {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (value && typeof value.orderId === 'string' && typeof value.recoveryToken === 'string'
      && value.orderId.length > 0 && value.recoveryToken.length > 20) {
      return { orderId: value.orderId, recoveryToken: value.recoveryToken };
    }
  } catch { /* Storage may be unavailable in private browsing. */ }
  return null;
}
export function storePendingPayment(value: PendingPayment | null): void {
  try {
    if (value) localStorage.setItem(STORAGE_KEY, JSON.stringify({orderId: value.orderId, recoveryToken: value.recoveryToken}));
    else localStorage.removeItem(STORAGE_KEY);
  } catch { /* The current tab can still retry in memory. */ }
}

export interface PaymentResponse {
  success?: boolean;
  pending?: boolean;
  detail?: unknown;
  cardId?: string;
  shareUrl?: string;
  delivery?: 'email' | 'qr' | 'link';
  emailResult?: { success: boolean; status?: string; message?: string; to?: string } | null;
}

export class PaymentPendingError extends Error {}
export function isRetryablePaymentResponse(status: number, result: PaymentResponse): boolean {
  return status === 202 || (status === 409 && (
    result.pending === true || result.detail === 'Payment authorized; awaiting capture. Retry verification without paying again.'
  )) || [429, 500, 502, 503, 504].includes(status);
}

/** Retry the same verification request only; never create another order. */
export async function retryPaymentVerification(
  request: () => Promise<Response>,
  wait: (ms: number) => Promise<unknown> = (ms) => new Promise(resolve => setTimeout(resolve, ms)),
  delays = [5000, 5000, 7000]
): Promise<PaymentResponse> {
  for (let attempt = 0; attempt <= delays.length; attempt++) {
    let response: Response | undefined;
    try {
      response = await request();
    } catch { /* Transient connectivity/timeout: retry only the same request. */ }
    if (response) {
      const result = await response.json().catch(() => ({})) as PaymentResponse;
      if (response.ok && result.success === true && !result.pending) return result;
      if (!isRetryablePaymentResponse(response.status, result)) {
        throw new Error(typeof result.detail === 'string' ? result.detail : 'Could not verify the payment.');
      }
      // Respect provider/backend throttle; don't loop after rate limiting.
      if (response.status === 429) throw new PaymentPendingError();
    }
    if (attempt < delays.length) await wait(delays[attempt]);
  }
  throw new PaymentPendingError();
}
