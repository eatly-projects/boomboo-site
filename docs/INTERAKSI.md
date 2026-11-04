# Katalog Interaksi · BoomBoo Interaktif

Daftar semua interaksi di halaman ini. Pilih nomornya, lalu ikuti kolom "Cara pakai di halaman lain".
Semua komponen sudah menghormati pengaturan **"kurangi gerak"** di perangkat: gerakan dimatikan, isi tetap terlihat dan bisa dipakai.

Bagian bersama yang dipakai banyak interaksi:

- Teks & data: `src/content/site.js`
- Gambar responsif: `src/components/brand/Img.jsx` (nama gambar dari `src/content/images.js`)
- Mesin partikel: `src/features/particles/engine.js` + `useParticleCanvas.js`
- Deteksi mouse vs layar sentuh: `src/hooks/useMediaQuery.js` (`useFinePointer`)

---

## 1. Tekan untuk BOOM (hero)

- **Yang dilakukan pengunjung:** klik atau ketuk di mana saja di hero untuk meledakkan cabai dan percikan. Tahan lebih lama: cincin mengisi, ledakan makin besar. Ada penghitung "BOOM ke-N". Tombol "Tekan untuk BOOM" untuk pengguna keyboard.
- **Bonus:** tiga foto produk melayang mengikuti kursor (mouse) atau naik-turun pelan (layar sentuh, berhenti saat tidak terlihat).
- **Komponen:** `src/features/hero/HeroBoom.jsx`
- **Cara pakai di halaman lain:** salin komponennya, atau ambil polanya: `useParticleCanvas()` + `<canvas ref={canvasRef}>` di dalam section `relative`, lalu panggil `systemRef.current.burst(x, y, { count, power, sprites })`. Sprite dimuat dengan `loadSprites([...])`. Logo di halaman otomatis dihindari asal memakai komponen `Logo`.

## 2. Marquee kecepatan "GURIH ✱ NAGIH"

- **Yang dilakukan pengunjung:** cukup scroll. Teks berjalan makin cepat saat scroll, dan berbalik arah saat scroll ke atas.
- **Komponen:** `src/features/marquee/VelocityMarquee.jsx` (`VelocityMarquee` dan `MarqueeBand`)
- **Cara pakai:** `<VelocityMarquee words={['Gurih', 'Nagih']} baseVelocity={-3} className="bg-cokelat text-seed" />`. Angka negatif = jalan ke kiri.

## 3. Rak Produk (seret + filter)

- **Yang dilakukan pengunjung:** mouse: seret rak ke kiri/kanan, pakai tombol panah, atau geser touchpad. HP: geser rak dengan jari (berhenti pas di kartu). Chip seri (Semua, Cumi, Teri, Daun Jeruk, Sachet, Cakalang, Chili Oil, Abon) menyaring produk dengan animasi. Tab keyboard ke kartu yang tersembunyi akan menggeser rak.
- **Komponen:** `src/features/shelf/ProductShelf.jsx`
- **Cara pakai:** pasang `<ProductShelf />` di dalam `<ProductDialogProvider>`. Data dari `products` & `series` di `site.js`.

## 3b. Buka tutupnya (slider sebelum/sesudah)

- **Yang dilakukan pengunjung:** di detail produk Cumi Level 2, Cumi Level 4, dan Teri Level 4, seret garis untuk membuka tutup jar. Keyboard: fokus ke bulatan lalu panah kiri/kanan, Home, End.
- **Komponen:** `src/features/shelf/RevealSlider.jsx`
- **Cara pakai:** `<RevealSlider closed="buka-cumi-level-4-tutup" open="buka-cumi-level-4-buka" altClosed="..." altOpen="..." />`. Dua gambar sebaiknya persegi dan sejajar (lihat daftar `REVEAL` di `scripts/prepare_assets.py`).

## 3c. Dialog detail produk

- **Yang dilakukan pengunjung:** ketuk kartu produk: muncul foto, nama, level (dengan ikon cabai), netto, kemasan, saran pasangan makan, dan tombol "Tanya harga via WhatsApp" yang otomatis menyebut nama produk. Scroll halus berhenti selama dialog terbuka.
- **Komponen:** `src/features/shelf/ProductDialog.jsx`
- **Cara pakai:** bungkus halaman dengan `<ProductDialogProvider>`, lalu di mana pun: `const { openProduct } = useProductDialog(); openProduct('cumi-4')`.

## 4. Berani level berapa?

- **Yang dilakukan pengunjung:** pilih seri, lalu seret atau ketuk saklar Level 2 ↔ Level 4. Latar memanas dari Kertas ke Seed Yellow ke Boom Red, foto jar berganti, cabai bertambah (maks 2 cabai dan 3 percikan), dan teks berubah ("Level 4, berani coba?"). Keyboard: panah, Home/End, Spasi.
- **Komponen:** `src/features/level/LevelHeat.jsx`
- **Cara pakai:** `<LevelHeat />`. Seri yang muncul diatur di `level.series` pada `site.js` (harus punya Level 2 dan 4).

## 5. Dunia Seri Cumi

- **Yang dilakukan pengunjung:** mouse: Si Cumi berenang mengikuti kursor dengan pegas dan miring sesuai arah. HP: ketuk laut, Si Cumi berenang ke titik itu. Gelombang retro berlapis bergeser saat scroll (paralaks).
- **Komponen:** `src/features/cumi/DuniaCumi.jsx`, gelombang di `src/features/cumi/RetroWaves.jsx`
- **Cara pakai:** gelombang bisa dipakai sendiri: `<RetroWaves targetRef={sectionRef} />` di bawah section mana pun.

## 6. Dunia Abon (diner retro)

- **Yang dilakukan pengunjung:** pouch miring 3D ke arah kursor (mouse) atau diputar dengan menggeser jari (HP, maks 60° supaya bagian belakang tidak terlihat). Empat tab "cara menikmati" (Teman nasi, Isian roti, Campur, Siap santap) mengganti foto makanan dengan crossfade. Si Tuna Koki melambai sesekali; ketuk untuk melambai lagi.
- **Komponen:** `src/features/abon/DuniaAbon.jsx`, pouch di `src/features/abon/PouchTilt.jsx`
- **Cara pakai:** `<PouchTilt regionRef={sectionRef} className="w-[30%]" />`. Section Abon wajib memakai kelas `series-abon` (font Comicy, Bear Days, Inter).

## 7. Sorotan Chili Oil (tabur & mengendap)

- **Yang dilakukan pengunjung:** ketuk di mana saja: serpihan cabai dan wijen bertaburan, jatuh, lalu mengendap di dasar. Ketuk jar: jar bergoyang dan menabur dari mulutnya. Tombol "Bersihkan taburan".
- **Komponen:** `src/features/chili-oil/ChiliOilSpotlight.jsx`
- **Cara pakai:** pola sama dengan nomor 1, tapi panggil `systemRef.current.sprinkle(x, y, { count, palette })`. Palet berisi `{ type: 'flake' | 'seed', color }`.

## 8. Racik Piringmu

- **Yang dilakukan pengunjung:** pilih dasar (Nasi, Mie, Roti, Bubur, Telur) dan produk. Piring tersusun: ikon jatuh ke piring, jar masuk dari samping, sambal ditabur. Muncul kalimat saran yang jujur dan tombol WhatsApp untuk produk itu.
- **Komponen:** `src/features/plate/RacikPiring.jsx`
- **Cara pakai:** `<RacikPiring />`. Kalimat ada di `racik.bases[].line` dan `racik.productLines` pada `site.js`. Catatan: ikon Mie dan Telur masih siluet sementara.

## 9. Kuis "Kamu Boombers tipe apa?"

- **Yang dilakukan pengunjung:** jawab 4 pertanyaan (transisi geser, ada tombol kembali). Hasil: kartu produk rekomendasi, tombol salin hasil (pakai cara cadangan bila Clipboard API tidak ada), WhatsApp, lihat detail, dan ulangi kuis.
- **Komponen:** `src/features/quiz/KuisBoombers.jsx` (fungsi `computeResult` juga diekspor)
- **Cara pakai:** `<KuisBoombers />`. Pertanyaan & bobot nilai di `quiz.questions` pada `site.js`. Nilai `level` positif = rekomendasi Level 4.

## 10. Galeri Kursi Merah

- **Yang dilakukan pengunjung:** desktop: section tertahan dan foto berjalan horizontal mengikuti scroll (ada garis progres). HP/tablet: geser foto dengan jari. Ketuk foto: lightbox dengan tombol kiri/kanan, panah keyboard, dan geser foto.
- **Komponen:** `src/features/gallery/GaleriKursiMerah.jsx`, lightbox di `src/features/gallery/Lightbox.jsx`
- **Cara pakai:** lightbox bisa dipakai sendiri: `<Lightbox items={[{ image, caption }]} index={index} onIndexChange={setIndex} />`.

## 11. Studio Stiker Boombers

- **Yang dilakukan pengunjung:** unggah foto (diproses di perangkat saja) atau pilih foto BoomBoo, tambah stiker (cabai, percikan, Si Cumi, Si Tuna Koki, pita "GURIH ✱ NAGIH", pita "LEVEL 4, BERANI COBA?"). Seret untuk memindah, tarik bulatan pojok untuk memutar & mengubah ukuran, dua jari di HP, atau keyboard (panah, + / -, Q / E, Delete). Hapus stiker, lalu unduh PNG 1080 × 1350 dengan watermark logo.
- **Aturan brand yang dijaga otomatis:** 1 maskot per foto (maskot baru menggantikan yang lama), maks 2 cabai dan 3 percikan, maskot tidak pernah dicerminkan, watermark logo selalu tegak di blok Boom Red.
- **Komponen:** `src/features/sticker/StudioStiker.jsx`, stiker di `StickerItem.jsx`, pembuat PNG di `exportPng.js`
- **Cara pakai:** `<StudioStiker />`. Daftar stiker di `stiker.stickers` pada `site.js`.

## 12. Footer & pesan

- **Yang dilakukan pengunjung:** tombol WhatsApp, Instagram, TikTok yang "tertarik" ke kursor (mouse). Di HP tombol mengecil sedikit saat ditekan.
- **Komponen:** `src/features/footer/FooterOrder.jsx`, efek di `src/features/footer/Magnetic.jsx`
- **Cara pakai:** bungkus tombol apa pun: `<Magnetic><ButtonLink ...>...</ButtonLink></Magnetic>`.

## 12b. Easter egg B-O-O-M

- **Yang dilakukan pengunjung:** ketik B, O, O, M di keyboard (di luar kolom isian): ledakan layar penuh + pesan "BOOM! Kamu nemu rahasia Boombers."
- **Komponen:** `src/features/footer/BoomEasterEgg.jsx`
- **Cara pakai:** pasang sekali di root halaman: `<BoomEasterEgg />`.

---

## Interaksi global

| Nama | Yang terjadi | Komponen |
| --- | --- | --- |
| Smooth scroll | Scroll halus (Lenis), berhenti saat dialog/menu terbuka | `src/App.jsx`, `src/hooks/useLenisPause.js` |
| Garis progres | Garis kuning di paling atas mengikuti posisi baca | `src/features/layout/ScrollProgress.jsx` |
| Navigasi aktif | Menu menyorot section yang sedang dibaca; di bawah 1280 px jadi menu samping | `src/features/layout/SiteNav.jsx` |
| Kurangi gerak | Partikel, paralaks, pin, marquee, dan animasi otomatis mati | `MotionConfig` di `src/App.jsx` + cek `useReducedMotion()` di tiap komponen |
