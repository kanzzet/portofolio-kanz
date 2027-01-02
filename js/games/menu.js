/* Halaman pilih game. Three.js dan kode tiap game baru diunduh saat gamenya dibuka. */
import { openStage, leaveStage } from './stage.js';

const $ = id => document.getElementById(id);
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

function scores() {
  const best = get('drift-best', 0), owned = get('claw-owned', []), beat = get('oren-best', 0), pay = get('kurir-best', 0), nights = get('pos-malam', 0), carts = get('nasgor-malam', 0), days = get('warnet-hari', 0);
  $('score-drift').textContent = best ? 'Rekor ' + best.toLocaleString('id-ID') : '';
  $('score-claw').textContent = Array.isArray(owned) && owned.length ? owned.length + ' dari 24 quotes' : '';
  $('score-pos').textContent = nights ? Math.min(5, nights) + ' dari 5 malam' : '';
  $('score-nasgor').textContent = carts ? Math.min(5, carts) + ' dari 5 malam' : '';
  const pagi = get('sarung-malam', 0); $('score-sarung').textContent = pagi ? Math.min(30, pagi) + ' dari 30 malam' : '';
  const debat = get('debat-menang', 0); $('score-debat').textContent = debat ? 'Menang ' + debat + ' kali' : '';
  const kc = get('sepeda-kucing', []); $('score-sepeda').textContent = Array.isArray(kc) && kc.length ? kc.length + ' dari 15 kucing' : '';
  const ik = get('mancing-buku', 0); $('score-mancing').textContent = ik ? ik + ' dari 25 ikan' : '';
  const hk = get('kebun-hari', 0); $('score-kebun').textContent = hk ? 'Hari ke-' + hk : '';
  $('score-warnet').textContent = days ? Math.min(7, days) + ' dari 7 hari' : '';
  $('score-kurir').textContent = pay ? 'Rekor Rp' + pay.toLocaleString('id-ID') : '';
  $('score-oren').textContent = beat ? beat + ' lawan kalah' : '';
}
window.addEventListener('gamescore', scores);
window.addEventListener('hashchange', scores);
scores();

const GAMES = {
  kebun: { load: () => import('./kebun.js?v=14'), msg: 'Nyiram bibit dulu...' },
  mancing: { load: () => import('./mancing.js?v=7'), msg: 'Menyiapkan umpan...' },
  sepeda: { load: () => import('./sepeda.js?v=2'), msg: 'Memompa ban...' },
  debat: { load: () => import('./debat.js?v=3'), msg: 'Menyiapkan podium...' },
  drift: { load: () => import('./drift.js?v=2'), msg: 'Memanaskan mesin...' },
  pos: { load: () => import('./pos.js?v=2'), msg: 'Menyalakan kamera...' },
  sarung: { load: () => import('./sarung.js?v=2'), msg: 'Mengikat sarung...' },
  warnet: { load: () => import('./warnet.js?v=1'), msg: 'Menyambungkan modem...' },
  nasgor: { load: () => import('./nasgor.js?v=1'), msg: 'Menyalakan kompor...' },
  kurir: { load: () => import('./kurir.js?v=1'), msg: 'Membangun kampung...' },
  oren: { load: () => import('./oren.js?v=3'), msg: 'Mengasah cakar...' }
};

async function launch(name) {
  const box = $('stage-load'), msg = $('stage-msg');
  let game = null, gone = false;
  for (const k in GAMES) $('box-' + k).hidden = k !== name;
  box.hidden = false; msg.textContent = GAMES[name].msg;
  openStage({
    layout: (w, h) => game && game.handlers.layout(w, h),
    leaveFull: () => game && game.handlers.leaveFull(),
    close: () => { gone = true; if (game) game.handlers.close(); }
  });
  try {
    const [m] = await Promise.all([GAMES[name].load(), document.fonts.load('20px "Dela Gothic One"').catch(() => {})]);
    if (gone) return;
    m.open(); game = m;
    window.dispatchEvent(new Event('resize'));
    box.hidden = true;
  } catch (err) {
    console.error(err);
    msg.textContent = 'Game gagal dibuka. Cek koneksi, atau coba browser lain.';
  }
}
for (const k in GAMES) $('play-' + k).addEventListener('click', () => launch(k));
$('stage-back').addEventListener('click', leaveStage);
