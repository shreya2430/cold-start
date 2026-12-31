// Makes the website installable and usable offline. Does nothing inside Claude, where this is not allowed.
if (!window.claude?.use && 'serviceWorker' in navigator && isSecureContext) {
  const add = (rel, href, more = {}) => document.head.append(Object.assign(document.createElement('link'), { rel, href, ...more }));
  add('manifest', 'manifest.webmanifest'); add('apple-touch-icon', 'icons/180.png');
  navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.storage?.persist?.().catch(() => {});
}
