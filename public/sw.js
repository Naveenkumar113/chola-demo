const DEFAULT_ADMIN_URL = 'https://chola-demo.vercel.app/admin';

function resolveDefaultAdminUrl() {
  if (
    self.location &&
    (self.location.hostname === 'localhost' ||
      self.location.hostname === '127.0.0.1')
  ) {
    return `${self.location.origin}/admin`;
  }
  return DEFAULT_ADMIN_URL;
}

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  const fallbackUrl = resolveDefaultAdminUrl();
  let title = 'Chola Finance Capital';
  let body = 'New Enquiry received. Tap to open Admin Panel.';
  let targetUrl = fallbackUrl;

  if (event.data) {
    try {
      const parsed = event.data.json();
      if (parsed.title) title = parsed.title;
      if (parsed.body) body = parsed.body;
      const incomingUrl =
        parsed.url || (parsed.data && parsed.data.url) || fallbackUrl;
      targetUrl = new URL(incomingUrl, self.location.origin).href;
    } catch {
      const text = event.data.text();
      if (text) {
        body = text;
      }
    }
  }

  const options = {
    body,
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    tag: 'chola-new-inquiry',
    renotify: true,
    data: {
      url: targetUrl,
    },
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const fallbackUrl = resolveDefaultAdminUrl();
  const rawTarget =
    (event.notification.data && event.notification.data.url) || fallbackUrl;
  const targetUrl = new URL(rawTarget, self.location.origin).href;

  event.waitUntil(
    (async () => {
      const clientList = await self.clients.matchAll({
        type: 'window',
        includeUncontrolled: true,
      });

      for (const client of clientList) {
        if (client.url.includes('/admin')) {
          if ('navigate' in client && client.url !== targetUrl) {
            try {
              await client.navigate(targetUrl);
            } catch {
              // Ignore navigation errors on restricted client states
            }
          }
          if ('focus' in client) {
            return client.focus();
          }
        }
      }

      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })()
  );
});
