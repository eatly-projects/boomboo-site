# Planning · BoomBoo Interaktif

## Tujuan

Halaman pamer (showcase) satu halaman yang penuh interaksi, supaya Lutfi bisa memilih interaksi mana yang dipakai di website BoomBoo asli.
Tetap rapi, cepat, sesuai brand book 2026, dan nyaman di HP, tablet, dan desktop.

## Konsep: "Papan toko yang meledak"

- Bahasa visual papan toko retro dari brand book: border diamond, pita "GURIH ✱ NAGIH", judul kapital Anak Cakep.
- Setiap section punya satu warna dasar, berganti seperti rak toko: Boom Red (hero), Kertas (rak), panas (level), Biru Cumi, Krem Abon, Pink Chili Oil, Seed Yellow (kuis), Cokelat Tua (galeri), Kertas (stiker), Boom Red (footer).
- Kata kunci gerak: **meledak** (partikel cabai), **berenang** (Si Cumi), **miring** (pouch abon), **menabur** (chili oil).
- Ruang kosong minimal 30%. Satu maskot per komposisi dan ia yang paling besar.

## Urutan halaman

| No | Section | Interaksi utama |
| --- | --- | --- |
| 1 | Hero | Klik/tahan untuk BOOM, produk melayang |
| 2 | Marquee | GURIH ✱ NAGIH ikut kecepatan scroll |
| 3 | Rak Produk | Rak diseret, filter seri, dialog detail, slider buka tutup |
| 4 | Berani level berapa? | Saklar Level 2 ↔ 4, latar memanas |
| 5 | Dunia Seri Cumi | Gelombang paralaks, Si Cumi mengikuti kursor |
| 6 | Dunia Abon | Pouch 3D, tab cara menikmati, Si Tuna Koki melambai |
| 7 | Chili Oil | Tabur cabai & wijen yang mengendap |
| 8 | Racik Piringmu | Piring tersusun dari pilihan |
| 9 | Kuis | 4 pertanyaan, kartu rekomendasi |
| 10 | Galeri Kursi Merah | Scroll horizontal tertahan + lightbox |
| 11 | Studio Stiker | Tempel stiker di foto, unduh PNG |
| 12 | Footer | Tombol magnetis, easter egg B-O-O-M |

## Keputusan teknis

- Vite + React (JS), Tailwind v4, shadcn (Radix dialog & sheet), `motion`, `lenis`. Tanpa router & backend.
- Arsitektur per fitur: `src/features/<nama>/`. Semua teks di `src/content/site.js`.
- Kinerja: hanya animasi transform & opacity, tanpa `backdrop-filter`, partikel di satu canvas dengan maks 120 partikel dan rAF hanya saat ada partikel bergerak, loop dekoratif berhenti saat tidak terlihat, posisi pointer/scroll lewat motion value (bukan state React).
- Foto WebP 800/1600 px dengan width/height, `srcset`, `sizes`, lazy di bawah layar pertama.
- Sentuh: tap menggantikan hover, geser native dengan snap, target sentuh ≥ 44 px, umpan balik `active:scale`.

## Keputusan brand yang perlu diketahui

- **Font inti** mengikuti Brand Book 2026 (Anak Cakep + Nimbus Sans). Core Guidelines v1.0 menyebut Comicy/Bear Days/Inter untuk semua seri, tapi Brand Book 2026 (lebih baru) memakai Anak Cakep + Nimbus untuk inti. Font diatur lewat variabel CSS, jadi mudah ditukar.
- **Chili Oil** belum punya palet resmi; warnanya diambil sementara dari label (pink `#EB60A3`, merah tua `#A42B3E`, krem `#F9DABF`). Font Chicalo belum ada, sementara memakai font inti.
- **Gingham kuning** dilarang sebagai grafis di seri Abon, jadi latar Abon memakai Krem Pouch + pola sketsa tuna (hanya sepertiga atas).
- **Ikon Mie & Telur** di Racik Piring adalah siluet sementara buatan sendiri (belum ada ikon resmi). Perlu dicek ilustrator.
- **Netto** hanya ditulis untuk Cumi (110 g), Chili Oil (120 g), dan Abon (100 g). Varian lain dikosongkan sampai ada data resmi.
