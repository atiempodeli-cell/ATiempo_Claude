// Recibe lo que se comparte desde WhatsApp (texto o foto) y lo deja listo para el panel
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method === 'POST' && u.pathname.endsWith('/compartir')) {
    e.respondWith((async () => {
      const f = await e.request.formData();
      const c = await caches.open('compartido');
      const texto = [f.get('title'), f.get('text'), f.get('url')].filter(Boolean).join('\n');
      await c.put('texto', new Response(texto));
      const img = f.get('imagen');
      if (img && img.size) await c.put('imagen', new Response(img, { headers: { 'Content-Type': img.type || 'image/jpeg' } }));
      else await c.delete('imagen');
      return Response.redirect(new URL('index.html?compartido=1', self.registration.scope).href, 303);
    })());
  }
});
