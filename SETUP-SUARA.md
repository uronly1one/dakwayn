# Menyalakan narasi (suara wanita / pria)

Musik dan efek suara sudah jalan tanpa pengaturan apa pun. Hanya narasi wanita/pria yang butuh server kecil. Kalau tidak mau memasang server, pilih "Unggah rekaman sendiri" di kartu Suara.

## Langkah (lewat HP/browser, tanpa terminal)
1. Buka proyek Supabase kamu, menu **Edge Functions**, lalu **Deploy a new function**.
2. Nama fungsi harus persis: `tts`
3. Hapus isi contoh, tempel seluruh isi file `tts-edge-function.ts`, lalu **Deploy**.
4. Di Supabase, buka **Project Settings > API**. Salin **Project URL** dan kunci **anon public**.
5. Buka `config.js` di repo GitHub, isi:
   - `SUPABASE_URL = 'https://xxxx.supabase.co'`
   - `SUPABASE_ANON_KEY = 'kunci anon public'`
   (kunci anon memang publik; jangan pakai service_role)
6. Commit, tunggu GitHub Pages ter-update, lalu pilih Narasi: Suara wanita / Suara pria.

## Perlu diketahui
- Server memakai layanan suara Google Translate yang tidak resmi. Cukup untuk pemakaian pribadi, tapi bisa dibatasi atau berubah sewaktu-waktu.
- Suara pria dibuat dengan menurunkan nada suara yang sama dan sedikit melambat, jadi bukan penyiar pria asli. Kalau mau suara pria sungguhan, nanti server bisa diganti ke layanan lain tanpa mengubah aplikasi.
- Narasi perlu internet saat render. Hasil tiap kalimat disimpan sementara selama aplikasi terbuka.
