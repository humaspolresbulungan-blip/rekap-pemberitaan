# Rekap Pemberitaan Polresta Bulungan (otomatis dari Buffer)

Skrip mengambil postingan **terkirim** dari akun Buffer tiap 15 menit lewat GitHub Actions, menyimpannya ke `data/posts.json`, lalu `index.html` menampilkannya (filter platform, bulan, kata kunci, salin rekap, unduh CSV).

## Pasang
1. Buat API key Buffer (ikuti panduan "Quick Start" di developers.buffer.com).
2. Buat repositori GitHub baru, unggah semua isi folder ini.
3. Repositori > Settings > Secrets and variables > Actions > New repository secret. Nama: `BUFFER_API_KEY`, isi: API key Anda.
4. Repositori > Settings > Pages > Deploy from a branch > `main` / root. Alamat halaman akan muncul di situ.
5. Tab Actions > "Update rekap" > Run workflow, isi `max_pages` 40 untuk pengambilan awal (riwayat lama). Setelahnya jadwal 15 menit memakai nilai 4.

## Catatan
- Hanya postingan yang dikirim lewat Buffer dari akun yang tersambung ke Buffer. Berita media online dan unggahan pihak lain tidak ikut.
- Postingan "pengingat" (Instagram profil pribadi, Facebook Group) ditandai sampai ada yang menandainya terbit di Buffer.
- Jadwal GitHub Actions bisa tertunda beberapa menit, dan dapat dinonaktifkan GitHub bila repositori lama tanpa aktivitas. Aktifkan lagi lewat tab Actions.
- Repositori publik berarti isi `data/posts.json` terbuka. Isinya postingan yang memang sudah publik.
- Opsional: isi variabel lingkungan `BUFFER_ORG_ID` bila akun punya beberapa organisasi dan hanya satu yang dipakai.
- Skrip belum diuji ke API Buffer langsung (jaringan sandbox saya tidak mengizinkan). Bila langkah 5 gagal, buka log Actions: pesan galat dari Buffer ditampilkan apa adanya.
