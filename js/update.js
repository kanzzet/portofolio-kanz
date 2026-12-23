/* Pengunjung lama otomatis pindah ke versi terbaru.
   Tiap halaman dibuka atau dilihat lagi, tanya server kapan situs terakhir diubah.
   Kalau lebih baru dari yang sedang tampil, muat ulang, tapi tidak di tengah permainan. */
(function () {
  'use strict';
  const KEY = 'situs-versi', JEDA = 60000;
  let last = 0, ready = null;

  const seen = () => { try { return sessionStorage.getItem(KEY); } catch { return null; } };
  const busy = () => !document.getElementById('stage').hidden || location.hash === '#capit' || !!document.querySelector('dialog[open]');

  function apply() {
    if (!ready || busy()) return;
    // Cukup sekali per versi, supaya tidak pernah muat ulang berputar-putar.
    try { sessionStorage.setItem(KEY, ready); } catch { return; }
    location.reload();
  }

  async function check() {
    if (document.hidden) return;
    if (ready) return apply();
    if (last && Date.now() - last < JEDA) return;
    last = Date.now();
    try {
      const res = await fetch(location.pathname, { cache: 'no-cache' });
      const at = res.ok && res.headers.get('last-modified');
      if (at && Date.parse(at) > Date.parse(document.lastModified) && seen() !== at) { ready = at; apply(); }
    } catch { /* sedang offline: coba lagi nanti */ }
  }

  document.addEventListener('visibilitychange', check);
  window.addEventListener('pageshow', check);
  window.addEventListener('hashchange', () => setTimeout(apply));
  window.addEventListener('popstate', () => setTimeout(apply));
})();
