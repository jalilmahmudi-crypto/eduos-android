// Menyalin file web EduOS ke folder www/ yang dibungkus Capacitor menjadi APK.
import { cpSync, rmSync, mkdirSync, existsSync } from 'node:fs';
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
console.log('www/ siap: ' + items.join(', '));
