const CACHE_NAME = "drakthar-v2";

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      cache.addAll([
        "./",
        "./index.html",
        "./manifest.json"
      ])
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});

// RECIBIR NOTIFICACIONES PUSH
self.addEventListener("push", event => {
  let data = {};

  try {
    data = event.data.json();
  } catch {
    data = {
      title: "Academia Drakthar",
      body: "Tienes una notificación nueva."
    };
  }

  const isCall = data.title?.includes("Llamada") ||
                 data.title?.includes("Videollamada");

  event.waitUntil(
    self.registration.showNotification(data.title || "Drakthar", {
      body: data.body || "Tienes una notificación nueva.",
      icon: "./icon.png",
      badge: "./icon.png",
      tag: data.callId ? "call-" + data.callId : "drakthar",
      renotify: true,
      data: {
        url: data.url || "./",
        callId: data.callId || null,
        isCall
      },
      actions: isCall ? [
        { action: "accept", title: "🟢 ACEPTAR" },
        { action: "reject", title: "🔴 RECHAZAR" }
      ] : []
    })
  );
});

// PULSAR NOTIFICACIÓN O SUS BOTONES
self.addEventListener("notificationclick", event => {
  event.notification.close();

  const info = event.notification.data || {};
  const url = new URL(info.url || "./", self.location.origin).href;

  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({
      type: "window",
      includeUncontrolled: true
    });

    if (event.action === "reject") {
      const target = windows.find(client => client.url.startsWith(self.location.origin));

      if (target) {
        target.postMessage({
          type: "REJECT_INCOMING_CALL",
          callId: info.callId
        });
        await target.focus();
      } else {
        await self.clients.openWindow(url + "?rejectCall=" + encodeURIComponent(info.callId || ""));
      }
      return;
    }

    if (event.action === "accept") {
      const target = windows.find(client => client.url.startsWith(self.location.origin));

      if (target) {
        await target.focus();
        target.postMessage({
          type: "ACCEPT_INCOMING_CALL",
          callId: info.callId
        });
      } else {
        await self.clients.openWindow(url + "?acceptCall=" + encodeURIComponent(info.callId || ""));
      }
      return;
    }

    const target = windows.find(client => client.url.startsWith(self.location.origin));

    if (target) {
      await target.focus();
    } else {
      await self.clients.openWindow(url);
    }
  })());
});
