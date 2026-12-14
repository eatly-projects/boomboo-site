# BoomBoo Interaktif

Website satu halaman untuk sambal **BoomBoo**, berisi 12 interaksi yang bisa dipilih untuk website BoomBoo yang asli.
Daftar lengkap interaksinya ada di [`docs/INTERAKSI.md`](docs/INTERAKSI.md), konsepnya di [`docs/PLANNING.md`](docs/PLANNING.md).

Teknologi: Vite + React (JavaScript), Tailwind CSS v4, shadcn/ui (Radix), `motion`, `lenis`, `react-icons`.
Tidak ada backend dan tidak ada router.

## Cara menjalankan

1. Buka terminal di folder `C:\projects\boomboo-interaktif`.
2. Pasang paket (sekali saja): `npm install`
3. Jalankan: `npm run dev`
4. Buka **http://localhost:5182** di browser. Tanda berhasil: muncul hero merah dengan logo BOOMBOO.

Perintah lain:

| Perintah | Fungsi |
| --- | --- |
| `npm run build` | Membuat versi siap online di folder `dist/` |
| `npm run preview` | Melihat hasil build di **http://localhost:5192** |
| `npm run aset` | Membuat ulang foto, logo, dan font web dari `C:\projects\boomboo-aset\` (lihat di bawah) |

## Mengubah isi (teks, produk, kontak)

Semua teks dan data produk ada di **satu file**: `src/content/site.js`.

- **Teks section**: cari nama section-nya (`hero`, `rak`, `level`, `cumi`, `abon`, `chiliOil`, `racik`, `quiz`, `galeri`, `stiker`, `footer`), lalu ganti teksnya.
- **Produk**: daftar `products`. Tiap produk punya nama, level, netto, kemasan, foto, saran pasangan makan, dan deskripsi.
  `netto: null` artinya belum ada data resmi, jadi barisnya tidak ditampilkan.
- **Kontak**: objek `contact` (nomor WhatsApp, Instagram, TikTok). Pesan WhatsApp otomatis menyebut nama produk.
- **Harga sengaja tidak ditulis.** Semua ajakan diarahkan ke "Tanya harga via WhatsApp".

Aturan menulis teks (dari brand book):

- Judul memakai huruf Anak Cakep yang hanya punya huruf kapital, jadi buat judul yang **pendek**.
- Bahasa santai, sapa penggemar dengan **Boombers**, maksimal satu plesetan BOOM/BOO per section.
- Klaim harus jujur sesuai label. Tidak boleh klaim kesehatan atau "No. 1".

## Mengganti atau menambah foto

Semua aset asli BOOMBOO ada di **`C:\projects\boomboo-aset\`** (keputusan Lutfi 14 Des 2026).
`public/images`, `public/brand`, dan `public/fonts` hanya turunan web: jangan diedit atau ditambah langsung.

1. Simpan foto aslinya dulu di `C:\projects\boomboo-aset\foto-produk\<produk>\` (ikuti aturan nama di README sana, foto asli saja, bukan AI).
2. Buka `scripts/prepare_assets.py`, tambahkan baris di daftar `FOTO`, misalnya
   `("nama-baru", "S:foto-produk/sambal-cumi-jar-lv2/nama-file.jpg")`
   (`K:` = kit brand resmi `boomboo-aset/brand/kit-resmi/`, `S:` = akar `boomboo-aset/`).
3. Jalankan `npm run aset`. Script membuat WebP ukuran ~800 px dan ~1600 px (tidak pernah diperbesar, EXIF dibuang)
   ke `public/images/`, lalu menulis ulang `src/content/images.js`. `npm run aset:cek` hanya mengecek sumbernya ada.
4. Pakai di `src/content/site.js` dengan nama yang sama, misalnya `image: 'nama-baru'`.

boomboo-aset hanya dibaca, tidak pernah diubah oleh script. Folder lain bisa dipakai dengan `--aset "<folder>"`
atau variabel `BOOMBOO_ASET`. Gambar di daftar `TANPA_ASLI` (buatan AI / ragu) tidak dibuat ulang; WebP lamanya dibiarkan sampai diganti foto asli.
Butuh Python dengan Pillow, numpy, dan fontTools (PyMuPDF opsional, untuk merender Si Cumi ke PNG).

## Struktur folder

```
src/
  content/site.js        semua teks & data produk
  content/images.js      peta ukuran gambar (dibuat otomatis)
  components/ui/         komponen shadcn (dialog, sheet, button)
  components/brand/      Logo, Img (gambar responsif), Siluet (ikon cabai/percikan), DiamondBorder, dll.
  features/<nama>/       satu folder per interaksi (hero, marquee, shelf, level, cumi, abon, ...)
  hooks/                 useMediaQuery, useLenisPause, useScrollTo
public/
  images/                foto WebP
  brand/                 logo, maskot, ikon, elemen seri (file master SVG) + raster/ untuk canvas
  fonts/                 Anak Cakep, Nimbus Sans, Comicy, Bear Days, Inter (WOFF)
scripts/prepare_assets.py
```

## Deploy ke Vercel

`vercel.json` sudah disiapkan (framework Vite, build `npm run build`, output `dist`). Cukup impor repo ini di Vercel.

## Catatan aturan brand yang dijaga di kode

- Logo hanya dari file master, tidak pernah diputar, dimiringkan, diberi bayangan atau filter. Partikel tidak pernah menyentuh logo.
- Maskot dipakai utuh, tidak pernah dicerminkan. Satu maskot per komposisi.
- Tanpa hitam pekat: teks gelap memakai Cokelat Tua `#3D1F12`.
- Section Abon memakai font serinya sendiri (Comicy, Bear Days, Inter) dan tidak dicampur font inti.
- Pengaturan "kurangi gerak" di perangkat mematikan partikel, paralaks, pin, marquee, dan animasi otomatis.
