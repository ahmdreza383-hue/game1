# Laskar Kata — Game Bahasa Indonesia Kelas 5 MI

Game edukasi interaktif berbasis web untuk siswa **Kelas 5 MI (Madrasah Ibtidaiyah)** mata pelajaran **Bahasa Indonesia** (Kurikulum Merdeka & EYD V). Dibuat dengan nuansa madrasah yang ceria, ramah anak, responsif di HP/tablet/laptop, serta siap langsung dijalankan tanpa proses *build*.

## Fitur & Mode Permainan

1. **Peta Petualangan (5 Pos Materi)**
   - **Pos 1 — Taman Kata Sifat:** Kata sifat, sinonim, antonim, awalan `me-` (peluluhan K-T-S-P), kalimat majemuk setara.
   - **Pos 2 — Perpustakaan Cerita:** Unsur intrinsik cerita (amanat, latar), majas (personifikasi, hiperbola, metafora), kalimat langsung.
   - **Pos 3 — Bengkel Teks & Imbuhan:** Teks prosedur, imbuhan `pe-`, akhiran `-lah`, awalan `ter-`, serta penulisan `di` vs `di-`.
   - **Pos 4 — Pasar Wirausaha:** Ide pokok paragraf, kata tanya ADiKSiMBa, ungkapan/idiom, kalimat fakta vs opini.
   - **Pos 5 — Panggung Pantun & EYD:** Pantun nasihat (sajak `a-b-a-b`), huruf kapital EYD V, kata baku, kalimat sebab-akibat, dan akronim.
2. **Susun Kalimat & Pantun** — Menyusun kepingan kata acak menjadi kalimat efektif, kalimat majemuk, kalimat langsung, ungkapan, hingga 4 baris pantun utuh.
3. **Kilat Sinonim & Antonim** — Permainan cepat 60 detik dengan sistem nyawa & kombo skor.
4. **Detektif Majas & EYD** — Membaca paragraf pendek bernuansa MI untuk menentukan ide pokok, kata baku, kalimat efektif, majas, fakta/opini, dan kalimat tidak langsung.
5. **Tantangan 10 Soal Campuran (Mode Kelas / Ulangan Mini)** — Dilengkapi timer 5 menit, nilai 0–100, pembahasan lengkap, papan skor lokal, dan **Sertifikat Apresiasi Literasi** yang dapat dicetak.

## Fitur Tambahan
- Pilihan karakter avatar ramah anak MI: **Zaki** & **Zahra**.
- Sistem **XP, Level, Bintang, & Lencana Prestasi** yang tersimpan otomatis di `localStorage` browser (tanpa akun/login).
- Efek suara ceria (Web Audio API) dengan tombol nyala/mati serta animasi konfeti.
- Tanpa *library* berat maupun proses instalasi — cukup buka `index.html`.

## Cara Menjalankan di Komputer Lokal
1. Unduh atau *clone* repositori ini.
2. Buka file `index.html` langsung di browser (Chrome, Edge, Firefox, atau Safari).

## Cara Mengaktifkan GitHub Pages
1. Buka repositori `ahmdreza383-hue/game1` di GitHub.
2. Masuk ke **Settings → Pages**.
3. Pada bagian **Build and deployment → Source**, pilih **Deploy from a branch**.
4. Pilih branch **`main`** dan folder **`/ (root)`**, lalu klik **Save**.
5. Game dapat dimainkan langsung melalui tautan `https://ahmdreza383-hue.github.io/game1/`.

## Struktur File
- `index.html` — Struktur halaman dan seluruh tampilan arena permainan.
- `styles.css` — Gaya visual, animasi, desain responsif, dan mode cetak sertifikat.
- `questions.js` — Bank soal Bahasa Indonesia Kelas 5 MI (30 soal pos petualangan, 12 soal detektif, 10 susun kalimat/pantun, 28 pasang sinonim/antonim).
- `audio.js` — Efek suara Web Audio API dan animasi konfeti kanvas.
- `app.js` — Logika permainan, penyimpanan `localStorage`, dan pembuatan sertifikat.
- `.nojekyll` — Memastikan GitHub Pages menyajikan file statis langsung.
