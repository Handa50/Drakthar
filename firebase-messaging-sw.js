const CACHE_NAME = 'drakthar-app-v1';

const FILES_TO_CACHE = [
  '/Drakthar/',
  '/Drakthar/index.html',
  '/Drakthar/manifest.json',
  '/Drakthar/icon-192.png',
  '/Drakthar/icon-512.png',
  '/Drakthar/favicon.png',
  '/Drakthar/favicon.ico'
];

// INSTALACIÓN Y CACHÉ
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(FILES_TO_CACHE))
  );

  self.skipWaiting();
});

// ACTIVACIÓN
self.addEventListener('activate', event => {
  event.waitUntil(
    Promise.all([
      caches.keys().then(keys =>
        Promise.all(
          keys
            .filter(key =>
              key.startsWith('drakthar-app-') &&
              key !== CACHE_NAME
            )
            .map(key => caches.delete(key))
        )
      ),
      self.clients.claim()
    ])
  );
});

// FUNCIONAMIENTO SIN CONEXIÓN
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (
          response.ok &&
          new URL(event.request.url).origin === self.location.origin
        ) {
          const copy = response.clone();

          caches.open(CACHE_NAME).then(cache =>
            cache.put(event.request, copy)
          );
        }

        return response;
      })
      .catch(() => caches.match(event.request))
  );
});

// NOTIFICACIONES PUSH
self.addEventListener('push', event => {
  let data = {};

  if (event.data) {
    try {
      data = event.data.json();
    } catch {
      data = {};
    }
  }

  const isCall = Boolean(data.callId);

  const notificationOptions = {
    body: data.body || 'Tienes una notificación nueva.',
    icon: '/Drakthar/icon-192.png',

    data: {
      url: data.url || 'https://handa50.github.io/Drakthar/',
      callId: data.callId || null
    },

    tag: isCall ? `drakthar-call-${data.callId}` : 'drakthar-message',
    renotify: true
  };

  if (isCall) {
    notificationOptions.actions = [
      {
        action: 'accept',
        title: 'Aceptar'
      },
      {
        action: 'reject',
        title: 'Rechazar'
      }
    ];
  }

  event.waitUntil(
    self.registration.showNotification(
      data.title || 'Academia Drakthar',
      notificationOptions
    )
  );
});

// CLIC EN LA NOTIFICACIÓN O EN SUS BOTONES
self.addEventListener('notificationclick', event => {
  event.notification.close();

  const notificationData = event.notification.data || {};
  const callId = notificationData.callId;

  let url = notificationData.url ||
    'https://handa50.github.io/Drakthar/';

  if (callId && event.action === 'accept') {
    url += `?acceptCall=${encodeURIComponent(callId)}`;
  } else if (callId && event.action === 'reject') {
    url += `?rejectCall=${encodeURIComponent(callId)}`;
  }

  event.waitUntil(
    clients.matchAll({
      type: 'window',
      includeUncontrolled: true
    }).then(windowClients => {
      for (const client of windowClients) {
        if ('focus' in client) {
          client.navigate(url);
          return client.focus();
        }
      }

      return clients.openWindow(url);
    })
  );
});
