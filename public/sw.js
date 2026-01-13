// RescueLink Service Worker for Push Notifications

const CACHE_NAME = 'rescuelink-v1';
const OFFLINE_URL = '/';

// Install event - cache essential files
self.addEventListener('install', (event) => {
  console.log('[ServiceWorker] Install');
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[ServiceWorker] Caching app shell');
      return cache.addAll([
        '/',
        '/favicon.ico',
      ]);
    })
  );
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('[ServiceWorker] Activate');
  event.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(
        keyList.map((key) => {
          if (key !== CACHE_NAME) {
            console.log('[ServiceWorker] Removing old cache', key);
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Push event - handle incoming push notifications
self.addEventListener('push', (event) => {
  console.log('[ServiceWorker] Push Received');
  
  let data = {
    title: '🆘 تنبيه طوارئ!',
    body: 'تم تفعيل نظام الطوارئ',
    icon: '/favicon.ico',
    badge: '/favicon.ico',
    tag: 'emergency',
    requireInteraction: true,
    vibrate: [200, 100, 200, 100, 200],
    actions: [
      { action: 'open', title: 'فتح التطبيق' },
      { action: 'dismiss', title: 'تجاهل' }
    ]
  };

  if (event.data) {
    try {
      const payload = event.data.json();
      data = { ...data, ...payload };
    } catch (e) {
      data.body = event.data.text();
    }
  }

  const options = {
    body: data.body,
    icon: data.icon || '/favicon.ico',
    badge: data.badge || '/favicon.ico',
    tag: data.tag || 'notification',
    requireInteraction: data.requireInteraction || false,
    vibrate: data.vibrate || [200, 100, 200],
    actions: data.actions || [],
    data: {
      url: data.url || '/',
      dateOfArrival: Date.now(),
    }
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// Notification click event
self.addEventListener('notificationclick', (event) => {
  console.log('[ServiceWorker] Notification click Received');
  
  event.notification.close();

  if (event.action === 'dismiss') {
    return;
  }

  const urlToOpen = event.notification.data?.url || '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Check if there's already a window/tab open
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          client.navigate(urlToOpen);
          return client.focus();
        }
      }
      // If no window is open, open a new one
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});

// Background sync for offline emergency alerts
self.addEventListener('sync', (event) => {
  console.log('[ServiceWorker] Sync event', event.tag);
  
  if (event.tag === 'emergency-alert') {
    event.waitUntil(sendPendingEmergencyAlerts());
  }
});

async function sendPendingEmergencyAlerts() {
  // Get pending alerts from IndexedDB and send them
  console.log('[ServiceWorker] Sending pending emergency alerts');
}

// Handle messages from the main thread
self.addEventListener('message', (event) => {
  console.log('[ServiceWorker] Message received:', event.data);
  
  if (event.data.type === 'SHOW_NOTIFICATION') {
    const { title, options } = event.data;
    self.registration.showNotification(title, options);
  }
  
  if (event.data.type === 'EMERGENCY_ALERT') {
    self.registration.showNotification('🆘 تنبيه طوارئ!', {
      body: event.data.message || 'تم تفعيل نظام الطوارئ. يتم إرسال موقعك لجهات الاتصال.',
      icon: '/favicon.ico',
      badge: '/favicon.ico',
      tag: 'emergency',
      requireInteraction: true,
      vibrate: [200, 100, 200, 100, 200, 100, 400],
      actions: [
        { action: 'open', title: 'فتح التطبيق' }
      ],
      data: { url: '/emergency' }
    });
  }
});
