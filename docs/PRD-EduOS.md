# EduOS — Product Requirements Document Collection

- **Versi:** 1.4
- **Jenis Produk:** Personal Adaptive AI Learning Application
- **Platform Utama:** Mobile Application
- **Status:** Product Requirements Baseline
- **Model Pembelajaran:** Hybrid Learning + Adaptive Learning

> Perubahan v1.1: bagian *Out of Scope* dihapus; ditambahkan kebutuhan integrasi AI berbasis API Key (Dokumen 01 FR-04, Dokumen 12, dan Dokumen 13).
> Perubahan v1.2: impor materi multi-format (Dokumen 02 FR-03/FR-04), gerak & karakter (Dokumen 11 FR-08/FR-09), serta Dokumen 14 — hak akses AI, notifikasi, kalender, dan alarm.
> Perubahan v1.4: antarmuka tanpa emoji (set ikon SVG seragam, avatar inisial) dan distribusi APK Android via Capacitor dengan alarm/pengingat sebagai notifikasi sistem terjadwal.
>
> Perubahan v1.3: AI Tutor menjadi antarmuka chat interaktif (Dokumen 03 FR-08 s.d. FR-11).

---

## DOKUMEN 00 — MASTER PRODUCT REQUIREMENTS

### 1. Product Overview
EduOS adalah aplikasi pembelajaran pribadi berbasis AI yang membantu pengguna mengelola, menjalankan, mengevaluasi, dan meningkatkan proses belajar secara mandiri.

EduOS menggabungkan Learning Management, AI Tutor, Adaptive Learning, Interactive Assessment, Mastery Tracking, Gamification, dan Learning Analytics dalam satu ekosistem.

Aplikasi ini dirancang untuk individu, bukan institusi pendidikan.

### 2. Problem Statement
Proses belajar mandiri sering menghadapi beberapa permasalahan:
- Tidak memiliki pendamping belajar yang memahami kemampuan pengguna.
- Kesulitan menentukan materi yang perlu dipelajari berikutnya.
- Tidak mengetahui bagian materi yang belum dikuasai.
- Metode pembelajaran sering tidak menyesuaikan kemampuan individu.
- Tidak memiliki evaluasi perkembangan yang terstruktur.
- Motivasi belajar sulit dipertahankan dalam jangka panjang.

### 3. Product Objectives
1. Menyediakan lingkungan belajar pribadi.
2. Menghadirkan AI Tutor yang memahami konteks setiap course.
3. Menyesuaikan pembelajaran berdasarkan kemampuan pengguna.
4. Mengukur penguasaan materi berdasarkan hasil evaluasi.
5. Menyediakan pengalaman belajar interaktif.
6. Meningkatkan motivasi melalui gamifikasi.
7. Menyajikan perkembangan belajar secara terukur.

### 4. Target User
Pengguna individu yang ingin mempelajari berbagai bidang secara mandiri.

Tidak terdapat peran guru, administrator sekolah, maupun pengelolaan kelas sebagai kebutuhan inti.

### 5. Core Learning Cycle
Observe → Diagnose → Decide → Act → Evaluate → Adapt.

Alur pembelajaran:
Material → Learning → Assessment → Diagnosis → Learning Gap → AI Intervention → Reassessment → Mastery.

### 6. Product Scope
EduOS mencakup:
- Personal Learning Management.
- AI Tutor dan AI Agent.
- AI Provider Integration berbasis API Key.
- Interactive Assessment.
- Adaptive Learning Engine.
- Mastery Tracking.
- Gamification.
- Learning Recovery.
- Learning Analytics.
- Personal Achievement.
- Mobile UI/UX.
- Technical Architecture.

### 7. Product Principles
- Pengguna memegang kendali atas tujuan belajarnya.
- AI beradaptasi berdasarkan bukti perkembangan.
- Mastery tidak ditentukan hanya dari jumlah aktivitas.
- AI Tutor membantu proses berpikir, bukan sekadar memberikan jawaban.
- Gamifikasi mendukung pembelajaran, bukan menggantikannya.
- Data perkembangan harus dapat ditelusuri.
- Keputusan teknis yang belum ditetapkan diberi status TBD.

---

## DOKUMEN 01 — USER PROFILE & PERSONALIZATION

### 1. Overview
Modul untuk mengelola identitas pengguna, preferensi, dan pengaturan pengalaman belajar pribadi.

### 2. Objectives
- Menyediakan profil pembelajaran personal.
- Menyesuaikan pengalaman aplikasi.
- Menyimpan preferensi pembelajaran.
- Menjadi dasar personalisasi AI.

### 3. Functional Requirements
**FR-01: Personal Profile** — Pengguna dapat mengelola nama tampilan, foto profil, informasi dasar akun, dan preferensi aplikasi.

**FR-02: Learning Preferences** — Sistem menyediakan pengaturan preferensi: bidang yang ingin dipelajari, target pembelajaran, waktu belajar, preferensi penyajian materi, dan preferensi interaksi dengan AI.

**FR-03: Personalization** — Sistem menggunakan riwayat pembelajaran dan preferensi untuk menyesuaikan pengalaman pengguna.

**FR-04: Model Configuration (API Key)** — Pengguna dapat mengatur penyedia AI, model AI, dan API Key miliknya:
- Memilih penyedia AI yang didukung sistem.
- Memasukkan API Key pribadi.
- Memilih model AI dari penyedia tersebut.
- Menguji koneksi sebelum digunakan.
- Memilih apakah API Key diingat di perangkat atau hanya untuk sesi aktif.
- Menghapus API Key kapan saja.

Tanpa API Key yang valid, fitur AI tidak aktif; fitur non-AI (course, materi, progres, portofolio) tetap dapat digunakan.

### 4. Business Logic
- Preferensi dapat diperbarui kapan saja.
- Perubahan preferensi memengaruhi pengalaman pembelajaran berikutnya.
- API Key harus disimpan dan ditangani secara aman, tidak pernah ditampilkan utuh setelah disimpan, dan hanya dikirim ke penyedia AI yang dipilih pengguna.
- Data pribadi tidak boleh ditampilkan kepada pengguna lain tanpa izin.

### 5. Acceptance Criteria
- Pengguna dapat mengelola profil.
- Pengguna dapat mengubah preferensi.
- Pengaturan AI (penyedia, model, API Key) dapat dikonfigurasi dan diuji.
- Preferensi tersimpan dan dapat digunakan oleh modul terkait.

---

## DOKUMEN 02 — PERSONAL LEARNING MANAGEMENT

### 1. Overview
Modul untuk mengelola seluruh aktivitas pembelajaran pribadi pengguna. Course merupakan unit utama pembelajaran dan setiap course memiliki struktur serta konteks pembelajaran tersendiri.

### 2. Objectives
- Mengelola course pribadi.
- Mengatur materi dan topik.
- Menghubungkan materi dengan AI Tutor.
- Menyimpan riwayat pembelajaran.

### 3. Functional Requirements
**FR-01: Course Management** — Pengguna dapat membuat, mengubah, menghapus, dan mengakses course.

**FR-02: Topic Management** — Setiap course memiliki kumpulan topik yang dapat dikelola pengguna.

**FR-03: Material Management** — Pengguna dapat mengunggah materi, mengelola materi berdasarkan course, membuka materi, dan menghubungkan sumber eksternal. Format yang didukung: PDF (termasuk hasil scan via AI), PowerPoint (.pptx), Word (.docx), Excel (.xlsx), gambar/foto catatan (via AI), teks (.txt, .md, .csv, .html, .srt/.vtt), tautan YouTube, dan tautan website. Format Office lama (.ppt/.doc/.xls) perlu dikonversi. Sistem dapat membuat ringkasan AI untuk tiap materi.

**FR-04: YouTube & Web Integration** — Pengguna dapat menambahkan tautan YouTube atau website ke course/topik. Judul video diambil otomatis; isi video dari transkrip pengguna atau pemahaman video oleh AI bila penyedia mendukung; isi website dibaca langsung atau oleh AI bila situs memblokir akses langsung.

**FR-05: Learning Schedule** — Pengguna dapat mengatur jadwal dan target belajar pribadi.

**FR-06: Learning History** — Sistem menyimpan aktivitas pembelajaran, materi yang dipelajari, dan perkembangan setiap course.

### 4. Business Logic
- Setiap materi harus memiliki keterkaitan dengan course atau topik.
- Setiap course memiliki konteks pembelajaran tersendiri.
- Riwayat percakapan AI dipisahkan berdasarkan course.
- Penghapusan course harus mempertimbangkan data terkait.

### 5. Acceptance Criteria
- Pengguna dapat membuat dan mengelola course.
- Materi dapat dikelompokkan berdasarkan topik.
- Tautan YouTube dapat disimpan.
- Riwayat pembelajaran dapat ditampilkan.

---

## DOKUMEN 03 — AI TUTOR & LEARNING AGENT

### 1. Overview
AI Tutor merupakan pendamping pembelajaran pribadi yang membantu pengguna memahami materi, menjawab pertanyaan, memberikan latihan, serta mengidentifikasi kesulitan belajar. Setiap course mempunyai konteks AI Tutor dan riwayat percakapan tersendiri. AI Tutor berjalan menggunakan model dan API Key yang dikonfigurasi pengguna (Dokumen 01 FR-04, Dokumen 13).

### 2. Objectives
- Membantu pemahaman materi.
- Menjelaskan konsep secara adaptif.
- Mendeteksi kesulitan pengguna.
- Memberikan intervensi pembelajaran.
- Menghubungkan materi dengan evaluasi.

### 3. Functional Requirements
**FR-01: Course-Based AI Tutor** — Setiap course mempunyai ruang percakapan AI sendiri. AI harus menggunakan konteks materi yang relevan dengan course tersebut.

**FR-02: Material-Based Explanation** — AI dapat menjelaskan materi berdasarkan dokumen dan sumber yang tersedia dalam course.

**FR-03: Adaptive Explanation** — AI menyesuaikan penjelasan berdasarkan kemampuan pengguna, riwayat pembelajaran, hasil evaluasi, kesalahan yang sering terjadi, dan tingkat kesulitan materi.

**FR-04: Learning Guidance** — AI memberikan bantuan bertingkat:
1. Hint Level 1 — memberikan petunjuk.
2. Hint Level 2 — mengingatkan konsep.
3. Hint Level 3 — memberikan langkah penyelesaian.
4. Hint Level 4 — memberikan contoh penyelesaian.
5. Review Mode — mengulang prasyarat yang belum dipahami.

**FR-05: Learning Diagnosis** — AI mengidentifikasi kemungkinan kesalahan konsep, kesalahan perhitungan, kesalahan prosedur, dan kurangnya pemahaman prasyarat.

**FR-06: Learning Intervention** — AI dapat merekomendasikan penjelasan ulang, latihan tambahan, review materi, remedial, atau Catch-Up Plan.

**FR-07: Conversation History** — Percakapan tersimpan berdasarkan course dan dapat diakses kembali.

**FR-08: Conversational Interface** — Chat dengan jawaban streaming dan tombol berhenti; Markdown, tabel, kode ber-highlight, dan rumus LaTeX; salin, buat ulang (dengan riwayat versi), edit & kirim ulang, stempel waktu, serta auto-scroll yang bisa dikendalikan pengguna.

**FR-09: Interactive Responses** — AI dapat menyisipkan komponen fungsional: tombol aksi lanjutan, kuis di dalam chat (pilihan ganda, benar/salah, isian, jawaban singkat, menjodohkan) dengan umpan balik dan skor, kartu belajar, langkah penyelesaian bertahap, grafik, dan diagram alur. Kode JavaScript/HTML hanya dijalankan di sandbox terisolasi. Kuis di chat bersifat latihan dan tidak mengubah mastery.

**FR-10: Conversation Management** — Banyak percakapan per course: baru, ganti nama, sematkan, hapus, bersihkan, lanjutkan, dan cari di semua percakapan; drawer di ponsel dan sidebar di desktop.

**FR-11: Chat Composer** — Input multiline (Enter kirim, Shift+Enter baris baru), lampiran gambar dan dokumen (termasuk seret-lepas), status memuat, pencegahan kirim ganda, serta penanganan koneksi terputus dan jawaban yang terhenti.

### 4. AI Behavior
AI harus:
- Mengutamakan pemahaman dibanding pemberian jawaban langsung.
- Menjelaskan alasan di balik rekomendasinya.
- Mengakui ketidakpastian.
- Tidak mengarang isi materi.
- Membedakan informasi sumber, kesimpulan, dan asumsi.
- Menyesuaikan metode penjelasan berdasarkan kebutuhan pengguna.

### 5. Acceptance Criteria
- AI dapat memahami konteks course.
- Riwayat percakapan setiap course terpisah.
- AI dapat memberikan bantuan bertingkat.
- AI dapat memberikan rekomendasi berdasarkan hasil belajar.

---

## DOKUMEN 04 — INTERACTIVE QUIZ & ASSESSMENT

### 1. Overview
Modul evaluasi interaktif untuk mengukur pemahaman dan kemampuan pengguna terhadap materi yang telah dipelajari. Assessment Engine harus terpisah secara logis dari AI Tutor agar bantuan selama belajar tidak mencemari hasil evaluasi mandiri.

### 2. Objectives
- Mengukur pemahaman.
- Mengidentifikasi kesalahan.
- Menyesuaikan tingkat kesulitan.
- Memberikan umpan balik yang bermakna.

### 3. Functional Requirements
**FR-01: Question Generation** — Sistem dapat menghasilkan pertanyaan berdasarkan materi, topik, dan kompetensi yang sedang dipelajari.

**FR-02: Question Types** — Single Choice, Multiple Selection, Fill in the Blank, Drag and Drop, Matching, Ordering and Sequencing, Short Answer, Step-by-Step Problem Solving, Diagram and Labeling, Coding and Simulation, Voice Response. Tidak semua format wajib digunakan untuk setiap mata pelajaran; pemilihan format harus sesuai kompetensi yang diukur.

**FR-03: Adaptive Difficulty** — Tingkat kesulitan dapat disesuaikan berdasarkan performa pengguna.

**FR-04: Assessment Feedback** — Hasil evaluasi, penjelasan jawaban, alasan benar/salah, identifikasi kesalahan, dan rekomendasi pembelajaran berikutnya.

**FR-05: Independent Assessment** — Evaluasi yang mengukur kemampuan mandiri pengguna. Bantuan AI selama sesi belajar dipisahkan dari hasil evaluasi independen.

**FR-06: Scoring and Rubric** — Jawaban objektif dinilai berdasarkan kunci jawaban; jawaban terbuka dinilai menggunakan rubrik dan toleransi jawaban yang ditentukan.

### 4. Business Logic
- Soal harus relevan dengan kompetensi.
- Jumlah soal bukan satu-satunya penentu mastery.
- Evaluasi harus mempertimbangkan kualitas jawaban.
- Sistem harus membedakan kesalahan konsep dan kesalahan teknis.
- Jawaban lengkap tidak boleh langsung ditampilkan sebelum pengguna mendapatkan kesempatan mencoba.

### 5. Acceptance Criteria
- Sistem dapat menyediakan berbagai jenis soal.
- Jawaban dapat dievaluasi.
- Umpan balik tersedia.
- Hasil evaluasi dapat digunakan oleh Adaptive Learning Engine.

---

## DOKUMEN 05 — ADAPTIVE LEARNING ENGINE

### 1. Overview
Modul inti yang mengatur penyesuaian pembelajaran berdasarkan kemampuan, kebutuhan, dan perkembangan pengguna.

### 2. Objectives
- Mengidentifikasi learning gap.
- Menganalisis kemampuan pengguna.
- Menentukan materi berikutnya.
- Menyesuaikan tingkat kesulitan.
- Mengoptimalkan jalur pembelajaran.

### 3. Functional Requirements
**FR-01: Learning Observation** — Hasil assessment, riwayat belajar, materi yang telah dipelajari, tingkat mastery, kesalahan berulang, aktivitas pembelajaran.

**FR-02: Learning Diagnosis** — Kompetensi yang telah/belum dikuasai, prasyarat yang belum terpenuhi, pola kesalahan pengguna.

**FR-03: Learning Gap Detection** — Perbedaan antara kemampuan aktual dan kompetensi yang ditargetkan.

**FR-04: Adaptive Decision** — AI menentukan rekomendasi pembelajaran berdasarkan hasil diagnosis.

**FR-05: Adaptive Intervention** — Mengulang materi, mengubah tingkat kesulitan, latihan tambahan, mengarahkan ke prasyarat, remedial, atau melanjutkan ke topik berikutnya.

**FR-06: Reassessment** — Setelah intervensi, pengguna dapat dievaluasi kembali.

### 4. Business Logic
- AI memiliki kewenangan untuk mengadaptasi jalur pembelajaran pribadi.
- Pengguna tetap dapat mengatur tujuan belajarnya.
- Adaptasi harus berdasarkan bukti, bukan tebakan.
- Sistem tidak boleh memberikan remedial tanpa alasan yang relevan.
- Jika tidak ada learning gap, sistem tidak perlu memaksakan quest atau latihan tambahan.

### 5. Acceptance Criteria
- Sistem dapat mengidentifikasi learning gap.
- Rekomendasi sesuai dengan hasil diagnosis.
- Jalur belajar dapat berubah secara adaptif.
- Hasil evaluasi ulang memperbarui kondisi pembelajaran.

---

## DOKUMEN 06 — MASTERY & PROGRESS TRACKING

### 1. Overview
Modul untuk mengukur penguasaan kompetensi dan perkembangan pengguna secara berkelanjutan.

### 2. Objectives
- Menampilkan mastery setiap topik.
- Menyimpan perkembangan.
- Mengukur pencapaian kompetensi.
- Menjadi sumber data bagi AI dan dashboard.

### 3. Functional Requirements
**FR-01: Topic Mastery** — Setiap topik memiliki indikator penguasaan.

**FR-02: Mastery Percentage** — Persentase penguasaan berdasarkan bukti evaluasi dan kriteria mastery.

**FR-03: Progress History** — Perubahan penguasaan dari waktu ke waktu tersimpan.

**FR-04: Competency Tracking** — Kompetensi yang belum dipelajari, sedang dipelajari, perlu diperkuat, dan telah dikuasai.

**FR-05: Mastery Target** — Pengguna dapat melihat target penguasaan sebelum melanjutkan ke evaluasi akhir.

### 4. Business Logic
- XP tidak sama dengan mastery.
- Jumlah aktivitas tidak otomatis meningkatkan mastery.
- Mastery harus didasarkan pada bukti kompetensi.
- Perubahan mastery harus dapat ditelusuri.
- Perhitungan dan ambang batas mastery perlu didefinisikan lebih lanjut (TBD).

### 5. Acceptance Criteria
- Setiap topik dapat memiliki status mastery.
- Perkembangan dapat dilihat.
- Hasil assessment memengaruhi mastery sesuai aturan.
- Riwayat perubahan tersimpan.

---

## DOKUMEN 07 — GAMIFICATION SYSTEM

### 1. Overview
Modul gamifikasi yang memberikan pengalaman belajar berbasis progres, tantangan, dan penghargaan, tanpa mengganggu tujuan akademik.

### 2. Objectives
- Meningkatkan motivasi.
- Memberikan penghargaan atas perkembangan.
- Membuat proses belajar lebih menarik.
- Menyediakan target jangka pendek dan panjang.

### 3. Functional Requirements
**FR-01: XP System** — XP berdasarkan aktivitas pembelajaran yang bernilai.

**FR-02: Level System** — Level perkembangan pengguna.

**FR-03: Rank System** — Rookie → Explorer → Challenger → Specialist → Master → Grand Scholar.

**FR-04: Rank Points** — RP digunakan untuk perkembangan rank dan tantangan promosi.

**FR-05: Quest System** — Daily Quest, Night Quest, Remedial Quest, Learning Challenge. Quest dibuat berdasarkan kebutuhan pembelajaran, bukan semata-mata untuk memaksa pengguna aktif setiap hari.

**FR-06: Squad and Study Party** — Konsep belajar bersama dan misi tim. Detail mekanisme interaksi sosial: TBD.

**FR-07: Achievement and Season** — Pencapaian, musim, dan tantangan promosi.

**FR-08: Rank Protection** — Perlindungan rank ketika pengguna tidak dapat belajar karena alasan yang sah, seperti sakit.

### 4. Business Logic
- XP tidak menggantikan nilai akademik.
- Rank tidak menentukan mastery.
- Penghargaan berdasarkan perkembangan bermakna.
- Tidak ada hukuman untuk pengguna yang sakit atau tidak dapat belajar.
- Tidak ada loot box.
- Tidak ada mekanisme manipulatif untuk mendorong penggunaan berlebihan.
- Quest tidak boleh mengalahkan kebutuhan istirahat.

### 5. Acceptance Criteria
- XP dan level dapat diperbarui.
- Rank dapat berkembang.
- Quest sesuai dengan kondisi belajar.
- Achievement dapat disimpan.
- Gamifikasi tidak mengubah mastery secara otomatis.

---

## DOKUMEN 08 — LEARNING RECOVERY SYSTEM

### 1. Overview
Modul untuk membantu pengguna mengejar materi yang tertinggal, mengulang materi, dan memperbaiki kompetensi yang belum dikuasai.

### 2. Objectives
- Mengatasi learning gap.
- Membantu pengguna mengejar ketertinggalan.
- Menyusun rencana belajar pemulihan.
- Menyesuaikan beban belajar.

### 3. Functional Requirements
**FR-01: Learning Recovery Detection** — Berdasarkan materi yang belum selesai, target tertunda, learning gap, hasil assessment, dan riwayat pembelajaran.

**FR-02: Catch-Up Plan** — AI menyusun rencana belajar untuk mengejar materi yang tertinggal.

**FR-03: Remedial** — Pengguna dapat menjalankan remedial pada materi yang belum dikuasai.

**FR-04: Priority Management** — AI menentukan prioritas berdasarkan tingkat kepentingan materi dan hubungan prasyarat.

**FR-05: Recovery Evaluation** — Sistem mengevaluasi hasil setelah aktivitas pemulihan.

### 4. Business Logic
- Rencana pemulihan harus realistis.
- Tidak semua materi tertunda harus dikerjakan sekaligus.
- Materi prasyarat mendapat perhatian sesuai kebutuhan.
- Pengguna dapat menyesuaikan jadwal pemulihan.
- Sistem tidak boleh memberikan hukuman akibat ketertinggalan.

### 5. Acceptance Criteria
- Sistem dapat mengidentifikasi kebutuhan pemulihan.
- AI dapat menyusun Catch-Up Plan.
- Pengguna dapat mengikuti remedial.
- Hasil pemulihan tercatat.

---

## DOKUMEN 09 — LEARNING ANALYTICS

### 1. Overview
Modul analitik yang menyajikan perkembangan pembelajaran pribadi melalui statistik, grafik, dan diagnosis.

### 2. Objectives
- Menampilkan perkembangan belajar.
- Menjelaskan kondisi pembelajaran.
- Mengidentifikasi pola kesulitan.
- Memberikan dasar evaluasi diri.

### 3. Functional Requirements
**FR-01: Personal Dashboard** — Course aktif, progres pembelajaran, mastery, aktivitas belajar, quest, achievement.

**FR-02: Learning Statistics** — Harian, mingguan, bulanan, per course, per topik.

**FR-03: Learning Gap Report** — Kompetensi yang belum dikuasai dan kemungkinan penyebabnya.

**FR-04: Progress Visualization** — Grafik dan visualisasi perkembangan.

**FR-05: AI Insights** — Analisis perkembangan dan rekomendasi berdasarkan data yang tersedia.

### 4. Business Logic
- Statistik harus bersumber dari data aktual.
- Tidak boleh menampilkan angka fiktif.
- AI harus membedakan fakta dan interpretasi.
- Setiap rekomendasi harus memiliki dasar yang dapat dijelaskan.

### 5. Acceptance Criteria
- Dashboard menampilkan data aktual.
- Grafik dapat ditampilkan berdasarkan periode.
- Learning gap dapat dilihat.
- Rekomendasi memiliki alasan yang jelas.

---

## DOKUMEN 10 — PERSONAL ACHIEVEMENT & PORTFOLIO

### 1. Overview
Modul untuk menyimpan dan menampilkan pencapaian pribadi pengguna dalam proses pembelajaran.

### 2. Objectives
- Mendokumentasikan pencapaian.
- Menyimpan hasil proyek.
- Mengakui perkembangan akademik maupun non-akademik.
- Menyediakan portofolio pembelajaran.

### 3. Functional Requirements
**FR-01: Achievement Collection** — Sistem menyimpan pencapaian yang diperoleh pengguna.

**FR-02: Academic Achievement** — Pencapaian pembelajaran dan penguasaan kompetensi.

**FR-03: Non-Academic Achievement** — Kompetisi, olimpiade, kegiatan ekstrakurikuler, proyek pribadi, karya pengguna.

**FR-04: Portfolio** — Kumpulan pencapaian dalam satu tempat.

### 4. Business Logic
- Pencapaian non-akademik tidak otomatis meningkatkan mastery.
- Bukti pencapaian dapat disimpan.
- Pengguna dapat mengelola informasi portofolio.
- Mekanisme verifikasi pencapaian: TBD.

### 5. Acceptance Criteria
- Pencapaian dapat ditambahkan.
- Kategori pencapaian dapat dibedakan.
- Portofolio dapat ditampilkan.
- Pencapaian tidak mencemari pengukuran mastery.

---

## DOKUMEN 11 — MOBILE UI/UX DESIGN SYSTEM

### 1. Overview
Sistem desain antarmuka EduOS untuk pengalaman belajar yang modern, interaktif, adaptif, dan nyaman.

### 2. Design Direction
Hybrid + Adaptive Theme. Hybrid menggabungkan antarmuka modern, elemen 3D, karakter, lingkungan visual, dan gamifikasi. Adaptive Theme mendukung Dark Mode dan Light Mode.

### 3. Design References
Duolingo (learning path, quest, XP), Khan Academy (struktur pembelajaran dan mastery), RPG progression (level, rank, tantangan, pencapaian). Referensi ini bukan untuk menyalin desain produk lain.

### 4. Functional Requirements
- **FR-01: Adaptive Theme** — Dark Mode, Light Mode, penyesuaian tema berdasarkan pengaturan pengguna.
- **FR-02: Learning Interface** — Course, Topic, Material, AI Tutor, Quiz, Progress.
- **FR-03: Gamification Interface** — XP, rank, quest, achievement, learning progression.
- **FR-04: 3D Visual Elements** — Karakter dan lingkungan pembelajaran.
- **FR-05: Responsive Interaction** — Nyaman pada perangkat mobile.
- **FR-06: Accessibility** — Teks, kontras, navigasi, dan interaksi tetap mudah digunakan.
- **FR-08: Motion & Character** — Antarmuka terasa hidup: transisi halaman bergeser, kartu muncul bertahap, geser kiri/kanan antar tab, carousel geser, indikator navigasi yang meluncur, bottom sheet yang bisa ditarik, maskot "Edu" beranimasi dengan beberapa pose sesuai kondisi pengguna. Semua gerak menghormati pengaturan *reduce motion*.
- **FR-09: Notification UI** — Ikon lonceng dengan jumlah belum dibaca, banner yang meluncur dari atas, pusat notifikasi dengan geser untuk menghapus.
- **FR-07: AI Settings Interface** — Layar pengaturan AI untuk memilih penyedia, model, memasukkan API Key, menguji koneksi, dan melihat status AI (aktif/tidak aktif).

### 5. Design Constraints
- Animasi tidak boleh mengganggu proses belajar.
- Elemen 3D harus mempertimbangkan performa perangkat Android kelas menengah.
- Hindari animasi berat yang berjalan terus-menerus.
- Informasi statistik harus tetap mudah dibaca.
- Maskot tidak boleh menutupi materi.

### 6. Acceptance Criteria
- Dark dan Light Mode tersedia.
- Komponen UI konsisten.
- Navigasi mudah dipahami.
- Tampilan tetap nyaman pada perangkat dengan sumber daya terbatas.

---

## DOKUMEN 12 — TECHNICAL ARCHITECTURE & INTEGRATION

### 1. Overview
Arsitektur teknis yang menjelaskan hubungan antarkomponen EduOS. Stack teknologi belum ditetapkan dan harus melalui evaluasi sebelum implementasi.

### 2. Architecture Components
1. **Mobile Frontend** — antarmuka, navigasi, input, visualisasi data, interaksi dengan AI Tutor.
2. **Backend API** — pemrosesan permintaan, autentikasi, pengelolaan data, integrasi modul, validasi operasi.
3. **Database** — User Profile, Course, Topic, Material Metadata, Conversation History, Assessment, Mastery, Progress, Gamification, Achievement. Database menjadi sumber kebenaran utama untuk data perkembangan pengguna.
4. **AI Agent Orchestrator** — AI Tutor, konteks course, Learning Diagnosis, Adaptive Decision, Assessment Support, Learning Intervention.
5. **AI Provider Gateway** — lapisan yang meneruskan permintaan ke penyedia AI pilihan pengguna menggunakan API Key pengguna, menyeragamkan format permintaan/respons antarpenyedia, dan menangani galat (key tidak valid, kuota habis, penolakan).
6. **Learning Engine** — Assessment Evaluation, Learning Gap, Mastery Calculation, Adaptive Learning, Learning Recovery.
7. **Analytics Engine** — statistik, grafik, dan laporan.

### 3. System Flow
1. Pengguna mengakses aplikasi.
2. Frontend meminta data ke Backend API.
3. Backend mengambil data dari Database.
4. AI Agent menerima konteks pembelajaran yang relevan.
5. AI Provider Gateway mengirim permintaan ke model AI menggunakan API Key pengguna.
6. AI menjalankan tugas pembelajaran.
7. Learning Engine memproses hasil evaluasi.
8. Database menyimpan hasil.
9. Dashboard menampilkan perkembangan.

### 4. Data Integrity
- Database menjadi sumber data utama.
- AI tidak boleh menjadi satu-satunya penyimpan status mastery.
- Perubahan mastery harus memiliki dasar evaluasi.
- Riwayat evaluasi harus dapat ditelusuri.
- Data antarmodul harus konsisten.

### 5. Security Requirements
- API Key pengguna harus ditangani secara aman: tidak dicatat di log, tidak dikirim ke pihak selain penyedia AI yang dipilih, dan dapat dihapus pengguna.
- Autentikasi dan otorisasi harus diterapkan.
- Data pengguna harus dilindungi.
- Komunikasi antarkomponen harus menggunakan mekanisme aman (HTTPS).
- Akses terhadap data harus mengikuti prinsip least privilege.

### 6. Integration Requirements
- AI Model Provider (melalui API Key pengguna).
- File and Material Processing.
- YouTube Link Integration.
- Database.
- Backend API.
- Mobile Application.

Protokol dan detail integrasi lainnya: TBD.

### 7. Technical Constraints
- Mempertimbangkan keterbatasan perangkat pengguna.
- Menghindari infrastruktur yang terlalu berat pada tahap awal.
- Mengutamakan arsitektur modular.
- Tidak mengunci implementasi pada satu penyedia AI.
- Teknologi dan framework dipilih berdasarkan kebutuhan serta kemampuan perangkat.

### 8. Acceptance Criteria
- Setiap komponen memiliki tanggung jawab jelas.
- Data pembelajaran tersimpan secara konsisten.
- AI dapat berinteraksi dengan modul terkait melalui API Key pengguna.
- Sistem dapat memproses evaluasi dan pembaruan mastery.
- Keamanan data dan API Key diperhatikan.

---

## DOKUMEN 13 — AI PROVIDER INTEGRATION (API KEY)

### 1. Overview
Seluruh fitur AI EduOS (AI Tutor, pembuatan soal, penilaian jawaban terbuka, diagnosis, rekomendasi adaptif, Catch-Up Plan, AI Insights) dijalankan oleh model AI dari penyedia yang dipilih pengguna, menggunakan API Key milik pengguna sendiri (*bring your own key*).

### 2. Objectives
- Mengaktifkan fitur AI tanpa mengunci pada satu penyedia.
- Memberi pengguna kendali penuh atas penyedia, model, dan biaya pemakaian AI.
- Menjaga keamanan API Key.

### 3. Functional Requirements
**FR-01: Provider Selection** — Penyedia yang didukung pada prototipe: Anthropic (Claude), OpenAI, Google Gemini, dan OpenRouter / endpoint kompatibel OpenAI. Daftar final: TBD.

**FR-02: API Key Input** — Pengguna memasukkan API Key; key ditampilkan tersamar setelah disimpan.

**FR-03: Model Selection** — Pengguna memilih atau mengetik nama model. Model default per penyedia: TBD (prototipe: Claude Opus 5.5 untuk Anthropic).

**FR-04: Connection Test** — Sistem mengirim permintaan uji singkat dan menampilkan hasilnya (berhasil, key tidak valid, kuota/limit, galat jaringan).

**FR-05: Key Persistence Option** — Pengguna memilih "hanya sesi ini" atau "ingat di perangkat ini".

**FR-06: AI Availability State** — Aplikasi menampilkan status AI aktif/tidak aktif. Saat tidak aktif, tombol fitur AI mengarahkan pengguna ke pengaturan AI.

**FR-07: Error Handling** — Galat dari penyedia ditampilkan dengan bahasa yang mudah dipahami, tanpa menampilkan API Key.

### 4. Business Logic
- API Key hanya dikirim langsung ke penyedia yang dipilih pengguna.
- Biaya pemakaian API ditanggung pengguna melalui akun penyedianya.
- Data materi yang dikirim ke AI terbatas pada konteks course yang relevan.
- Hasil AI yang memengaruhi mastery wajib disimpan bersama bukti evaluasinya di Database.
- Penyimpanan API Key di produksi (misalnya secure storage perangkat atau backend terenkripsi): TBD.

### 5. Acceptance Criteria
- Pengguna dapat memilih penyedia, model, dan memasukkan API Key.
- Uji koneksi menampilkan hasil yang jelas.
- Fitur AI aktif setelah API Key valid tersimpan.
- API Key dapat dihapus dan fitur AI menjadi tidak aktif.
- Penggantian penyedia tidak menghapus data belajar.

---

## DOKUMEN 14 — AI AGENT PERMISSIONS, NOTIFICATIONS & CALENDAR

### 1. Overview
AI Tutor (Edu) memiliki hak akses terbatas atas aplikasi untuk membantu pengguna mengatur belajarnya: kalender, alarm belajar, pengingat, notifikasi, course & topik, jadwal & target, mode istirahat, dan navigasi layar.

### 2. Functional Requirements
**FR-01: AI Tools** — AI dapat membaca kondisi aplikasi dan menjalankan tindakan melalui tools yang terdefinisi (bukan akses bebas ke data).

**FR-02: Permission Control** — Pengguna mengatur izin per kategori: *Langsung*, *Tanya dulu*, atau *Dilarang*. Tindakan menghapus selalu meminta konfirmasi.

**FR-03: Action Log & Undo** — Setiap tindakan AI dicatat (waktu, ringkasan) dan dapat dibatalkan bila memungkinkan.

**FR-04: Calendar** — Kalender bulanan berisi jadwal buatan pengguna/AI, jadwal course, tenggat, alarm berulang, dan pengingat; dapat diekspor ke kalender HP (.ics) dan Google Calendar.

**FR-05: Study Alarm** — Alarm belajar berulang per hari dengan bunyi/getar, tunda, dan matikan.

**FR-06: Notifications** — Pusat notifikasi dan notifikasi sistem untuk alarm, jadwal, pengingat, streak dalam bahaya, jadwal course, achievement, serta pesan personal harian dari AI (dapat dimatikan).

### 3. Business Logic
- AI tidak boleh mengaku melakukan tindakan yang gagal atau ditolak.
- AI tidak menjadwalkan belajar larut malam kecuali diminta; mode istirahat dihormati.
- Notifikasi tidak boleh bersifat menekan atau manipulatif.
- Alarm saat aplikasi ditutup bergantung pada kemampuan platform; versi web memakai ekspor ke kalender HP. Alarm native (aplikasi Android): TBD.

### 4. Acceptance Criteria
- AI dapat membuat jadwal, alarm, dan pengingat sesuai izin.
- Izin "Dilarang" mencegah tindakan; "Tanya dulu" menampilkan konfirmasi.
- Tindakan AI tercatat dan dapat dibatalkan.
- Notifikasi muncul di pusat notifikasi dan (bila diizinkan) di sistem.

---

## GLOBAL PRODUCT RULES
1. EduOS adalah aplikasi pribadi, bukan platform sekolah.
2. Tidak ada kebutuhan peran guru atau manajemen kelas.
3. Setiap course mempunyai konteks AI Tutor tersendiri.
4. AI beradaptasi berdasarkan bukti pembelajaran.
5. Assessment harus mengukur kompetensi, bukan sekadar aktivitas.
6. XP, rank, dan mastery merupakan sistem yang berbeda.
7. Data perkembangan harus berasal dari aktivitas aktual.
8. Pengguna dapat mengelola tujuan dan jadwal belajarnya.
9. AI harus dapat menjelaskan alasan rekomendasinya.
10. Privasi dan keamanan data pengguna, termasuk API Key, harus dijaga.
11. Fitur yang belum disepakati tidak boleh ditambahkan sebagai kebutuhan final.
12. Detail yang belum diputuskan harus ditandai TBD.

---

## UNRESOLVED DECISIONS — TBD
- Framework mobile.
- Backend framework.
- Database engine.
- Authentication provider.
- Daftar final penyedia AI dan model default.
- Penyimpanan materi besar (saat ini dibatasi penyimpanan browser).
- Mekanisme pemrosesan materi.
- Metode perhitungan mastery.
- Ambang batas kelulusan mastery.
- Mekanisme penyimpanan API Key di produksi.
- Detail sistem sosial dan Squad.
- Mekanisme verifikasi achievement.
- Mekanisme sinkronisasi data.
- Strategi offline dan online.

Keputusan tersebut harus dibuat melalui evaluasi kebutuhan, bukan asumsi.

*END OF PRD COLLECTION — EDUOS V1.1*
