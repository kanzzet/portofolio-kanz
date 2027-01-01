/* Mengumpulkan berkas Kebun Diary saja (bukan seluruh portofolio) ke satu folder untuk dimasukkan ke APK.
   node apk/kumpul.mjs <folder tujuan> */
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, cpSync, existsSync, rmSync } from 'node:fs';
import { dirname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const sini = dirname(fileURLToPath(import.meta.url)), akar = resolve(sini, '..'), ke = resolve(process.argv[2] || join(sini, 'app/src/main/assets'));
rmSync(ke, { recursive: true, force: true }); const sudah = new Set();
function salin(f) { if (sudah.has(f)) return; sudah.add(f); const a = join(akar, f), t = join(ke, f); if (!existsSync(a)) throw new Error('Berkas hilang: ' + f); mkdirSync(dirname(t), { recursive: true });
  if (f.endsWith('.js') && !f.includes('vendor/')) { const isi = readFileSync(a, 'utf8'); for (const m of isi.matchAll(/(?:from|import|new URL)\s*\(?\s*'(\.[^'?]+)/g)) salin(normalize(join(dirname(f), m[1]))); }
  copyFileSync(a, t); }
salin('js/games/kebun.js'); salin('js/games/stage.js'); salin('css/kebun.css'); salin('css/style.css'); salin('assets/images/games/kebun-ikon.webp'); cpSync(join(akar, 'assets/audio/kebun'), join(ke, 'assets/audio/kebun'), { recursive: true }); cpSync(join(sini, 'font'), join(ke, 'font'), { recursive: true });
/* gambar latar portofolio nggak dipakai di sini */
writeFileSync(join(ke, 'css/style.css'), readFileSync(join(ke, 'css/style.css'), 'utf8').replace(/,\s*url\('\.\.\/assets\/images\/background\.webp'\)[^;]*/, '')); copyFileSync(join(sini, 'index.html'), join(ke, 'index.html')); console.log(sudah.size, 'berkas ke', ke);
