self.addEventListener('push', event => {
  let data = {};

  if (event.data) {
    try {
      data = event.data.json();
    } catch {
      data = {};
    }
  }

  event.waitUntil(
    self.registration.showNotification(
      data.title || 'Academia Drakthar',
      {
        body: data.body || 'Tienes un mensaje nuevo.',
        icon: '/Drakthar/icono.png',
        data: {
          url: data.url || 'https://handa50.github.io/Drakthar/'
        }
      }
    )
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();

  const url = event.notification.data?.url ||
    'https://handa50.github.io/Drakthar/';

  event.waitUntil(
    clients.openWindow(url)
  );
});
