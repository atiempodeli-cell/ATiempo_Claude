importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');
importScripts('./config.js');

if (!self.FIREBASE_WEB_CONFIG) {
  throw new Error('Falta FIREBASE_WEB_CONFIG en config.js.');
}

firebase.initializeApp(self.FIREBASE_WEB_CONFIG);
const messaging = firebase.messaging();

messaging.onBackgroundMessage(payload => {
  const datos = payload.data || {};
  const destino = new URL('./index.html', self.registration.scope);
  if (datos.solicitud_id) destino.searchParams.set('solicitud', datos.solicitud_id);

  return self.registration.showNotification(
    payload.notification?.title || 'A Tiempo',
    {
      body: payload.notification?.body || 'Tenés una novedad en A Tiempo.',
      icon: './icon-192.png',
      data: { url: destino.href }
    }
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url = event.notification.data?.url || new URL('./index.html', self.registration.scope).href;
  event.waitUntil((async () => {
    const ventanas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const ventana of ventanas) {
      if (ventana.url.startsWith(self.registration.scope)) {
        await ventana.navigate(url);
        return ventana.focus();
      }
    }
    return self.clients.openWindow(url);
  })());
});
