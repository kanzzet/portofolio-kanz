// ubah ubah aja wok kalau mau, bebas yak... jangan hapus credit wok
// instagram: @kanzgt
(function () {
  'use strict';
  const MESSAGES = [
    'halooo welcome😸',
    'terimakasih sudah berkunjung',
    'ingin website seperti ini? chat Gwehj di instagram'
  ];
  const START = 6000, GAP = 3200, STAY = 6000;

  const audio = new Audio('assets/audio/notification.mp3');
  audio.preload = 'auto';

  // Browser HP baru mengizinkan suara setelah sentuhan pertama.
  window.addEventListener('pointerup', () => {
    audio.muted = true;
    audio.play().then(() => { audio.pause(); audio.currentTime = 0; }).catch(() => {}).finally(() => { audio.muted = false; });
  }, { once: true });

  function dismiss(el, x) {
    if (!el || el.dataset.gone) return;
    el.dataset.gone = '1';
    el.classList.remove('show');
    if (x) el.style.transform = `translateX(${x > 0 ? 110 : -110}%)`;
    else el.style.transform = '';
    setTimeout(() => el.remove(), 400);
  }

  function notify(text) {
    const box = document.getElementById('notifs');
    [...box.children].forEach(el => dismiss(el));

    const el = document.createElement('div');
    el.className = 'notif';
    el.innerHTML = '<div><img src="assets/images/profile.webp" alt=""><svg class="ic" aria-hidden="true"><use href="#i-whatsapp"/></svg></div><p><b>kanzz <time>sekarang</time></b><span></span></p>';
    el.querySelector('span').textContent = text;
    box.append(el);

    // Usap ke samping atau ketuk untuk menutup.
    let from = null, dx = 0;
    el.addEventListener('pointerdown', e => { from = e.clientX; dx = 0; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', e => {
      if (from === null) return;
      dx = e.clientX - from;
      el.style.transform = `translateX(${dx}px)`;
    });
    el.addEventListener('pointerup', () => {
      from = null;
      if (Math.abs(dx) > 60) dismiss(el, dx);
      else if (Math.abs(dx) < 6) dismiss(el);
      else el.style.transform = '';
    });
    el.addEventListener('pointercancel', () => { from = null; el.style.transform = ''; });

    audio.currentTime = 0;
    audio.play().catch(() => {});
    void el.offsetHeight;
    el.classList.add('show');
    setTimeout(() => dismiss(el), STAY);
  }

  MESSAGES.forEach((m, i) => setTimeout(() => notify(m), START + i * GAP));
})();
