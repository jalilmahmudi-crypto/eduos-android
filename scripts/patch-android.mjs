// Menyesuaikan proyek android/ hasil `npx cap add android` (aman dijalankan berulang):
// - izin notifikasi & alarm tepat waktu
// - ikon aplikasi dari icons/ dan ikon kecil notifikasi
// - warna tema gelap EduOS
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const res = join(root, 'android', 'app', 'src', 'main', 'res');
const manifestPath = join(root, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
if (!existsSync(manifestPath)) { console.error('android/ belum dibuat. Jalankan: npx cap add android'); process.exit(1); }

// 1) Izin
let mf = readFileSync(manifestPath, 'utf8');
const perms = [
  'android.permission.INTERNET',
  'android.permission.POST_NOTIFICATIONS',
  'android.permission.SCHEDULE_EXACT_ALARM',
  'android.permission.RECEIVE_BOOT_COMPLETED',
  'android.permission.VIBRATE',
  'android.permission.WAKE_LOCK',
];
const add = perms.filter(p => !mf.includes(`"${p}"`)).map(p => `    <uses-permission android:name="${p}" />`).join('\n');
if (add) mf = mf.replace('</manifest>', add + '\n</manifest>');
// Kamera untuk foto catatan (opsional, tidak wajib ada).
if (!mf.includes('android.hardware.camera')) mf = mf.replace('</manifest>', '    <uses-feature android:name="android.hardware.camera" android:required="false" />\n</manifest>');
// Keyboard: jendela mengecil saat keyboard muncul, sehingga kotak chat tetap terlihat.
mf = mf.replace(/<activity([^>]*?)android:name="\.MainActivity"([^>]*)>/, (m, a, b) => /windowSoftInputMode/.test(m) ? m.replace(/android:windowSoftInputMode="[^"]*"/, 'android:windowSoftInputMode="adjustResize"') : `<activity${a}android:name=".MainActivity"${b} android:windowSoftInputMode="adjustResize">`);
writeFileSync(manifestPath, mf);

// Android 15 memaksa edge-to-edge (aplikasi digambar di bawah status bar & bar navigasi sistem).
// EduOS memilih tata letak biasa supaya bar bawah dan kotak chat tidak tertutup.
const stylesPath = join(res, 'values', 'styles.xml');
if (existsSync(stylesPath)) {
  let st = readFileSync(stylesPath, 'utf8');
  if (!st.includes('xmlns:tools=')) st = st.replace('<resources', '<resources xmlns:tools="http://schemas.android.com/tools"');
  st = st.replace(/(<style name="AppTheme[^"]*"[^>]*>)([\s\S]*?)(<\/style>)/g, (m, open, body, close) => {
    let b = body;
    if (!b.includes('windowOptOutEdgeToEdgeEnforcement')) b += '    <item name="android:windowOptOutEdgeToEdgeEnforcement" tools:targetApi="35">true</item>\n    ';
    if (!b.includes('android:statusBarColor')) b += '<item name="android:statusBarColor">#0B0E2C</item>\n    ';
    if (!b.includes('android:navigationBarColor')) b += '<item name="android:navigationBarColor">#0D1134</item>\n    ';
    return open + b + close;
  });
  writeFileSync(stylesPath, st);
}

// 2) Ikon aplikasi: pakai PNG EduOS, hapus ikon adaptif bawaan Capacitor.
const icon = join(root, 'icons', 'icon-512.png');
for (const d of ['mipmap-mdpi', 'mipmap-hdpi', 'mipmap-xhdpi', 'mipmap-xxhdpi', 'mipmap-xxxhdpi']) {
  const dir = join(res, d); mkdirSync(dir, { recursive: true });
  for (const n of ['ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png']) copyFileSync(icon, join(dir, n));
}
rmSync(join(res, 'mipmap-anydpi-v26'), { recursive: true, force: true });

// 3) Ikon kecil notifikasi (putih, vektor bintang EduOS).
mkdirSync(join(res, 'drawable'), { recursive: true });
writeFileSync(join(res, 'drawable', 'ic_stat_eduos.xml'), `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">
  <path android:fillColor="#FFFFFFFF" android:pathData="M12,3c0.6,4.2 2.8,6.4 7,7c-4.2,0.6 -6.4,2.8 -7,7c-0.6,-4.2 -2.8,-6.4 -7,-7c4.2,-0.6 6.4,-2.8 7,-7z"/>
  <path android:fillColor="#FFFFFFFF" android:pathData="M19,15.5c0.2,1.4 0.9,2.1 2.3,2.3c-1.4,0.2 -2.1,0.9 -2.3,2.3c-0.2,-1.4 -0.9,-2.1 -2.3,-2.3c1.4,-0.2 2.1,-0.9 2.3,-2.3z"/>
</vector>
`);

// 4) Warna tema (status bar & latar splash) gelap.
const valuesDir = join(res, 'values'); mkdirSync(valuesDir, { recursive: true });
const colors = join(valuesDir, 'colors.xml');
let cx = existsSync(colors) ? readFileSync(colors, 'utf8') : '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n</resources>\n';
const setColor = (name, val) => {
  const re = new RegExp(`<color name="${name}">[^<]*</color>`);
  cx = re.test(cx) ? cx.replace(re, `<color name="${name}">${val}</color>`) : cx.replace('</resources>', `    <color name="${name}">${val}</color>\n</resources>`);
};
setColor('colorPrimary', '#FFC83D'); setColor('colorPrimaryDark', '#0B0E2C'); setColor('colorAccent', '#D8FF6A');
writeFileSync(colors, cx);

console.log('android/ sudah disesuaikan: izin notifikasi & alarm, ikon, tema.');
