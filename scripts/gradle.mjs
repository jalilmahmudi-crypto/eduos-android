// Menjalankan Gradle wrapper proyek Android (Windows: gradlew.bat, lainnya: ./gradlew).
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync, readdirSync } from 'node:fs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const android = join(root, 'android');
if (!existsSync(android)) { console.error('Folder android/ belum ada. Jalankan dulu: npm run android:init'); process.exit(1); }
const win = process.platform === 'win32';
const cmd = win ? 'gradlew.bat' : './gradlew';
const r = spawnSync(cmd, process.argv.slice(2), { cwd: android, stdio: 'inherit', shell: win });
if (r.status !== 0) process.exit(r.status || 1);

const dir = join(android, 'app', 'build', 'outputs', 'apk');
const found = [];
const walk = d => { for (const f of readdirSync(d, { withFileTypes: true })) { const p = join(d, f.name); if (f.isDirectory()) walk(p); else if (f.name.endsWith('.apk')) found.push(p); } };
if (existsSync(dir)) walk(dir);
console.log(found.length ? '\nAPK selesai:\n' + found.join('\n') : '\nBuild selesai, tetapi file APK tidak ditemukan.');
