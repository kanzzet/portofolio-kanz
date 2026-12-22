/* Halaman pilih game. Three.js baru diunduh saat Drift Touge dibuka. */
import { openStage, leaveStage } from './stage.js';

const $ = id => document.getElementById(id);
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

function scores() {
  const best = get('drift-best', 0), owned = get('claw-owned', []);
  $('score-drift').textContent = best ? 'Rekor ' + best.toLocaleString('id-ID') : 'Belum ada rekor';
  $('score-claw').textContent = (Array.isArray(owned) ? owned.length : 0) + ' dari 24 quotes';
}
window.addEventListener('gamescore', scores);
window.addEventListener('hashchange', scores);
scores();

$('play-drift').addEventListener('click', async () => {
  const box = $('stage-load'), msg = $('stage-msg');
  let game = null, gone = false;
  box.hidden = false; box.classList.remove('fail'); msg.textContent = 'Memanaskan mesin...';
  openStage({
    layout: (w, h) => game && game.handlers.layout(w, h),
    leaveFull: () => game && game.handlers.leaveFull(),
    close: () => { gone = true; if (game) game.handlers.close(); }
  });
  try {
    const [m] = await Promise.all([import('./drift.js'), document.fonts.load('20px "Dela Gothic One"').catch(() => {})]);
    if (gone) return;
    m.open(); game = m;
    window.dispatchEvent(new Event('resize'));
    box.hidden = true;
  } catch (err) {
    console.error(err);
    box.classList.add('fail');
    msg.textContent = 'Game gagal dibuka. Cek koneksi, atau coba browser lain.';
  }
});
$('stage-back').addEventListener('click', leaveStage);
