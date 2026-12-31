import { execSync } from 'node:child_process'; import { mkdirSync, writeFileSync } from 'node:fs';
const P = 'ceo.sang.furqon.kebun', sh = c => execSync('adb ' + c, { maxBuffer: 1e8 }).toString().trim(), tidur = s => new Promise(r => setTimeout(r, s * 1000)); mkdirSync('hasil', { recursive: true });
const foto = n => writeFileSync(`hasil/${n}.png`, execSync('adb exec-out screencap -p', { maxBuffer: 1e8 })); let ws, no = 0;
async function sambung() { for (let i = 0; i < 40; i++) try { const pid = sh('shell pidof ' + P); sh('forward tcp:9222 localabstract:webview_devtools_remote_' + pid); const d = (await (await fetch('http://localhost:9222/json')).json()).find(x => x.url.includes('kebun.local')); ws = new WebSocket(d.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; }); return; } catch { await tidur(1); } throw new Error('devtools nggak nyambung'); }
const js = e => new Promise((r, j) => { const id = ++no; const f = m => { const d = JSON.parse(m.data); if (d.id !== id) return; ws.removeEventListener('message', f); d.result?.exceptionDetails ? j(new Error(JSON.stringify(d.result.exceptionDetails).slice(0, 400))) : r(d.result.result.value); }; ws.addEventListener('message', f); ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: e, awaitPromise: true, returnByValue: true } })); });
const cek = async (n, e) => console.log('HASIL', n, JSON.stringify(await js(e)));
const tunggu = async (e, s = 60) => { const t = Date.now(); while (!await js(e)) { if (Date.now() - t > s * 1000) throw new Error('kelamaan: ' + e); await tidur(.5); } return ((Date.now() - t) / 1000).toFixed(1); };
const ketuk = async q => { const [x, y] = await js(`(()=>{const r=document.querySelector('${q}').getBoundingClientRect(),d=devicePixelRatio;return [Math.round((r.x+r.width/2)*d),Math.round((r.y+r.height/2)*d)]})()`); sh(`shell input tap ${x} ${y}`); console.log('KETUK', q, x, y); await tidur(2); };
const buka = `['menu','jeda','setel','panel','nama','tanya'].filter(i=>!document.getElementById('kb-'+i).hidden).join()`, siap = `!!document.querySelector('#kb-mulai')&&!document.querySelector('#kb-mulai').disabled&&!/Menyiapkan/.test(document.querySelector('#kb-mulai').textContent)`;
try {
  sh('shell cmd connectivity airplane-mode enable'); sh('logcat -c'); sh(`shell am start -W -n ${P}/.MainActivity`); await sambung(); console.log('HASIL siap', await tunggu(siap, 90)); await tidur(4); foto('1-menu');
  await cek('layar', `[innerWidth,innerHeight,devicePixelRatio,navigator.userAgent.match(/Chrome.[0-9]+/)[0],navigator.onLine,[...document.fonts].map(f=>f.status).join()]`);
  await ketuk('#kb-mulai'); await cek('sesudah mulai', buka); await ketuk('#kb-nama-oke'); foto('2-intro'); await cek('sesudah nama', buka);
  await js(`import('https://kebun.local/js/games/kebun.js').then(m=>{m.uji.film?.habis();return 1})`); await tidur(2); await js(`(()=>{for(let i=0;i<60;i++)document.getElementById('kb-obrol').click();return 1})()`); await tidur(4); foto('3-main');
  await cek('lagu', `import('https://kebun.local/js/games/kebun-suara.js?v=3').then(m=>m.suara.lagu)`);
  await cek('fps', `new Promise(r=>{let n=0;const t=performance.now(),f=()=>{n++;performance.now()-t>4000?r(n/4):requestAnimationFrame(f)};f()})`);
  sh('shell input keyevent BACK'); await tidur(2); await cek('kembali jadi jeda', buka); foto('4-jeda'); sh('shell input keyevent BACK'); await tidur(2); await cek('kembali lagi', buka);
  sh('shell input keyevent HOME'); await tidur(3); sh(`shell am start -n ${P}/.MainActivity`); await tidur(3); await cek('balik dari home', buka); await cek('simpanan', `JSON.parse(localStorage.getItem('kebun-simpan')||'null')?.nama`);
  sh('shell am force-stop ' + P); sh(`shell am start -W -n ${P}/.MainActivity`); await sambung(); await tunggu(siap, 90); await tidur(3); foto('5-buka-lagi'); await cek('simpanan sesudah dibuka lagi', `[document.querySelector('#kb-mulai').textContent,!!localStorage.getItem('kebun-simpan')]`);
  sh('shell input keyevent BACK'); await tidur(3); console.log('HASIL di depan sesudah keluar', sh('shell dumpsys activity activities').match(/topResumedActivity.*/)?.[0]);
} catch (e) { console.log('GAGAL', e.message); try { foto('9-gagal'); } catch {} }
console.log(execSync('adb logcat -d | grep -E "FATAL|AndroidRuntime: |CONSOLE" | head -20 || true').toString());
