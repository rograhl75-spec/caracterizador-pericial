/* Service worker do Caracterizador Pericial: permite abrir o app sem internet.
   Estratégia: rede primeiro (sempre a versão mais nova quando há conexão) e cópia local como reserva.
   Ao incluir um arquivo novo no site, acrescente-o em ARQUIVOS e mude VERSAO. */
const VERSAO = 'v77';
const CACHE = 'caracterizador-' + VERSAO;
const ARQUIVOS = [
  './', 'index.html', 'termos.html', 'privacidade.html', 'manifest.webmanifest', 'css/estilo.css',
  'js/compat.js', 'js/marca.js', 'js/motor.js', 'js/app.js', 'js/casos.js', 'js/casos-pagina.js', 'js/cnis.js', 'casos-teste.html',
  'dados/biblioteca.js', 'dados/quesitos.js', 'dados/a11-ficha.js', 'dados/nr15-quali.js', 'dados/normas-base.js', 'dados/nr15-anexo11.js', 'dados/nr15-anexo13.js', 'dados/in128-artigos.js',
  'dados/atualizacoes.js', 'dados/nr16.js', 'dados/fontes.js', 'dados/alertas.js', 'dados/glossario.js', 'dados/novidades.js', 'dados/ajuda.js', 'dados/funcoes.js', 'dados/textos.js', 'dados/historico-nr.js', 'dados/saude.js',
  'img/logo-grahl.png', 'img/timbrado-a4-retrato.jpg', 'img/timbrado-a4-paisagem.jpg', 'img/icone-192.png', 'img/icone-512.png', 'img/icone-apple-180.png', 'img/icone-maskable-512.png'
];

self.addEventListener('install', ev => {
  ev.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', ev => {
  ev.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('caracterizador-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

function comTempo(promessa, ms) {
  return new Promise((ok, falha) => { const t = setTimeout(() => falha(new Error('tempo')), ms); promessa.then(r => { clearTimeout(t); ok(r); }, e => { clearTimeout(t); falha(e); }); });
}

self.addEventListener('fetch', ev => {
  const req = ev.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  /* fontes do Google: usa a cópia local e atualiza em segundo plano */
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    ev.respondWith(caches.open(CACHE).then(async c => {
      const local = await c.match(req);
      const rede = fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }).catch(() => local);
      return local || rede;
    }));
    return;
  }
  if (url.origin !== self.location.origin) return;
  /* arquivos do próprio site: rede primeiro, cópia local se estiver sem conexão ou lento */
  /* a busca na rede continua mesmo depois do tempo-limite: em conexão lenta a página usa a cópia local
     agora, e a cópia é atualizada quando a resposta chegar (antes ela era descartada e o cache nunca se atualizava) */
  /* cache: 'no-cache' revalida no servidor (ETag, resposta 304 barata): sem isso o cache HTTP do GitHub Pages
     (até 10 min) podia entregar arquivos antigos logo depois de uma publicação e misturar versões */
  const busca = req.mode === 'navigate' ? fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(req, { cache: 'no-cache' });
  const rede = busca.then(async r => { if (r.ok) { const c = await caches.open(CACHE); await c.put(req, r.clone()); } return r; });
  ev.waitUntil(rede.catch(() => {}));
  ev.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      return await comTempo(rede.then(r => r.clone()), 5000);
    } catch (e) {
      return (await c.match(req, { ignoreSearch: true })) || (req.mode === 'navigate' ? c.match('index.html') : Response.error());
    }
  })());
});
