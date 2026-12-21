# Changelog dakwayn

## 1.5 — 21 Des 2026
- Suara masuk video. Kartu baru "Suara" di aplikasi.
- Musik latar sintesis dari kode: Dakwah (tangga nada Timur Tengah), Motivasi (berirama), Renungan (pelan, lonceng). Bisa diganti musik unggahan sendiri.
- Efek suara & suasana otomatis mengikuti adegan: hujan, petir, angin, ombak, burung, jangkrik, api unggun, jam, tetesan, keramaian, lonceng pada dalil, dentuman pada judul. Gaya efek transisi mengikuti kategori.
- Narasi suara wanita / pria lewat Supabase Edge Function `tts` (panduan: SETUP-SUARA.md), atau unggah rekaman sendiri. Dalil dibaca dengan suara Arab.
- Durasi kalimat menyesuaikan narasi; musik dan efek mengecil otomatis saat narasi bicara.
- Tombol "Dengarkan musik & efek" untuk mencoba suara tanpa render.
- File baru: audio.js, tts.js, tts-edge-function.ts, SETUP-SUARA.md.

## 1.4 — 21 Des 2026
- Latar 16 jadi 24: perkemahan, taman surga, pemakaman, pesantren, perpustakaan, kota modern, sawah, pantai.
- Waktu baru: Mendung, Dhuha.
- Tokoh baru: berjalan, membaca, guru & murid, berjamaah.
- Tambahan baru: bunga berguguran, kunang-kunang, kabut, lentera, kitab bercahaya, sinar harapan.
- Tema Motivasi & nasihat dan Pembelajaran & ilmu aktif (sebelumnya "Segera").
- Kata kunci pemilih otomatis diperluas.
- Belum ada suara (tahap berikutnya).

## 1.3 — 18 Des 2026
- Perakit adegan ringan (`composer.js`): 16 latar x 6 waktu x 6 tokoh + tambahan (kerumunan, kapal, kapal dibangun, banjir, cahaya wahyu, burung, kafilah). Ratusan tampilan dari satu kode kecil, jadi revisi berikutnya bisa menambah banyak tanpa memperbesar file.
- Pemilih otomatis baru: membaca kata kunci, waktu, tokoh, dan mengikuti alur cerita (contoh Nuh: tanah kering, kerumunan, badai, banjir, laut).
- Koreksi per kalimat: Latar / Waktu / Tokoh.
- Perbaikan: kata "manusia" tidak lagi salah dikira "usia".

## 1.2 — 18 Des 2026
- Ikon akun: ditambah TikTok (selain Instagram dan tanpa ikon).
- Tema: Keagamaan & ibadah, dan Kisah Nabi & Rasul (Motivasi dan Pembelajaran menyusul).
- 12 adegan baru Kisah Nabi (penjara, sumur, gua, laut, kapal, gurun, gunung, Ka'bah, api, kota kuno, langit berbintang, ikan paus). Tokoh Nabi: siluet tanpa wajah dengan cahaya.
- Adegan otomatis dari naskah: kamus kata kunci diperluas, latar cerita berlanjut ke kalimat berikutnya. Pilihan per kalimat jadi koreksi opsional.

## 1.1 — 18 Des 2026
- Struktur file diratakan: semua file di satu level, tanpa subfolder.

## 1.0 — 18 Des 2026
Tahap 1.
- Mesin animasi kanvas 9:16 dengan model motion "Senja Sujud".
- 15 adegan vektor (jendela, sujud, sujud malam, doa, tangan, jam, jam pasir, kota, kota malam, adzan, jalan, sajadah, hujan, dalil, judul, penutup).
- Naskah per baris -> linimasa otomatis; adegan dipilih dari kata kunci, bisa diganti per kalimat.
- Subtitle putih dengan kata kunci emas (`*kata*` atau otomatis), tanda air akun, kartu judul/penutup.
- Dalil Arab: baris `arab: teks | sumber`.
- Render ke MP4 (atau WebM bila MP4 tak didukung), unduh dan bagikan. Resolusi 540/720/1080.
- PWA offline, cek versi baru lewat `version.json`.

Belum ada: suara (Tahap 3-4), pustaka adegan tambahan (Tahap 2).
