export function registerServiceWorker(): void {
  if (!('serviceWorker' in navigator)) return;
  const url = new URL(process.env.PUBLIC_URL + '/service-worker.js', window.location.origin);
  if (url.origin !== window.location.origin) return;
  navigator.serviceWorker.register(url).catch(() => console.warn('Offline cache unavailable.'));
}
