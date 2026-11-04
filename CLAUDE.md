# BoomBoo Interaktif: catatan untuk Claude

Website pamer satu halaman yang penuh interaksi untuk brand sambal BoomBoo. Lutfi memakainya untuk memilih interaksi mana yang akan dipasang di website BoomBoo yang asli.

Proyek ini dibangun 3–4 November 2026 di sesi Claude folder `C:\lutfi's\keisha-porto`, lalu dipindah ke sini. Riwayat lengkapnya bisa dicari lewat episodic-memory.

**Jangan dicampur** dengan `C:\projects\boomboo`, yang berisi rencana BoomBoo E-Commerce (proyek lain).

## Baca dulu
- `docs/PLANNING.md`: konsep, urutan section, keputusan teknis dan brand.
- `docs/INTERAKSI.md`: katalog 12 interaksi beserta perilakunya di HP.
- `docs/PROGRESS.md`: apa yang sudah dicek dan apa yang belum.
- `README.md`: cara menjalankan, mengubah teks, dan mengganti foto.

## Menjalankan
- `npm run dev` jalan di http://localhost:5182, `npm run preview` di 5192, dan `npm run build` untuk build. Belum ada skrip tes.
- Jangan pakai port 4000 dan 5173.
- Semua teks dan data produk ada di `src/content/site.js`. Fitur ada per folder di `src/features/<nama>/`.

## Bahan brand
- `_bahan/` berisi bahan mentah: `brand-book-boomboo-2026.pdf`, `aset-boomboo.zip`, foto produk, abon, dan chili oil.
- Folder ini diabaikan git dan isinya hanya dibaca, jangan diubah.
- `npm run assets` (`scripts/prepare_assets.py`) mengolahnya ke `public/`.

## Selera desain Lutfi
- Setiap section harus punya ide tata letak sendiri, jangan pola berulang.
- Interaksi dan animasi harus kaya, dan scroll harus halus (Lenis).
- Interaksi di HP berbeda dari desktop: ketuk menggantikan hover, dan geser memakai jari.
- Kinerja: animasi hanya pakai transform dan opacity, tanpa `backdrop-filter` pada elemen yang bergerak. Tetap hormati setelan kurangi gerakan.

## Status (4 Nov 2026)
- Semua interaksi sudah dicek di Edge pada lebar desktop, 1024, 768, dan 390. Tidak ada overflow ke samping, dan console tanpa error.
- **Belum** di-commit dan di-deploy. Commit, push, dan deploy hanya boleh dengan izin Lutfi.
- Belum dites di HP asli.
- Menunggu keputusan Lutfi:
  - ikon Mie dan Telur masih sementara;
  - netto baru ada untuk Cumi, Chili Oil, dan Abon;
  - palet dan font Chili Oil masih sementara;
  - judul kuis "Boombers setia nasi" bisa muncul walau jawabannya Mie;
  - kontras tulisan putih di atas Boom Red sekitar 4,2:1.
