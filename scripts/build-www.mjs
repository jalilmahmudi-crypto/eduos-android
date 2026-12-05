// Menyalin file web EduOS ke folder www/ yang dibungkus Capacitor menjadi APK.
import { cpSync, rmSync, mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'www');
const items = ['index.html', 'manifest.webmanifest', 'sw.js', 'css', 'js', 'icons'];

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const it of items) {
  const src = join(root, it);
  if (!existsSync(src)) { console.error('Tidak ditemukan: ' + it); process.exit(1); }
  cpSync(src, join(out, it), { recursive: true });
}
// Inti JavaScript Capacitor (registerPlugin). Tanpa ini plugin native (notifikasi, tombol kembali, bagikan) tidak tersambung.
const core = join(root, 'node_modules', '@capacitor', 'core', 'dist', 'capacitor.js');
if (existsSync(core)) {
  cpSync(core, join(out, 'js', 'capacitor.js'));
  const idx = join(out, 'index.html');
  const html = readFileSync(idx, 'utf8');
  const tag = '<script src="js/native.js';
  if (!html.includes(tag)) { console.error('index.html tidak memuat js/native.js'); process.exit(1); }
  writeFileSync(idx, html.replace(tag, '<script src="js/capacitor.js"></script>\n  ' + tag));
  console.log('Capacitor core disertakan.');
} else if (process.env.CI) { console.error('node_modules/@capacitor/core tidak ditemukan. Jalankan npm install.'); process.exit(1); }
else console.warn('Peringatan: @capacitor/core belum terpasang (npm install). APK tanpa ini tidak bisa memakai notifikasi native.');
console.log('www/ siap: ' + items.join(', '));
