/**
 * Move a backend-issued share link to the current frontend origin without
 * changing the card identity. Never derive an ID from a recipient's name:
 * different cards can share a name and the server may append a collision suffix.
 */
export const resolveProperShareUrl = (
  rawUrl?: string,
  cardId?: string
): string => {
  const currentOrigin = (
    (typeof window !== 'undefined' && window.location.origin) ||
    (import.meta.env.VITE_FRONTEND_URL as string) ||
    'https://send-flowers-frontend.mesakkiappan02.workers.dev'
  ).replace(/\/+$/, '');

  if (cardId?.trim()) {
    // React Router decodes the path parameter; encoding here also preserves
    // non-ASCII backend IDs as a single URL segment.
    const id = cardId.trim().replace(/^\/+/, '').replace(/^c\//, '');
    if (id) return `${currentOrigin}/${encodeURIComponent(id)}`;
  }

  if (rawUrl) {
    try {
      const parsed = new URL(rawUrl, currentOrigin);
      const cleanPath = parsed.pathname.replace(/\/+$/, '').replace(/^\/c\//, '/');
      // A stored URL already identifies the correct card, including any suffix.
      if (cleanPath && cleanPath !== '/') return `${currentOrigin}${cleanPath}`;
    } catch {
      // Do not guess an identity if the backend supplied no usable link.
    }
  }

  return '';
};
