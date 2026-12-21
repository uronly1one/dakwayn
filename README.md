# dakwayn v1.4

PWA pembuat video motion Islami (9:16) yang dirender langsung di HP. Tanpa build, tanpa API key.

## Pasang (GitHub Pages)
1. Ekstrak zip, upload **semua isi folder** ke repo GitHub (root repo).
2. Settings -> Pages -> Deploy from branch -> `main` / root.
3. Buka alamat Pages di Chrome Android -> menu -> "Pasang aplikasi".

## Update versi baru
Ganti semua file dengan isi zip baru. Aplikasi mengecek `version.json` dan menampilkan tombol "Perbarui".

## Cara pakai
- Satu kalimat per baris. Kata emas: `*sujud*`. Dalil: `arab: teks Arab | HR. Muslim no. 482`.
- Render berjalan real-time (video 40 detik = sekitar 40 detik render). Biarkan layar menyala dan aplikasi di depan sampai selesai.

## Struktur
Semua file satu level (tanpa subfolder): `scenes.js` kamus kata kunci + adegan ibadah, `scenes2.js` adegan Kisah Nabi, `composer.js` perakit adegan (latar x waktu x tokoh) + pemilih otomatis, `engine.js` linimasa + subtitle, `recorder.js` perekam video, `config.js` versi + kunci Supabase (Tahap 4).
