/* Panggung layar penuh untuk game landscape.
   Android: layar penuh + kunci landscape. Browser yang menolak (mis. iPhone):
   isi panggung diputar 90 derajat selama HP masih dipegang tegak. */
const box = document.getElementById('stage'), inner = document.getElementById('stage-inner');
let onClose = null, onLayout = null, onLeaveFull = null, wake = null;

function layout() {
  if (box.hidden) return;
  const w = box.clientWidth, h = box.clientHeight, turn = h > w;
  inner.style.width = (turn ? h : w) + 'px';
  inner.style.height = (turn ? w : h) + 'px';
  inner.style.transform = turn ? `translateX(${w}px) rotate(90deg)` : 'none';
  box.classList.toggle('turned', turn);
  if (onLayout) onLayout(turn ? h : w, turn ? w : h);
}

/* Harus dipanggil langsung dari ketukan pengguna. */
export async function goFull() {
  try {
    const f = box.requestFullscreen || box.webkitRequestFullscreen;
    if (f && !document.fullscreenElement) await f.call(box, { navigationUI: 'hide' });
  } catch { /* tidak diizinkan: tetap jalan tanpa layar penuh */ }
  /* keburu ditutup sebelum layar penuhnya nyala */
  if (box.hidden) { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); return; }
  try { await screen.orientation.lock('landscape'); } catch { /* pakai putaran CSS */ }
  try { wake = wake || await navigator.wakeLock.request('screen'); } catch { /* opsional */ }
  layout();
}

export function openStage(handlers) {
  onClose = handlers.close; onLayout = handlers.layout; onLeaveFull = handlers.leaveFull;
  box.hidden = false;
  document.querySelector('.app').inert = true;
  history.pushState({ stage: true }, '');
  goFull(); layout();
}

export function leaveStage() { if (!box.hidden) history.back(); }

function shut() {
  if (box.hidden) return;
  box.hidden = true;
  document.querySelector('.app').inert = false;
  const done = onClose;
  onClose = onLayout = onLeaveFull = null;
  try { screen.orientation.unlock(); } catch { /* tidak didukung */ }
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  if (wake) { wake.release().catch(() => {}); wake = null; }
  if (done) done();
}

window.addEventListener('popstate', shut);
window.addEventListener('resize', layout);
document.addEventListener('fullscreenchange', () => { layout(); if (!document.fullscreenElement && onLeaveFull) onLeaveFull(); });
box.addEventListener('contextmenu', e => e.preventDefault());
box.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
