/* Service worker do Post Studio. VERSION e FILES são preenchidos no build. */
const VERSION = '942f1c2a9d22', FILES = ["./","anton-latin-400-normal.woff2","anton-latin-ext-400-normal.woff2","app.js","apple-touch-icon.png","archivo-latin-ext-wght-italic.woff2","archivo-latin-ext-wght-normal.woff2","archivo-latin-wght-italic.woff2","archivo-latin-wght-normal.woff2","archivo-narrow-latin-ext-wght-italic.woff2","archivo-narrow-latin-ext-wght-normal.woff2","archivo-narrow-latin-wght-italic.woff2","archivo-narrow-latin-wght-normal.woff2","bebas-neue-latin-400-normal.woff2","bebas-neue-latin-ext-400-normal.woff2","caveat-latin-ext-wght-normal.woff2","caveat-latin-wght-normal.woff2","cormorant-garamond-latin-ext-wght-italic.woff2","cormorant-garamond-latin-ext-wght-normal.woff2","cormorant-garamond-latin-wght-italic.woff2","cormorant-garamond-latin-wght-normal.woff2","demo-aereo.jpg","demo-janela.jpg","demo-noite.jpg","demo-serra.jpg","dm-serif-display-latin-400-italic.woff2","dm-serif-display-latin-400-normal.woff2","dm-serif-display-latin-ext-400-italic.woff2","dm-serif-display-latin-ext-400-normal.woff2","favicon-32.png","gloock-latin-400-normal.woff2","gloock-latin-ext-400-normal.woff2","icon-192.png","icon-512.png","index.css","instrument-sans-latin-ext-wght-italic.woff2","instrument-sans-latin-ext-wght-normal.woff2","instrument-sans-latin-wght-italic.woff2","instrument-sans-latin-wght-normal.woff2","instrument-serif-latin-400-italic.woff2","instrument-serif-latin-400-normal.woff2","instrument-serif-latin-ext-400-italic.woff2","instrument-serif-latin-ext-400-normal.woff2","inter-latin-ext-wght-italic.woff2","inter-latin-ext-wght-normal.woff2","inter-latin-wght-italic.woff2","inter-latin-wght-normal.woff2","jetbrains-mono-latin-ext-wght-italic.woff2","jetbrains-mono-latin-ext-wght-normal.woff2","jetbrains-mono-latin-wght-italic.woff2","jetbrains-mono-latin-wght-normal.woff2","league-gothic-latin-400-normal.woff2","league-gothic-latin-ext-400-normal.woff2","libre-caslon-condensed-latin-ext-wght-italic.woff2","libre-caslon-condensed-latin-ext-wght-normal.woff2","libre-caslon-condensed-latin-wght-italic.woff2","libre-caslon-condensed-latin-wght-normal.woff2","manifest.webmanifest","manrope-latin-ext-wght-normal.woff2","manrope-latin-wght-normal.woff2","maskable-192.png","maskable-512.png","noto-sans-latin-ext-wght-normal.woff2","noto-sans-latin-wght-normal.woff2","oswald-latin-ext-wght-normal.woff2","oswald-latin-wght-normal.woff2","pinyon-script-latin-400-normal.woff2","pinyon-script-latin-ext-400-normal.woff2","playfair-display-latin-ext-wght-italic.woff2","playfair-display-latin-ext-wght-normal.woff2","playfair-display-latin-wght-italic.woff2","playfair-display-latin-wght-normal.woff2","poppins-latin-500-normal.woff2","poppins-latin-600-normal.woff2","poppins-latin-ext-500-normal.woff2","poppins-latin-ext-600-normal.woff2","roboto-latin-ext-wght-italic.woff2","roboto-latin-ext-wght-normal.woff2","roboto-latin-wght-italic.woff2","roboto-latin-wght-normal.woff2","space-grotesk-latin-ext-wght-normal.woff2","space-grotesk-latin-wght-normal.woff2","space-mono-latin-400-italic.woff2","space-mono-latin-400-normal.woff2","space-mono-latin-700-italic.woff2","space-mono-latin-700-normal.woff2","space-mono-latin-ext-400-italic.woff2","space-mono-latin-ext-400-normal.woff2","space-mono-latin-ext-700-italic.woff2","space-mono-latin-ext-700-normal.woff2","syne-latin-ext-wght-normal.woff2","syne-latin-wght-normal.woff2"], PREFIX = 'post-studio-', CACHE = PREFIX + VERSION;
const url = p => new URL(p, self.registration.scope).href;
self.addEventListener('install', e => {
  // Baixa a versão inteira antes de se oferecer. Se um arquivo falhar, a versão atual continua valendo.
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(url(f), { cache: 'reload' })))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// A troca de versão só acontece quando a pessoa aceita.
self.addEventListener('message', e => { if (e.data === 'ativar') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const r = e.request;
  // Menu Compartilhar do celular: guarda os arquivos e abre o app, sem passar por servidor nenhum.
  if (r.method === 'POST' && r.url === url('receber-foto')) {
    e.respondWith((async () => {
      try {
        const files = (await r.formData()).getAll('fotos').filter(f => typeof f !== 'string').slice(0, 20), c = await caches.open('ps-recebidas');
        await Promise.all(files.map((f, i) => c.put(url('recebida-' + String(i).padStart(2, '0')), new Response(f, { headers: { 'content-type': f.type, 'x-nome': encodeURIComponent(f.name || 'foto.jpg') } }))));
      } catch (x) { /* abre o app mesmo assim, com a explicação */ }
      return Response.redirect(url('./#/receber'), 303);
    })()); return;
  }
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  if (r.mode === 'navigate') { e.respondWith(caches.open(CACHE).then(c => c.match(url('./'))).then(h => h || fetch(r))); return; }
  e.respondWith(caches.open(CACHE).then(c => c.match(r, { ignoreSearch: true, ignoreVary: true })).then(h => h || fetch(r)));
});
