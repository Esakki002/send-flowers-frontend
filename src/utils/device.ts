export const getDeviceId = (): string => {
  if (typeof window === 'undefined') return '';
  let id = localStorage.getItem('sf_device_id');
  if (!id) {
    const bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    id = 'user_' + Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
    localStorage.setItem('sf_device_id', id);
  }
  return id;
};

