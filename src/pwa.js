// Installable app: register the service worker and remember the browser's install prompt,
// so Settings (and the landing page) can show an "Install app" button.
let deferred = null;
const subs = new Set();
const emit = () => subs.forEach(f => f());

export const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
export const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const canPrompt = () => !!deferred;
export const onInstallChange = f => { subs.add(f); return () => subs.delete(f); };

export async function install() {
  if (!deferred) return 'unavailable';
  deferred.prompt();
  const { outcome } = await deferred.userChoice;
  deferred = null; emit();
  return outcome;   // 'accepted' | 'dismissed'
}

export function initPwa() {
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; emit(); });
  addEventListener('appinstalled', () => { deferred = null; emit(); });
  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
  }
}
