// =====================================================================
// SEMUA TEKS & DATA PRODUK ADA DI FILE INI.
// Ubah teks di sini, tampilan ikut berubah. Jangan tulis harga:
// harga belum diketahui, jadi semua ajakan diarahkan ke WhatsApp.
// Klaim harus jujur (sesuai label). Dilarang klaim kesehatan / "No. 1".
// Judul berhuruf Anak Cakep: tulis KAPITAL dan pendek.
// =====================================================================

export const contact = {
  whatsapp: {
    number: '6281399101451', // format internasional tanpa "+"
    display: '+62 813-9910-1451',
    defaultMessage: 'Halo BoomBoo! Saya mau tanya harga dan cara pesan sambal BoomBoo. Terima kasih.',
  },
  instagram: { handle: '@boomboo.sambal', url: 'https://www.instagram.com/boomboo.sambal' },
  tiktok: { handle: '@boomboo.sambal', url: 'https://www.tiktok.com/@boomboo.sambal' },
}

// Urutan menu = urutan section di halaman
export const nav = [
  { id: 'rak', label: 'Produk' },
  { id: 'level', label: 'Level Pedas' },
  { id: 'cumi', label: 'Seri Cumi' },
  { id: 'abon', label: 'Seri Abon' },
  { id: 'chili-oil', label: 'Chili Oil' },
  { id: 'racik', label: 'Racik Piring' },
  { id: 'kuis', label: 'Kuis' },
  { id: 'galeri', label: 'Galeri' },
  { id: 'stiker', label: 'Studio Stiker' },
]
export const navCta = { id: 'pesan', label: 'Pesan' }

// ---------------------------------------------------------------------
// PRODUK (11 varian). image/reveal = nama gambar di src/content/images.js
// netto: null = belum ada data resmi, baris netto disembunyikan.
// ---------------------------------------------------------------------
export const series = [
  { id: 'semua', label: 'Semua' },
  { id: 'cumi', label: 'Cumi' },
  { id: 'teri', label: 'Teri' },
  { id: 'daun-jeruk', label: 'Daun Jeruk' },
  { id: 'sachet', label: 'Sachet' },
  { id: 'cakalang', label: 'Cakalang' },
  { id: 'chili-oil', label: 'Chili Oil' },
  { id: 'abon', label: 'Abon' },
]

export const products = [
  {
    id: 'cumi-2',
    series: 'cumi',
    name: 'Sambal Cumi Daun Jeruk',
    level: 2,
    levelText: 'Level 2 · Pedas Gurih',
    netto: '110 g',
    pack: 'Jar',
    image: 'produk-cumi-level-2',
    reveal: { closed: 'buka-cumi-level-2-tutup', open: 'buka-cumi-level-2-buka' },
    pairing: ['Nasi hangat', 'Telur ceplok'],
    desc: 'Sambal cumi dengan aroma daun jeruk, gurih dan bikin nagih.',
  },
  {
    id: 'cumi-4',
    series: 'cumi',
    name: 'Sambal Cumi Daun Jeruk',
    level: 4,
    levelText: 'Level 4 · Extra Pedas',
    netto: '110 g',
    pack: 'Jar',
    image: 'produk-cumi-level-4',
    reveal: { closed: 'buka-cumi-level-4-tutup', open: 'buka-cumi-level-4-buka' },
    pairing: ['Nasi hangat', 'Mie'],
    desc: 'Versi extra pedas. Cuminya kerasa, pedasnya nendang.',
  },
  {
    id: 'teri-2',
    series: 'teri',
    name: 'Sambal Ikan Teri Daun Jeruk',
    level: 2,
    levelText: 'Level 2',
    netto: null,
    pack: 'Jar',
    image: 'produk-teri-level-2',
    pairing: ['Nasi hangat', 'Telur'],
    desc: 'Sambal ikan teri dengan aroma daun jeruk. Teman nasi yang setia.',
  },
  {
    id: 'teri-4',
    series: 'teri',
    name: 'Sambal Ikan Teri Daun Jeruk',
    level: 4,
    levelText: 'Level 4',
    netto: null,
    pack: 'Jar',
    image: 'produk-teri-level-4',
    reveal: { closed: 'buka-teri-level-4-tutup', open: 'buka-teri-level-4-buka' },
    pairing: ['Nasi hangat', 'Mie'],
    desc: 'Sambal ikan teri daun jeruk, versi lebih pedas.',
  },
  {
    id: 'daun-jeruk-2',
    series: 'daun-jeruk',
    name: 'Sambal Daun Jeruk',
    level: 2,
    levelText: 'Level 2',
    netto: null,
    pack: 'Jar',
    image: 'produk-daun-jeruk-level-2',
    pairing: ['Telur', 'Nasi hangat'],
    desc: 'Sambal dengan aroma daun jeruk yang harum.',
  },
  {
    id: 'daun-jeruk-4',
    series: 'daun-jeruk',
    name: 'Sambal Daun Jeruk',
    level: 4,
    levelText: 'Level 4',
    netto: null,
    pack: 'Jar',
    image: 'produk-daun-jeruk-level-4',
    pairing: ['Telur', 'Mie'],
    desc: 'Sambal daun jeruk, versi lebih pedas.',
  },
  {
    id: 'sachet-2',
    series: 'sachet',
    name: 'Sambal Daun Jeruk Sachet',
    level: 2,
    levelText: 'Level 2',
    netto: null,
    pack: 'Box isi sachet',
    image: 'produk-sachet-level-2',
    pairing: ['Bekal', 'Mie'],
    desc: 'Sambal daun jeruk dalam sachet, gampang dibawa ke mana-mana.',
  },
  {
    id: 'sachet-4',
    series: 'sachet',
    name: 'Sambal Daun Jeruk Sachet',
    level: 4,
    levelText: 'Level 4',
    netto: null,
    pack: 'Box isi sachet',
    image: 'produk-sachet-level-4',
    pairing: ['Bekal', 'Nasi hangat'],
    desc: 'Sachet sambal daun jeruk, versi lebih pedas.',
  },
  {
    id: 'cakalang-2',
    series: 'cakalang',
    name: 'Sambal Ikan Cakalang Daun Jeruk',
    level: 2,
    levelText: 'Level 2',
    netto: null,
    pack: 'Jar',
    image: 'produk-cakalang-level-2',
    pairing: ['Nasi hangat', 'Bubur'],
    desc: 'Sambal ikan cakalang dengan aroma daun jeruk, gurih dan bikin nagih.',
  },
  {
    id: 'chili-oil',
    series: 'chili-oil',
    name: 'Sesame Garlic Chili Oil',
    level: null,
    levelText: null,
    netto: '120 g',
    pack: 'Jar',
    image: 'produk-chili-oil',
    pairing: ['Mie', 'Telur', 'Nasi hangat'],
    desc: 'Minyak cabai dengan wijen dan bawang putih.',
  },
  {
    id: 'abon',
    series: 'abon',
    name: 'Abon Ikan Tuna',
    level: null,
    levelText: 'Rasa Manis Pedas',
    netto: '100 g',
    pack: 'Pouch',
    image: 'produk-abon-tuna',
    pairing: ['Nasi kuning', 'Bubur ayam', 'Roti bakar'],
    desc: 'Abon dari ikan tuna asli, rasa manis pedas. Sea-riously Good Tuna Floss.',
  },
]

export const productById = Object.fromEntries(products.map((p) => [p.id, p]))
export const seriesLabel = Object.fromEntries(series.map((s) => [s.id, s.label]))

// ---------------------------------------------------------------------
// SECTION
// ---------------------------------------------------------------------
export const hero = {
  eyebrow: 'Halo, Boombers!',
  title: ['Bumbu yang', 'meledak rasanya'],
  text: 'Sambal dan lauk kemasan yang gurih, nagih, dan terbuat dari bahan segar.',
  hintMouse: 'Klik di mana saja buat BOOM. Tahan lebih lama, ledakannya makin besar.',
  hintTouch: 'Ketuk di mana saja buat BOOM. Tahan lebih lama, ledakannya makin besar.',
  button: 'Tekan untuk BOOM',
  ctaPrimary: 'Lihat rak produk',
  ctaSecondary: 'Tanya harga via WhatsApp',
  counter: 'BOOM ke-',
  reducedNote: 'Animasi dimatikan sesuai pengaturan perangkatmu.',
}

export const marquee = {
  rowOne: ['Gurih', 'Nagih'],
  rowTwo: ['Terbuat dari bahan segar'],
}

export const rak = {
  title: 'Rak produk',
  intro: 'Sebelas varian, dari cumi sampai abon. Geser raknya, lalu ketuk produknya buat lihat detail.',
  filterLabel: 'Saring berdasarkan seri',
  prev: 'Produk sebelumnya',
  next: 'Produk berikutnya',
  dragHint: 'Seret raknya ke kiri atau kanan',
  swipeHint: 'Geser raknya ke kiri atau kanan',
  seeDetail: 'Lihat detail',
}

export const detail = {
  netto: 'Netto',
  pack: 'Kemasan',
  level: 'Level',
  flavor: 'Rasa',
  pairing: 'Cocok buat',
  cta: 'Tanya harga via WhatsApp',
  ctaNote: 'Harga dan stok dijawab langsung oleh tim BoomBoo.',
  reveal: 'Buka tutupnya',
  revealHint: 'Geser garisnya buat membuka tutup jar.',
  revealClosed: 'Tertutup',
  revealOpen: 'Terbuka',
}

export const level = {
  title: 'Berani level berapa?',
  intro: 'Pilih serinya, lalu geser tombolnya. Makin ke kanan, makin panas.',
  series: ['cumi', 'teri', 'daun-jeruk', 'sachet'],
  seriesLabel: 'Pilih seri',
  switchLabel: 'Level pedas',
  l2: {
    title: 'Level 2',
    text: 'Pedasnya pas, gurihnya bikin nagih. Cocok buat kenalan.',
  },
  l4: {
    title: 'Level 4, berani coba?',
    text: 'Pedasnya naik dua tingkat. Buat Boombers yang suka tantangan, siapin nasi tambahan.',
  },
  seeDetail: 'Lihat detail',
}

export const cumi = {
  eyebrow: 'Seri 01 · Cumi',
  titleTop: 'Sambal cumi',
  titleBottom: 'daun jeruk',
  tagline: 'Cuminya kerasa, pedasnya nendang!',
  text: 'Cumi asli yang terasa di setiap suapan, ditemani aroma daun jeruk. Ada dua level, netto 110 g per jar.',
  hintMouse: 'Gerakkan kursor, Si Cumi ikut berenang.',
  hintTouch: 'Ketuk lautnya, Si Cumi berenang ke sana.',
  buttons: [
    { product: 'cumi-2', label: 'Level 2 · Pedas Gurih' },
    { product: 'cumi-4', label: 'Level 4 · Extra Pedas' },
  ],
}

export const abon = {
  eyebrow: 'Seri 02 · Abon Tuna',
  lead: 'Abon dari ikan tuna asli dengan rasa manis pedas. Netto 100 g dalam pouch.',
  waysTitle: 'Cara menikmati',
  ways: [
    { id: 'nasi', label: 'Teman nasi', icon: 'ikon-nasi', image: 'abon-nasi-kuning', caption: 'Tabur di atas nasi kuning.' },
    { id: 'roti', label: 'Isian roti', icon: 'ikon-roti-isi', image: 'abon-roti', caption: 'Selipkan di roti bakar mentega.' },
    { id: 'campur', label: 'Campur', icon: 'ikon-campur', image: 'abon-bubur', caption: 'Aduk ke bubur ayam hangat.' },
    { id: 'siap', label: 'Siap santap', icon: 'ikon-siap-santap', image: 'abon-isi', caption: 'Langsung santap dari pouch.' },
  ],
  hintMouse: 'Arahkan kursor ke pouch, dia ikut miring.',
  hintTouch: 'Geser pouch ke kiri atau kanan buat memutarnya.',
  tunaLabel: 'Si Tuna Koki melambai. Ketuk buat dadah lagi.',
  cta: 'Tanya harga via WhatsApp',
}

export const chiliOil = {
  eyebrow: 'Sorotan',
  title: ['Sesame garlic', 'chili oil'],
  netto: 'Netto 120 g',
  text: 'Minyak cabai dengan wijen dan bawang putih. Siram di mie, telur, atau nasi hangat.',
  hint: 'Ketuk di mana saja buat menabur cabai dan wijen.',
  clear: 'Bersihkan taburan',
  cta: 'Tanya harga via WhatsApp',
}

export const racik = {
  title: 'Racik piringmu',
  intro: 'Pilih dasar makanan dan BoomBoo-nya, piringnya kami siapkan.',
  stepBase: '1. Pilih dasarnya',
  stepProduct: '2. Pilih BoomBoo-nya',
  empty: 'Piring masih kosong. Pilih dasarnya dulu, ya.',
  waitProduct: 'Tinggal pilih BoomBoo-nya.',
  bases: [
    { id: 'nasi', label: 'Nasi', icon: '/brand/ikon-nasi-oranye.svg', line: 'Nasi hangat polos langsung naik kelas.' },
    { id: 'mie', label: 'Mie', icon: 'mie', line: 'Mie goreng atau rebus, tinggal aduk.' },
    { id: 'roti', label: 'Roti', icon: '/brand/ikon-roti-isi-oranye.svg', line: 'Roti bakar mentega, oles tipis di atasnya.' },
    { id: 'bubur', label: 'Bubur', icon: '/brand/ikon-campur-oranye.svg', line: 'Bubur hangat, taruh sesendok di atasnya.' },
    { id: 'telur', label: 'Telur', icon: 'telur', line: 'Telur ceplok, siram di atasnya.' },
  ],
  productLines: {
    cumi: 'Cuminya kerasa di tiap suapan.',
    teri: 'Teri gurihnya bikin nambah nasi.',
    'daun-jeruk': 'Aroma daun jeruknya bikin segar.',
    sachet: 'Sachet-nya gampang dibawa ke mana-mana.',
    cakalang: 'Ikan cakalangnya gurih, bikin nagih.',
    'chili-oil': 'Wijen dan bawang putihnya bikin harum.',
    abon: 'Abon tunanya manis pedas, tabur sesukamu.',
  },
  level4: 'Level 4, berani coba?',
  cta: 'Tanya harga via WhatsApp',
}

export const quiz = {
  title: 'Kamu Boombers tipe apa?',
  intro: 'Empat pertanyaan singkat. Jawab jujur, nanti kami kasih rekomendasi.',
  start: 'Mulai kuis',
  progress: (n, total) => `Pertanyaan ${n} dari ${total}`,
  back: 'Kembali',
  questions: [
    {
      id: 'waktu',
      question: 'Kapan paling sering makan pakai sambal?',
      answers: [
        { label: 'Sarapan', score: { abon: 2, 'chili-oil': 1 } },
        { label: 'Makan siang di luar', score: { sachet: 2, 'daun-jeruk': 1 } },
        { label: 'Makan malam di rumah', score: { cumi: 2, cakalang: 1 } },
        { label: 'Tengah malam', score: { 'chili-oil': 2, teri: 1 } },
      ],
    },
    {
      id: 'pedas',
      question: 'Pedas buat kamu itu...',
      answers: [
        { label: 'Secukupnya aja', score: { level: -2, 'daun-jeruk': 1, abon: 1 } },
        { label: 'Makin nendang makin seru', score: { level: 2, cumi: 1, teri: 1 } },
        { label: 'Yang penting gurih', score: { level: -1, cakalang: 2, teri: 1 } },
        { label: 'Harum dulu, pedas belakangan', score: { 'chili-oil': 2, 'daun-jeruk': 1 } },
      ],
    },
    {
      id: 'lauk',
      question: 'Lauk laut favoritmu?',
      answers: [
        { label: 'Cumi', score: { cumi: 3 } },
        { label: 'Teri', score: { teri: 3 } },
        { label: 'Cakalang', score: { cakalang: 3 } },
        { label: 'Tuna', score: { abon: 3 } },
        { label: 'Nggak harus ikan', score: { 'daun-jeruk': 2, 'chili-oil': 1, sachet: 1 } },
      ],
    },
    {
      id: 'teman',
      question: 'Biasanya dimakan bareng apa?',
      answers: [
        { label: 'Nasi hangat', score: { cumi: 1, teri: 1, cakalang: 1, 'daun-jeruk': 1 } },
        { label: 'Mie', score: { 'chili-oil': 2, teri: 1 } },
        { label: 'Roti', score: { abon: 2 } },
        { label: 'Bekal kotak makan', score: { sachet: 3 } },
      ],
    },
  ],
  // Urutan ini juga dipakai saat nilai seri sama besar
  results: {
    cumi: { title: 'Boombers penjelajah laut', text: 'Kamu suka rasa yang jelas dan berani. Cuminya kerasa, pedasnya nendang.' },
    teri: { title: 'Boombers setia nasi', text: 'Asal ada nasi hangat dan teri gurih, harimu aman.' },
    abon: { title: 'Boombers sarapan', text: 'Pagimu butuh yang manis pedas. Tabur abon tuna di roti atau nasi.' },
    'chili-oil': { title: 'Boombers tukang siram', text: 'Mie, telur, nasi, semuanya kamu siram. Wijen dan bawang putihnya bikin harum.' },
    cakalang: { title: 'Boombers lauk rumahan', text: 'Gurih dulu, baru pedas. Ikan cakalang jadi teman makan andalanmu.' },
    'daun-jeruk': { title: 'Boombers klasik', text: 'Kamu suka yang harum dan sederhana. Aroma daun jeruknya langsung naik.' },
    sachet: { title: 'Boombers praktis', text: 'Selalu siap di mana saja. Sachet masuk tas, makan siang jadi seru.' },
  },
  resultEyebrow: 'Hasil kuismu',
  recommend: 'Rekomendasi buat kamu',
  copy: 'Salin hasil',
  copied: 'Hasil tersalin!',
  copyFail: 'Gagal menyalin. Coba tahan teksnya lalu salin manual.',
  restart: 'Ulangi kuis',
  shareText: (title, productName) =>
    `Aku ${title}! Rekomendasi BoomBoo buatku: ${productName}. Kamu Boombers tipe apa? @boomboo.sambal`,
}

export const galeri = {
  title: 'Galeri kursi merah',
  intro: 'Gaya studio kursi merah dari feed BoomBoo. Ketuk fotonya buat lihat lebih besar.',
  items: [
    { image: 'galeri-cumi-level-2-dan-4', caption: 'Sambal Cumi Daun Jeruk Level 2 dan Level 4' },
    { image: 'galeri-teri-level-2-dan-4', caption: 'Sambal Ikan Teri Daun Jeruk Level 2 dan Level 4' },
    { image: 'galeri-daun-jeruk-level-2-dan-4', caption: 'Sambal Daun Jeruk Level 2 dan Level 4' },
    { image: 'galeri-cakalang-level-2', caption: 'Sambal Ikan Cakalang Daun Jeruk Level 2' },
    { image: 'galeri-sachet-tumpuk', caption: 'Sambal Daun Jeruk Sachet Level 2 dan Level 4' },
    { image: 'galeri-daun-jeruk-kursi', caption: 'Sambal Daun Jeruk di kursi merah' },
    { image: 'galeri-sachet-lebar', caption: 'Box dan sachet Sambal Daun Jeruk' },
    { image: 'galeri-cakalang-kursi', caption: 'Sambal Ikan Cakalang Daun Jeruk di kursi merah' },
  ],
  open: (caption) => `Buka foto: ${caption}`,
  prev: 'Foto sebelumnya',
  next: 'Foto berikutnya',
  close: 'Tutup galeri',
  counter: (n, total) => `${n} dari ${total}`,
  swipeHint: 'Geser fotonya atau pakai tombol panah.',
}

export const stiker = {
  title: 'Studio stiker Boombers',
  intro: 'Tempel stiker BoomBoo di fotomu, atur posisinya, lalu simpan jadi gambar PNG.',
  privacy: 'Fotomu tidak dikirim ke mana pun. Semua diproses di perangkatmu sendiri.',
  stepPhoto: '1. Pilih foto',
  upload: 'Unggah foto dari perangkat',
  defaultsLabel: 'Atau pakai foto BoomBoo:',
  defaults: [
    { image: 'produk-cumi-level-4', label: 'Sambal Cumi Level 4' },
    { image: 'galeri-cumi-level-2-dan-4', label: 'Kursi merah' },
    { image: 'abon-nasi-kuning', label: 'Abon di nasi kuning' },
    { image: 'chili-oil-pink', label: 'Chili oil' },
  ],
  stepSticker: '2. Tambah stiker',
  stepEdit: '3. Atur stiker',
  stepSave: '4. Simpan',
  rules: 'Aturan BoomBoo: 1 maskot per foto, maksimal 2 cabai dan 3 percikan.',
  mascotSwap: 'Satu maskot per foto, jadi maskot lama diganti.',
  limitCabai: 'Cabai sudah 2, itu batas maksimalnya.',
  limitPercikan: 'Percikan sudah 3, itu batas maksimalnya.',
  noSelection: 'Ketuk stiker di foto untuk memilihnya.',
  editHelp: 'Seret stiker untuk memindah. Tarik bulatan di pojok untuk memutar dan mengubah ukuran. Di HP, pakai dua jari.',
  keyboardHelp: 'Keyboard: panah = geser, + / - = ukuran, Q / E = putar, Delete = hapus.',
  bigger: 'Perbesar',
  smaller: 'Perkecil',
  rotateLeft: 'Putar kiri',
  rotateRight: 'Putar kanan',
  remove: 'Hapus stiker',
  clearAll: 'Hapus semua stiker',
  download: 'Unduh PNG',
  downloading: 'Menyiapkan gambar...',
  downloaded: 'Gambar tersimpan!',
  downloadFail: 'Gagal membuat gambar. Coba foto lain.',
  stickers: [
    { id: 'cabai', label: 'Cabai', src: '/brand/cabai-boomred.svg', raster: '/brand/raster/cabai-boomred.png', w: 0.13, ratio: 648 / 904, limit: 2 },
    { id: 'percikan', label: 'Percikan', src: '/brand/percikan-boomred.svg', raster: '/brand/raster/percikan-boomred.png', w: 0.17, ratio: 976 / 896, limit: 3 },
    { id: 'cumi', label: 'Si Cumi', src: '/brand/maskot-cumi-merah.svg', raster: '/brand/raster/maskot-cumi-merah.png', w: 0.36, ratio: 188 / 276, mascot: true },
    { id: 'tuna', label: 'Si Tuna Koki', src: '/brand/maskot-tuna-koki.svg', raster: '/brand/raster/maskot-tuna-koki.png', w: 0.34, ratio: 437 / 747, mascot: true },
    // pill: font = ukuran huruf dalam persen lebar foto
    { id: 'pill-gurih', label: 'Gurih ✱ Nagih', pill: { words: ['GURIH', 'NAGIH'], bg: '#F3DB9F', fg: '#3D1F12', font: 5.6 } },
    { id: 'pill-level', label: 'Level 4, berani coba?', pill: { words: ['LEVEL 4, BERANI COBA?'], bg: '#E43222', fg: '#F8F4EA', font: 4.4 } },
  ],
}

export const footer = {
  title: 'Yuk, pesan!',
  text: 'Harga dan stok kami jawab langsung lewat WhatsApp. Sapa juga kami di Instagram dan TikTok.',
  whatsapp: 'Chat WhatsApp',
  instagram: 'Instagram',
  tiktok: 'TikTok',
  egg: 'Psst, coba ketik B, O, O, M di keyboard.',
  eggFound: 'BOOM! Kamu nemu rahasia Boombers.',
  thanks: 'Terima kasih, Boombers!',
  copyright: '© 2026 BoomBoo. Gurih, nagih, terbuat dari bahan segar.',
}
