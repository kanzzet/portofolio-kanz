/* Bikin assets/images/games/kebun-ikon.webp dan js/games/kebun-ikon.js. Butuh server lokal di akar repo: python3 -m http.server 8123 */
import { createRequire } from 'module'; import { writeFileSync } from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright'), b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log(e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text()));
await p.goto('http://localhost:8123/tools/kebun-ikon.html'); await p.waitForFunction('window.hasil', null, { timeout: 90000 }); const h = await p.evaluate('hasil'); await b.close();
writeFileSync('assets/images/games/kebun-ikon.webp', Buffer.from(h.url.split(',')[1], 'base64'));
writeFileSync('js/games/kebun-ikon.js', `/* Dibuat tools/kebun-ikon.mjs. Urutan gambar di assets/images/games/kebun-ikon.webp */\nexport const KOL = ${h.KOL}, BARIS = ${h.baris}, URUT = '${h.nama.join(' ')}'.split(' ');\n`); console.log(h.nama.length, h.baris);
