/* Pindah tab lewat hash (#about, #game, ...) supaya tombol Back di HP ikut jalan. */
(function () {
  'use strict';
  const TABS = ['home', 'about', 'love', 'game', 'capit', 'contact'];
  const app = document.querySelector('.app');

  function show(e) {
    const hash = location.hash.slice(1);
    const tab = TABS.includes(hash) ? hash : 'home';
    app.dataset.tab = tab;
    TABS.forEach(t => document.getElementById('tab-' + t).classList.toggle('active', t === tab));
    document.querySelectorAll('nav a').forEach(a => {
      if (a.dataset.tab === (tab === 'capit' ? 'game' : tab)) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    if (e) window.scrollTo(0, 0); // saat dimuat ulang, posisi baca dibiarkan
    if (tab === 'capit') window.clawGame.start();
    else window.clawGame.stop();
  }

  window.addEventListener('hashchange', show);
  show();
})();
