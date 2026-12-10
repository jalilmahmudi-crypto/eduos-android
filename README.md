# Kunang — Belajar sampai menyala

Aplikasi belajar pribadi berbasis AI untuk Android, Windows, dan browser. Spesifikasi lengkap: [docs/PRD-EduOS.md](docs/PRD-EduOS.md).

## Unduh

- **Halaman unduh:** https://jalilmahmudi-crypto.github.io/eduos-android/
- **Android:** [Kunang-Android.apk](https://github.com/jalilmahmudi-crypto/eduos-android/releases/download/app-latest/Kunang-Android.apk)
- **Windows:** [Kunang-Windows-Setup.exe](https://github.com/jalilmahmudi-crypto/eduos-android/releases/download/app-latest/Kunang-Windows-Setup.exe) (belum bertanda tangan digital; bila SmartScreen muncul, pilih *Info selengkapnya* → *Tetap jalankan*)
- **Versi web:** https://jalilmahmudi-crypto.github.io/eduos-android/app.html

Kedua file dibangun ulang otomatis oleh GitHub Actions setiap ada push ke `main` dan diterbitkan di rilis [`app-latest`](https://github.com/jalilmahmudi-crypto/eduos-android/releases/tag/app-latest).

## Menjalankan

```powershell
python -m http.server 5173 --bind 127.0.0.1
```

Lalu buka http://localhost:5173/app.html (sebaiknya di ponsel/mode responsif). `index.html` adalah halaman unduh; aplikasinya ada di `app.html`. Jangan buka file langsung lewat `file://`.

## Akses dari Android

Kunang adalah **PWA** (Progressive Web App): bisa dipasang di layar utama Android lewat Chrome, terbuka layar penuh seperti aplikasi, dan tetap terbuka saat offline (fitur AI tetap butuh internet).

**Coba cepat lewat Wi-Fi yang sama** (tanpa tombol "Instal", hanya pintasan):

```powershell
python -m http.server 5173 --bind 0.0.0.0
```

Buka `http://<IP-laptop>:5173` di Chrome Android (cek IP dengan `ipconfig`). Windows mungkin meminta izin firewall.

**Pasang sebagai aplikasi** (butuh HTTPS): unggah seluruh folder ini ke hosting statis gratis seperti GitHub Pages, Netlify, atau Cloudflare Pages. Buka URL `https://...` di Chrome Android → menu titik tiga → **Instal aplikasi**. Di dalam app juga muncul kartu **"Pasang Kunang di HP"**.

## APK Android (Capacitor)

Proyek ini sudah disiapkan untuk dibungkus menjadi APK dengan [Capacitor](https://capacitorjs.com). Di dalam APK, Kunang mendapat kemampuan yang tidak dimiliki versi web:

- **Alarm & pengingat tetap berbunyi saat aplikasi ditutup** (notifikasi sistem Android terjadwal, kanal "Alarm belajar" berprioritas tinggi). Alarm berulang per hari, pengingat, jadwal kalender, dan pengingat streak malam disinkronkan otomatis setiap data berubah.
- Pesan dari Nala muncul di bilah notifikasi saat aplikasi di latar; ketuk untuk membuka layar terkait.
- Tombol **kembali** Android: menutup sheet/drawer, lalu kembali ke layar sebelumnya.
- **Impor website tanpa batasan CORS** (permintaan HTTP native).
- Ekspor cadangan `.json` dan jadwal `.ics` lewat menu **Bagikan** Android.

File terkait: `package.json`, `capacitor.config.json`, `js/native.js` (jembatan native; tidak aktif di browser), `scripts/` (salin web ke `www/`, sesuaikan proyek Android, jalankan Gradle), `.github/workflows/android-apk.yml`.

**Cara A — build di GitHub (tanpa memasang apa pun di laptop).** Unggah proyek ke repositori GitHub, buka tab **Actions → Build Android & Windows → Run workflow**. Hasilnya (`Kunang-Android.apk` dan `Kunang-Windows-Setup.exe`) terbit di rilis `app-latest`.

**Cara B — build di laptop.** Butuh Node.js (sudah ada), **JDK 21**, dan **Android SDK** (platform 35 + build-tools). Cara termudah: pasang Android Studio (sudah membawa JDK & SDK). Lalu:

```powershell
npm install
```

```powershell
npm run android:init
```

```powershell
npm run apk
```

APK debug ada di `android/app/build/outputs/apk/debug/app-debug.apk`. Setelah mengubah kode web, cukup jalankan `npm run apk` lagi.

**Cek notifikasi di luar aplikasi:** buka Profil → Notifikasi → **Tes notifikasi**, lalu tutup aplikasi; notifikasi uji muncul 5 detik kemudian. Bila tidak muncul, buka Pengaturan HP → Aplikasi → Kunang: aktifkan Notifikasi dan "Alarm & pengingat", dan setel Baterai ke "Tidak dibatasi" (beberapa merek HP mematikan alarm aplikasi yang dibatasi baterainya).

**Memasang di HP:** kirim file APK ke HP, buka, izinkan "Instal aplikasi tidak dikenal". Saat pertama dibuka, izinkan **Notifikasi** dan **Alarm & pengingat** agar alarm berbunyi tepat waktu. APK debug untuk pemakaian pribadi; untuk Play Store perlu build rilis yang ditandatangani (`npm run apk:release` + keystore).

## Identitas & gamifikasi

**Kunang** (dulu EduOS) memakai maskot **Nala**, kunang-kunang kecil yang perutnya menyala. Semua aset adalah SVG buatan sendiri di `js/art.js` (tanpa file gambar, beranimasi, ringan):

| Aset | Fungsi |
|---|---|
| Nala (10 pose: idle, wave, happy, think, sleep, cheer, talk, sad, read, proud) | Pemandu di beranda, chat, kuis, notifikasi; cahaya perutnya bisa diredupkan |
| Logo & ikon aplikasi | Nala dengan sayap dan cahaya, latar malam (`icons/`) |
| Toples kunang | Streak: tiap hari belajar menambah kunang yang menyala; gelap bila 2 hari bolos, biru saat mode istirahat |
| Lambang rank | Percik → Kerlip → Pijar → Nyala → Suar → Purnama |
| Bola cahaya | Mata uang XP |
| Peti quest | Tertutup saat quest berjalan, terbuka bercahaya saat selesai |
| Medali achievement | Warna per achievement; abu-abu dengan gembok bila belum terbuka |
| Sawah malam | Pemandangan pembuka dengan gunung, sawah, dan kunang-kunang |
| Avatar karakter | 5 jenjang (SD, SMP, SMA/SMK, mahasiswa, wisuda) + 14 profesi (guru, dokter, perawat, insinyur, programmer, ilmuwan, petani, koki, pilot, astronot, atlet, seniman, pengusaha, musisi); rambut pendek/panjang/hijab; 4 warna kulit (`js/avatars.js`) |
| Foto profil | Unggah atau ambil foto; dipotong persegi 320 px dan disimpan di perangkat saja (metadata foto terbuang) |
| Layar perayaan | Naik level, rank baru, achievement baru, streak 3/7/14/30/50/100/200/365 hari |

Palet (lihat `css/ui.css`): hutan malam `#0D1412`, cahaya kunang `#CDEB4F`, amber hadiah `#FFB648`. Huruf: Bricolage Grotesque dan Figtree. Kunci penyimpanan data (`eduos.*`) dan ID aplikasi Android (`id.eduos.app`) sengaja tidak diganti agar data lama tetap terbaca dan APK baru menimpa versi lama.

## Course terisi otomatis

Saat membuat course baru, centang **Isi otomatis** (aktif bila AI sudah disambungkan), pilih jenjang dan jumlah topik. Nala lalu:
1. menyusun learning path (topik berurutan + prasyarat), lalu
2. menulis **materi untuk setiap topik** (tujuan belajar, konsep inti, contoh + pembahasan, kesalahan umum, rangkuman) satu per satu di latar.

Materi tersimpan sebagai sumber "Materi AI" sehingga Buku Materi, kuis, Arena, dan AI Tutor langsung punya bahan tanpa mengunggah file. Kemajuan tampil di halaman Belajar/course dan bisa dihentikan. Topik baru, topik dari *Saran AI*, dan topik yang belum punya materi juga bisa diisi otomatis. Kamu tetap bisa menambah PDF/YouTube/website kapan saja.

## Navigasi

Bar bawah: **Beranda · Belajar · AI Tutor · Arena · Video**. Profil (dengan tab **Progres**) dibuka lewat avatar di pojok kanan atas atau di beranda.

## Kuis ala game

Mode **Latihan**: tombol *Periksa* per soal dengan umpan balik langsung (lembar hijau/merah yang meluncur, Nala bereaksi, efek suara, getar, partikel), combo jawaban benar beruntun, bilah progres bercahaya, dan ringkasan hasil (jumlah benar, combo terbaik, waktu). Mode **Evaluasi mandiri** tetap tidak membocorkan jawaban sebelum dikumpulkan. Efek suara dibuat dengan Web Audio (tanpa file).

## Arena (adu antar pemain)

- **Lawan bot**: 1–7 sahabat satwa (Pemula/Jago/Juara) dengan waktu jawab dan akurasi berbeda.
- **Main bareng**: 2–8 pemain di satu HP secara bergantian (oper HP), boleh dicampur bot.
- Atur materi (course, mata pelajaran, mata kuliah, atau topik bebas), jenjang (SD–kuliah), tingkat (sampai gaya OSN), bentuk soal (pilihan ganda, benar/salah, isian), jumlah soal, dan waktu per soal.
- Bar adu (balapan skor) langsung, cincin waktu, poin = benar 100 + bonus kecepatan + bonus beruntun, podium juara, dan **papan peringkat** (semua / minggu ini) di perangkat.
- Soal dibuat AI; tanpa AI tersedia paket soal contoh. **PvP online antar-HP belum tersedia** karena membutuhkan server.

## Video belajar

Feed vertikal ala media sosial: **Kunang Shorts** (micro-lesson 20–30 detik dengan adegan bergerak, narasi suara perangkat, dan tebak-tebakan di akhir, dibawakan Nala & sahabat satwa) dibuat AI dari course dan topik lemahmu, ditambah 8 video bawaan; plus video **YouTube** yang kamu tempel atau yang ada di materi course. Suka, simpan, bagikan, dan *Tanya Nala* langsung dari video. Ada pengingat istirahat setiap 20 video dan batas 40 video AI per hari.

### Unggah video & algoritma rekomendasi

- **Unggah video** lewat tombol + di halaman Video: pilih dari galeri atau rekam langsung (maks 3 menit, 200 MB), beri judul, mata pelajaran, tag, dan deskripsi. Thumbnail dibuat otomatis. Video tersimpan di HP (IndexedDB) dan tampil di tab **Videoku** serta ikut masuk feed **Untukmu**. Bisa dibagikan sebagai file lewat menu Bagikan HP, dan dihapus dari menu *Lainnya*. **Video belum bisa dilihat pengguna lain** karena itu membutuhkan server/penyimpanan cloud.
- **Algoritma rekomendasi** ([js/rekom.js](js/rekom.js), berjalan di perangkat): mencatat lama menonton dan rasio selesai, video yang dilewati cepat, tonton ulang, suka, simpan, bagikan, tanya Nala, hasil tebak-tebakan, dan *Tidak tertarik*. Dari sinyal itu dibentuk profil minat per tag yang meluruh harian. Skor tiap video = minat + relevansi belajar (course & topik yang perlu diperkuat) + kesegaran + jadwal ulang bila tebakan sempat salah − penalti baru ditonton + sedikit eksplorasi. Feed disusun bertahap: video berikutnya dipilih saat kamu menggulir, dengan penalti keberagaman agar topik/pembawa acara tidak menumpuk. Setiap video menampilkan alasan singkat ("Topik yang perlu kamu perkuat", "Karena kamu sering menonton #fisika", "Baru untukmu"), dan menu *Lainnya* menampilkan minatmu serta tombol atur ulang.

## Karakter tambahan

Avatar: 8 **pakaian adat Nusantara** (Jawa, Sunda, Bali, Minang, Batak, Dayak, Bugis, Papua) dan 8 **sahabat satwa Indonesia** (Komodo, Orangutan, Harimau Sumatra, Gajah, Cendrawasih, Tarsius, Jalak Bali, Badak). Sahabat satwa juga menjadi lawan di Arena dan pembawa acara video.

## Peta level & Buku Materi

**Learning path = peta level.** Tiap 4 topik membentuk satu wilayah bertema: Sawah Senja, Hutan Bambu, Danau Kabut, Gunung Api, Candi Bulan, Pantai Karang, Langit Purnama (berulang bila topik lebih banyak). Tiap level adalah batu bercahaya: ungu (baru), teal (sedang dipelajari), merah muda (perlu diperkuat), emas bermahkota (dikuasai), abu-abu bergembok (prasyarat belum dikuasai), dengan 1-3 bintang dari nilai mastery. Nala melayang di level yang sedang dikerjakan, jalur yang sudah dilalui menyala, dan di akhir tiap wilayah ada peti (+25 XP, +5 RP) yang terbuka bila semua topiknya dikuasai.

**Buku Materi otomatis** (mirip notebook belajar berbasis sumber). Saat topik pertama kali dibuka dan AI aktif, Nala membaca sumber topik (PDF, PPT, YouTube, website, catatan) dan menyusun: Ringkasan & poin kunci, Materi per bagian dengan sitasi ke nomor sumber, Contoh soal + pembahasan, Kartu hafalan (bisa dibalik), Tanya-Jawab, Istilah, dan Peta Konsep. Tombol putar membacakan materi dengan suara perangkat. Bila belum ada sumber, materi disusun dari pengetahuan umum dan ditandai. Bila sumber berubah, muncul tombol Perbarui; penyusunan otomatis hanya sekali per topik agar hemat kuota API.

## Ikon

Aplikasi tidak memakai emoji. Semua ikon adalah SVG dari `js/icons.js` dengan satu gaya (garis 1,9 px membulat, isian transparan dua-nada, warna per kategori) dan animasi mikro (lonceng bergoyang, api menyala, lencana mengambang). Avatar memakai inisial nama di atas gradien pilihan; course memakai ikon mata pelajaran + warna. Emoji pada data lama dan jawaban AI dibersihkan otomatis.

## Streak

- Hari belajar = mempelajari topik, mengerjakan kuis, bertanya ke AI Tutor, atau langkah pemulihan.
- Belajar hari ini → api menyala terang. Terakhir belajar 1–2 hari lalu → masih menyala, diingatkan.
- **2 hari penuh tidak belajar → streak redup** (api abu-abu). Belajar lagi menyalakan streak baru; rekor terpanjang tetap tersimpan.
- Mode istirahat/sakit membekukan streak (ikon kepingan salju) sehingga tidak redup.

## Mengaktifkan AI (API Key)

1. Buka **Profil → Pengaturan AI** (atau ketuk label `AI: off` di pojok kanan atas).
2. Pilih penyedia: Anthropic (Claude), OpenAI, Google Gemini, atau OpenRouter / endpoint kompatibel OpenAI.
3. Tempel API Key, isi/pilih model (Anthropic default: `claude-opus-5-5`; untuk penyedia lain ketik nama modelnya).
4. Tekan **Uji koneksi**, lalu **Simpan**. Centang "Ingat key di perangkat ini" bila tidak ingin memasukkan ulang.

Key dikirim langsung dari browser ke penyedia yang dipilih dan disimpan di penyimpanan browser perangkat. Biaya pemakaian mengikuti akun penyedia. Penyimpanan key versi produksi masih TBD.

## Materi yang bisa diimpor

| Sumber | Cara dibaca |
|---|---|
| PDF | Teks diambil di perangkat (pdf.js). PDF hasil scan → 8 halaman pertama dibaca AI (vision). |
| PowerPoint (.pptx) | Teks tiap slide + catatan pembicara. |
| Word (.docx), Excel (.xlsx) | Teks paragraf / isi sel. |
| Foto catatan, gambar | Dibaca AI (vision): teks + penjelasan diagram. |
| Teks (.txt, .md, .csv, .json, .html, .srt, .vtt) | Langsung. |
| YouTube | Judul & channel otomatis. Isi: tempel transkrip, atau AI Gemini menonton videonya; Claude hanya membaca deskripsi. |
| Website | Dibaca langsung bila situs mengizinkan; bila diblokir (CORS), AI Claude membacanya lewat web fetch. |

File .ppt/.doc/.xls lama perlu disimpan ulang sebagai .pptx/.docx/.xlsx atau PDF. Pustaka pembaca PDF/ZIP dimuat dari CDN saat pertama kali dipakai (butuh internet). Tiap materi disimpan maksimal 150.000 karakter; ke AI dikirim maksimal 30.000 karakter per materi (bagian yang dipotong ditandai).

## Nala punya hak akses aplikasi

Di AI Tutor, Nala bisa memakai *tools*: membuat jadwal kalender, memasang alarm belajar, membuat pengingat, mengirim notifikasi, membuat course/topik, mengubah jadwal & target, menyalakan mode istirahat, dan membuka layar. Atur di **Profil → Hak akses AI** per kategori: *Langsung*, *Tanya dulu*, atau *Dilarang*. Menghapus selalu minta konfirmasi, dan setiap tindakan Nala tercatat dan bisa dibatalkan.

## Notifikasi, kalender & alarm

- Pusat notifikasi (ikon lonceng) + banner yang meluncur dari atas.
- Notifikasi otomatis: alarm, jadwal, pengingat, streak dalam bahaya (malam), jadwal course (sore), achievement, dan 1 pesan harian dari Nala (bisa dimatikan; memakai sedikit kuota API).
- Kalender bulanan (geser kiri/kanan untuk ganti bulan), agenda harian, alarm berulang dengan bunyi & getar, tunda 10 menit.
- **Batasan web app:** alarm & notifikasi berbunyi saat aplikasi terbuka atau di latar. Saat aplikasi ditutup, browser tidak bisa menjadwalkan alarm tepat waktu. Karena itu ada tombol **Ekspor ke kalender HP (.ics)** dan **G+** (Google Calendar) — kalender HP punya alarm sendiri. Aplikasi yang terpasang di Chrome Android juga mencoba cek pengingat di latar (Periodic Background Sync, jadwalnya ditentukan browser).

## AI Tutor (chat ala ChatGPT)

- **Streaming**: jawaban muncul kata demi kata (Anthropic, OpenAI-compatible, dan Gemini), dengan tombol **Stop**.
- **Tampilan**: Markdown (judul, daftar bertingkat, tabel, kutipan, tautan, gambar), blok kode ber-highlight dengan nomor baris, salin, lipat/buka, *Jelaskan*, dan **Jalankan** untuk JavaScript/HTML (sandbox terisolasi: tanpa akses data Kunang maupun internet). Rumus LaTeX dirender dengan KaTeX (dimuat dari CDN saat pertama dibutuhkan).
- **Komponen interaktif yang dibuat AI**: tombol aksi lanjutan, kuis di dalam chat (pilihan ganda, benar/salah, isian, jawaban singkat yang dinilai AI, menjodohkan) dengan umpan balik & skor, kartu belajar (bisa dijadikan topik course), langkah penyelesaian yang dibuka bertahap, grafik (batang/garis/pie), dan diagram alur. Kuis di chat adalah latihan dan **tidak** mengubah mastery.
- **Pesan**: salin, buat ulang (versi lama tetap bisa dilihat 1/2), edit & kirim ulang, waktu kirim, auto-scroll yang berhenti saat kamu menggulir ke atas (tombol panah ke bawah).
- **Composer**: multiline, Enter kirim / Shift+Enter baris baru, lampiran gambar/kamera/dokumen (PDF, PPTX, DOCX, XLSX, teks), seret-lepas & tempel gambar, mode bantuan (Hint 1–4, Review) dan fokus topik lewat tombol +.
- **Percakapan**: tiap course punya banyak percakapan — baru, ganti nama, sematkan, hapus, bersihkan, cari di semua percakapan. Drawer di HP, sidebar permanen di desktop (≥ 960 px).
- **Keandalan**: pesan disimpan bertahap selama streaming; bila koneksi putus atau aplikasi ditutup di tengah jawaban, teks parsial disimpan dan ada tombol *Coba lagi*. Kirim ganda dicegah. Lampiran disimpan di IndexedDB; gambar diolah ulang via canvas (SVG ditolak).

## Fitur AI

- AI Tutor per course (riwayat terpisah) dengan mode Tanya bebas, Hint 1–4, dan Review prasyarat.
- Pembuatan soal (pilihan tunggal, pilihan ganda kompleks, isian, jawaban singkat berubrik, urutkan, menjodohkan).
- Penilaian jawaban terbuka + diagnosis jenis kesalahan (konsep/perhitungan/prosedur/prasyarat).
- Saran topik, penjelasan topik, Catch-Up Plan, dan AI Insights.

## Aturan mesin belajar (nilai prototipe, final = TBD)

- Mastery hanya berubah dari **evaluasi mandiri**: rata-rata bergerak (bobot 0,6 untuk skor terbaru).
- Dikuasai = mastery ≥ 85% dengan minimal 2 evaluasi mandiri; < 60% = perlu diperkuat.
- Mode **Latihan** boleh memakai hint AI dan tidak mengubah mastery.
- XP/level/rank terpisah dari mastery. Mode istirahat menjeda quest tanpa penalti.

Ubah ambang di `js/engine.js` (`MASTERY`).

## Struktur

```
index.html        halaman unduh (GitHub Pages)
app.html          aplikasi Kunang
site/             gambar untuk halaman unduh
manifest.webmanifest, sw.js, icons/   PWA (instal di Android, offline)
css/style.css     tata letak komponen
css/ui.css        sistem desain (warna, huruf, tombol, kartu)
js/map3d.js       peta pulau 3D, koleksi 3D, Pulau Rumah (three.js di js/vendor/)
js/koleksi.js     penjaga wilayah & koleksi peti
js/malam.js       Kartu Malam (ulasan berjarak)
js/fokus.js       Toples Fokus (timer belajar)
js/bagikan.js     gambar pencapaian untuk dibagikan
js/icons.js       set ikon SVG (satu gaya garis + aksen dua-nada), avatar inisial, ikon course
js/art.js         ilustrasi SVG beranimasi (maskot Nala 7 pose, logo, lencana, langit)
js/fx.js          efek gerak: transisi geser, reveal, swipe tab, ripple, tilt, partikel
js/materials.js   importir materi (PDF, PPTX, DOCX, XLSX, gambar, YouTube, website)
js/notify.js      notifikasi, kalender, alarm, pengingat, ekspor .ics
js/tools.js       hak akses AI (tools + izin + riwayat tindakan)
js/convos.js      percakapan per course + lampiran (IndexedDB)
js/chatkit.js     renderer chat: markdown, kode, LaTeX, komponen interaktif, sandbox kode
js/store.js       data lokal (localStorage) + penyimpanan konfigurasi AI
js/ai.js          gateway multi-penyedia (API key pengguna)
js/engine.js      mastery, learning gap, keputusan adaptif, quest, rank, achievement
js/native.js      jembatan APK Android (notifikasi terjadwal, tombol kembali, bagikan file)
js/app.js         tampilan & interaksi
package.json, capacitor.config.json, scripts/   pembungkus APK (Capacitor)
desktop/          pembungkus Windows (Electron)
docs/PRD-EduOS.md PRD v1.4
```
