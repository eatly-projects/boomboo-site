#!/usr/bin/env python3
"""
Membuat ulang TURUNAN WEB aset BOOMBOO dari rumah aset tunggal C:\\projects\\boomboo-aset\\.

Keputusan Lutfi 14 Des 2026: semua aset BOOMBOO hanya disimpan dan diambil dari
C:\\projects\\boomboo-aset\\. Folder public/images, public/brand, public/fonts di repo ini
hanya berisi TURUNAN untuk web. Jangan edit / tambah berkas di sana dengan tangan:
ubah daftar di skrip ini lalu jalankan ulang.

Yang dikerjakan:
1. Foto terpilih -> WebP ~800 px dan ~1600 px di sisi panjang (tidak pernah upscale, EXIF dibuang).
   Hasil: public/images/<nama>-<sisi-panjang>.webp
2. Peta ukuran gambar -> src/content/images.js (dibuat otomatis, jangan diedit manual).
3. Logo, maskot, ikon, elemen seri (SVG master) -> public/brand/
   + PNG kecil untuk canvas (stiker & partikel) -> public/brand/raster/
4. Font -> public/fonts/*.woff (dipangkas ke huruf Latin supaya ringan).

Cara pakai (dari folder project):
    npm run aset
    python scripts/prepare_assets.py --aset "D:/salinan/boomboo-aset"
    python scripts/prepare_assets.py --cek      # hanya cek sumber ada, tidak menulis apa pun

Sumber:
    K:<jalur>  = <boomboo-aset>/brand/kit-resmi/<jalur>   (kit brand resmi, isi aset-boomboo.zip)
    S:<jalur>  = <boomboo-aset>/<jalur>                   (foto-produk/..., brand/...)
Berkas di boomboo-aset hanya DIBACA, tidak pernah diubah.

Gambar web yang TIDAK punya asli di boomboo-aset (daftar TANPA_ASLI di bawah, kebanyakan
buatan AI) tidak dibuat ulang: berkas WebP lamanya dibiarkan dan entrinya di images.js
dipertahankan, dengan peringatan. Jangan menambah sumber baru dari luar boomboo-aset.

Butuh: Pillow, fontTools, numpy. Opsional: PyMuPDF (untuk merender SVG Si Cumi ke PNG).
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import sys
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT_IMG = ROOT / "public" / "images"
OUT_BRAND = ROOT / "public" / "brand"
OUT_RASTER = OUT_BRAND / "raster"
OUT_FONT = ROOT / "public" / "fonts"
OUT_MAP = ROOT / "src" / "content" / "images.js"

DEFAULT_ASET = Path(os.environ.get("BOOMBOO_ASET", r"C:\projects\boomboo-aset"))
TARGETS = (800, 1600)  # sisi panjang

# --------------------------------------------------------------------------------------
# Daftar foto. (nama-output, sumber)
# --------------------------------------------------------------------------------------
FOTO = [
    # 11 foto katalog varian (latar merah, ~880 px) dari kit resmi
    ("produk-cumi-level-2", "K:07-foto-produk/semua-produk/cumi-level-2.jpg"),
    ("produk-cumi-level-4", "K:07-foto-produk/semua-produk/cumi-level-4.jpg"),
    ("produk-teri-level-2", "K:07-foto-produk/semua-produk/teri-level-2.jpg"),
    ("produk-teri-level-4", "K:07-foto-produk/semua-produk/teri-level-4.jpg"),
    ("produk-daun-jeruk-level-2", "K:07-foto-produk/semua-produk/daun-jeruk-level-2.jpg"),
    ("produk-daun-jeruk-level-4", "K:07-foto-produk/semua-produk/daun-jeruk-level-4.jpg"),
    ("produk-sachet-level-2", "K:07-foto-produk/semua-produk/sachet-daun-jeruk-level-2.jpg"),
    ("produk-sachet-level-4", "K:07-foto-produk/semua-produk/sachet-daun-jeruk-level-4.jpg"),
    ("produk-cakalang-level-2", "K:07-foto-produk/semua-produk/cakalang-level-2.jpg"),
    ("produk-chili-oil", "K:07-foto-produk/semua-produk/chili-oil.jpg"),
    ("produk-abon-tuna", "K:07-foto-produk/semua-produk/abon-ikan-tuna.jpg"),
    # Foto makanan Abon (resolusi lebih besar dari folder resmi 07-foto-produk/abon)
    ("abon-nasi-kuning", "K:07-foto-produk/abon/nasi-kuning.jpg"),
    ("abon-roti", "K:07-foto-produk/abon/roti-teh.jpg"),
    ("abon-bubur", "K:07-foto-produk/abon/bubur.jpg"),
    ("abon-isi", "K:07-foto-produk/abon/abon-tuna-piring-kayu-2.jpg"),
]

# Foto potong (latar transparan) untuk hero, abon, dan chili oil.
CUTOUT = [
    ("cutout-chili-oil", "S:foto-produk/siap-desain/chili-oil-jar.png"),
    ("cutout-abon-pouch", "S:foto-produk/siap-desain/abon-pouch.png"),
]

# Pasangan foto "Buka tutupnya" (tutup = katalog, buka = foto jar terbuka).
# cx, cy = titik tengah label jar (pecahan lebar/tinggi foto), jw = lebar jar (pecahan lebar foto).
# Kalau sumbernya PNG transparan (potongan), posisi jar dihitung otomatis dari bentuk potongannya
# dan latarnya diisi warna latar foto "tutup" pasangannya (fill_from).
# Semua dipotong persegi dengan jar selebar 62% bingkai supaya kedua foto sejajar.
REVEAL = [
    ("buka-cumi-level-2-tutup", "K:07-foto-produk/semua-produk/cumi-level-2.jpg", {"cx": 0.51, "cy": 0.585, "jw": 0.48}),
    ("buka-cumi-level-2-buka", "S:foto-produk/siap-desain/cumi-level-2-terbuka-hd.png", {"cx": 0.50, "cy": 0.655, "jw": 0.64, "fill_from": "buka-cumi-level-2-tutup"}),
    ("buka-teri-level-4-tutup", "K:07-foto-produk/semua-produk/teri-level-4.jpg", {"cx": 0.515, "cy": 0.615, "jw": 0.57}),
    # Foto asli jar Teri Lv 4 terbuka (dulu _bahan/produk boomboo/foto terbuka/a7fba84c-..._resize.jpg)
    ("buka-teri-level-4-buka", "S:foto-produk/sambal-teri-jar-lv4/sambal-teri-jar-lv4-terbuka-bg-putih-03.jpg", {"cx": 0.495, "cy": 0.70, "jw": 0.65}),
    # buka-cumi-level-4-tutup tetap dibuat walau pasangan "buka"-nya tanpa asli (lihat TANPA_ASLI)
    ("buka-cumi-level-4-tutup", "K:07-foto-produk/semua-produk/cumi-level-4.jpg", {"cx": 0.495, "cy": 0.585, "jw": 0.53}),
]
REVEAL_JAR = 0.62  # lebar jar terhadap sisi bingkai
REVEAL_LABEL_Y = 0.62  # posisi tengah label di bingkai (dari atas)
REVEAL_LABEL_DARI_DASAR = 0.435  # tengah label ada 0,435 x lebar jar di atas dasar jar

# Gambar web yang TIDAK punya asli di boomboo-aset. Tidak dibuat ulang; WebP lama dibiarkan.
# Semuanya buatan AI atau ragu (salinannya dicatat di boomboo-aset/ragu-jangan-dipakai/).
# Aturan Lutfi: foto buatan AI tidak dipakai -> section yang memakainya perlu diganti foto asli.
TANPA_ASLI = {
    "galeri-cumi-level-2-dan-4": "Higgsfield (hf_20260918_041733)",
    "galeri-teri-level-2-dan-4": "Higgsfield (hf_20260918_050128)",
    "galeri-daun-jeruk-level-2-dan-4": "Higgsfield (hf_20260918_050722)",
    "galeri-daun-jeruk-kursi": "Higgsfield (hf_20260918_050959)",
    "galeri-cakalang-level-2": "Higgsfield (hf_20260918_071135)",
    "galeri-sachet-tumpuk": "Higgsfield (hf_20260918_075035)",
    "galeri-sachet-lebar": "Higgsfield (hf_20260918_080128)",
    "galeri-cakalang-kursi": "Higgsfield (hf_20260918_083048)",
    "chili-oil-pink": "Google Generative (C2PA trainedAlgorithmicMedia), BOOMBOO_chili_oil_jar_2K_20261019134058.jpg",
    "cutout-cumi-level-4-terbuka": "ragu: 'Cumi Level 4 - angle 1.png' (seri angle 2-4 buatan AI)",
    "buka-cumi-level-4-buka": "ragu: 'Cumi Level 4 - angle 1.png' (seri angle 2-4 buatan AI)",
}

# SVG master yang disalin apa adanya ke public/brand/  (jalur di dalam kit resmi)
BRAND_SVG = [
    ("01-logo/boomboo-logo-boomred.svg", "logo-boomred.svg"),
    ("01-logo/boomboo-logo-putih.svg", "logo-putih.svg"),
    ("01-logo/boomboo-logo-krem.svg", "logo-krem.svg"),
    ("01-logo/logotype-fish-floss/fish-floss-oranye-abon.svg", "fish-floss-oranye-abon.svg"),
    ("02-ikon/cabai-brandbook-boomred.svg", "cabai-boomred.svg"),
    ("02-ikon/percikan-brandbook-boomred.svg", "percikan-boomred.svg"),
    ("02-ikon/abon-cara-menikmati/ikon-nasi-oranye.svg", "ikon-nasi-oranye.svg"),
    ("02-ikon/abon-cara-menikmati/ikon-nasi-krem.svg", "ikon-nasi-krem.svg"),
    ("02-ikon/abon-cara-menikmati/ikon-roti-isi-oranye.svg", "ikon-roti-isi-oranye.svg"),
    ("02-ikon/abon-cara-menikmati/ikon-roti-isi-krem.svg", "ikon-roti-isi-krem.svg"),
    ("02-ikon/abon-cara-menikmati/ikon-campur-oranye.svg", "ikon-campur-oranye.svg"),
    ("02-ikon/abon-cara-menikmati/ikon-campur-krem.svg", "ikon-campur-krem.svg"),
    ("02-ikon/abon-cara-menikmati/ikon-siap-santap-oranye.svg", "ikon-siap-santap-oranye.svg"),
    ("02-ikon/abon-cara-menikmati/ikon-siap-santap-krem.svg", "ikon-siap-santap-krem.svg"),
    ("03-maskot-ilustrasi/cumi/karakter-cumi-merah.svg", "maskot-cumi-merah.svg"),
    ("03-maskot-ilustrasi/abon/maskot-tuna-koki.svg", "maskot-tuna-koki.svg"),
    ("04-elemen-seri/abon/judul-abon-ikan-tuna.svg", "abon-judul.svg"),
    ("04-elemen-seri/abon/pita-rasa-manis-pedas.svg", "abon-pita-rasa.svg"),
    ("04-elemen-seri/abon/klaim-dari-ikan-tuna-asli.svg", "abon-klaim.svg"),
    ("04-elemen-seri/abon/tagline-sea-riously.svg", "abon-tagline.svg"),
    ("04-elemen-seri/abon/pola-tuna-sketsa-tile.svg", "abon-pola-tuna.svg"),
]
POLA_PNG = "K:04-elemen-seri/abon/pola-tuna-sketsa-tile.png"

# PNG kecil untuk canvas. (sumber, nama, tinggi atau lebar target)
RASTER = [
    ("K:02-ikon/cabai-brandbook-boomred.png", "cabai-boomred.png", {"h": 240}),
    ("K:02-ikon/percikan-brandbook-boomred.png", "percikan-boomred.png", {"h": 240}),
    ("K:03-maskot-ilustrasi/abon/maskot-tuna-koki.png", "maskot-tuna-koki.png", {"h": 900}),
    ("K:01-logo/boomboo-logo-putih.png", "logo-putih.png", {"w": 800}),
    ("SVG:03-maskot-ilustrasi/cumi/karakter-cumi-merah.svg", "maskot-cumi-merah.png", {"h": 900}),
]

# Font: (sumber di kit resmi, nama-output)
FONTS = [
    ("05-font/core/Anak Cakep.otf", "anak-cakep.woff"),
    ("05-font/core/NimbusSans-Regular.otf", "nimbus-sans-regular.woff"),
    ("05-font/core/NimbusSans-Bold.otf", "nimbus-sans-bold.woff"),
    ("05-font/abon/Comicy.otf", "comicy.woff"),
    ("05-font/abon/Bear Days.otf", "bear-days.woff"),
    ("05-font/abon/Inter/static/Inter_18pt-Regular.ttf", "inter-regular.woff"),
    ("05-font/abon/Inter/static/Inter_18pt-SemiBold.ttf", "inter-semibold.woff"),
]
FONT_LISENSI = ("05-font/abon/Inter/OFL.txt", "inter-OFL.txt")
FONT_UNICODES = (
    list(range(0x20, 0x7F))
    + list(range(0xA0, 0x100))
    + list(range(0x2010, 0x2028))
    + list(range(0x2030, 0x203B))
    + [0x20AC, 0x2122, 0x2212, 0x2731, 0x00D7]
)


# --------------------------------------------------------------------------------------
def log(msg: str) -> None:
    print(msg, flush=True)


class Sumber:
    def __init__(self, aset: Path):
        self.aset = aset
        self.kit = aset / "brand" / "kit-resmi"

    def path(self, spec: str) -> Path:
        prefix, rel = spec.split(":", 1)
        if prefix in ("K", "SVG"):
            return self.kit / rel
        if prefix == "S":
            return self.aset / rel
        raise ValueError(f"Awalan sumber tidak dikenal: {spec}")


def semua_sumber(src: Sumber) -> list[tuple[str, Path]]:
    out = [(n, src.path(s)) for n, s in FOTO]
    out += [(n, src.path(s)) for n, s in CUTOUT]
    out += [(n, src.path(s)) for n, s, _ in REVEAL]
    out += [(n, src.kit / rel) for rel, n in BRAND_SVG]
    out += [("abon-pola-tuna.webp", src.path(POLA_PNG))]
    out += [(n, src.path(s)) for s, n, _ in RASTER]
    out += [(n, src.kit / rel) for rel, n in FONTS]
    out += [(FONT_LISENSI[1], src.kit / FONT_LISENSI[0])]
    return out


def load(path: Path) -> Image.Image:
    im = Image.open(path)
    im = ImageOps.exif_transpose(im)
    has_alpha = im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info)
    if has_alpha:
        im = im.convert("RGBA")
        lo, _ = im.getchannel("A").getextrema()
        if lo == 255:  # alpha penuh = sebenarnya tidak transparan
            im = im.convert("RGB")
    else:
        im = im.convert("RGB")
    return im


def hapus_turunan(name: str) -> None:
    for old in OUT_IMG.glob(f"{name}-*.webp"):
        if re.fullmatch(rf"{re.escape(name)}-\d+\.webp", old.name):
            old.unlink()


def save_variants(name: str, im: Image.Image, quality: int = 80) -> dict:
    hapus_turunan(name)
    w, h = im.size
    long_side = max(w, h)
    sizes: list[int] = []
    for t in TARGETS:
        if t < long_side:
            sizes.append(t)
        else:
            sizes.append(long_side)  # pakai ukuran asli, tidak diperbesar
            break
    sizes = sorted(set(sizes))
    entries = []
    for s in sizes:
        if s == long_side:
            out = im
        else:
            k = s / long_side
            out = im.resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS)
        dest = OUT_IMG / f"{name}-{s}.webp"
        out.save(dest, "WEBP", quality=quality, method=5)  # tanpa exif -> metadata tidak ikut
        entries.append({"w": out.width, "h": out.height, "src": f"/images/{dest.name}"})
    biggest = entries[-1]
    return {
        "width": biggest["w"],
        "height": biggest["h"],
        "src": entries[0]["src"],
        "srcSet": ", ".join(f"{e['src']} {e['w']}w" for e in entries),
        "alpha": im.mode == "RGBA",
    }


def trim_alpha(im: Image.Image, pad: int = 12) -> Image.Image:
    box = im.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
    if not box:
        return im
    l, t, r, b = box
    return im.crop((max(0, l - pad), max(0, t - pad), min(im.width, r + pad), min(im.height, b + pad)))


def border_color(im: Image.Image) -> tuple:
    """Warna tengah (median) dari tepi foto, dipakai untuk mengisi area kosong saat dipotong."""
    import numpy as np

    a = np.asarray(im.convert("RGB")).astype(int)
    edge = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
    order = np.argsort(edge.sum(1))
    r, g, b = edge[order[len(order) // 2]]
    return (int(r), int(g), int(b))


def posisi_dari_potongan(im: Image.Image) -> tuple[float, float, float]:
    """cx, cy, jw untuk PNG transparan: jar = lebar potongan, label di atas dasar jar."""
    box = im.getchannel("A").point(lambda v: 255 if v > 32 else 0).getbbox()
    l, t, r, b = box
    jw_px = r - l
    cx = (l + r) / 2 / im.width
    cy = (b - REVEAL_LABEL_DARI_DASAR * jw_px) / im.height
    return cx, cy, jw_px / im.width


def reveal_crop(im: Image.Image, cx: float, cy: float, jw: float, fill=None) -> Image.Image:
    w, h = im.size
    side = round(jw * w / REVEAL_JAR)
    left = round(cx * w - side / 2)
    top = round(cy * h - REVEAL_LABEL_Y * side)
    if im.mode == "RGBA":
        base = Image.new("RGBA", (side, side), (*(fill or (228, 50, 34)), 255))
        layer = Image.new("RGBA", (side, side), (0, 0, 0, 0))
        layer.paste(im, (-left, -top))
        base.alpha_composite(layer)
        return base.convert("RGB")
    canvas = Image.new("RGB", (side, side), fill or border_color(im))
    canvas.paste(im, (-left, -top))
    return canvas


def build_fonts(src: Sumber) -> None:
    try:
        from fontTools import subset
    except ImportError:
        sys.exit("fontTools belum terpasang. Jalankan: pip install fonttools")
    OUT_FONT.mkdir(parents=True, exist_ok=True)
    for rel, name in FONTS:
        opts = subset.Options()
        opts.flavor = "woff"
        opts.layout_features = ["*"]
        opts.name_IDs = ["*"]
        opts.notdef_outline = True
        font = subset.load_font(str(src.kit / rel), opts)
        sub = subset.Subsetter(opts)
        sub.populate(unicodes=FONT_UNICODES)
        sub.subset(font)
        subset.save_font(font, str(OUT_FONT / name), opts)
        log(f"  font {name}  {(OUT_FONT / name).stat().st_size // 1024} KB")
    lic = src.kit / FONT_LISENSI[0]
    if lic.exists():
        shutil.copyfile(lic, OUT_FONT / FONT_LISENSI[1])


def build_raster(src: Sumber) -> None:
    OUT_RASTER.mkdir(parents=True, exist_ok=True)
    for spec, name, size in RASTER:
        path = src.path(spec)
        if spec.startswith("SVG:"):
            try:
                import pymupdf
            except ImportError:
                log(f"  [lewati] {name}: PyMuPDF tidak ada, stiker memakai SVG (PNG lama dibiarkan)")
                continue
            doc = pymupdf.open(str(path))
            page = doc[0]
            zoom = size["h"] / page.rect.height
            pix = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), alpha=True)
            pix.save(str(OUT_RASTER / name))
            log(f"  raster {name} {pix.width}x{pix.height}")
            continue
        im = Image.open(path).convert("RGBA")
        k = size["h"] / im.height if "h" in size else size["w"] / im.width
        if k < 1:
            im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        im.save(OUT_RASTER / name, "PNG", optimize=True)
        log(f"  raster {name} {im.width}x{im.height}")


def baca_peta_lama() -> dict:
    if not OUT_MAP.exists():
        return {}
    text = OUT_MAP.read_text(encoding="utf-8")
    m = re.search(r"export const images = (\{.*\})\s*$", text, re.S)
    return json.loads(m.group(1)) if m else {}


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--aset", default=str(DEFAULT_ASET), help="folder boomboo-aset (default C:\\projects\\boomboo-aset)")
    ap.add_argument("--cek", action="store_true", help="hanya cek semua sumber ada, tidak menulis apa pun")
    args = ap.parse_args()

    src = Sumber(Path(args.aset))
    if not src.kit.exists():
        sys.exit(f"Kit brand resmi tidak ditemukan: {src.kit}")

    hilang = [(n, p) for n, p in semua_sumber(src) if not p.exists()]
    for n, p in hilang:
        log(f"  [HILANG] {n}: {p}")
    if args.cek:
        log(f"Cek sumber: {len(hilang)} hilang.")
        for n, why in TANPA_ASLI.items():
            log(f"  [TANPA ASLI] {n}: {why}")
        sys.exit(1 if hilang else 0)

    OUT_IMG.mkdir(parents=True, exist_ok=True)
    OUT_BRAND.mkdir(parents=True, exist_ok=True)

    lama = baca_peta_lama()
    mapping: dict[str, dict] = {}

    def pertahankan(name: str, alasan: str) -> None:
        if name in lama:
            mapping[name] = lama[name]
            log(f"  [PERTAHANKAN WebP lama] {name}: {alasan}")
        else:
            log(f"  [TIDAK ADA] {name}: {alasan}")

    log("Foto:")
    for name, spec in FOTO:
        path = src.path(spec)
        if not path.exists():
            pertahankan(name, f"sumber hilang {path}")
            continue
        mapping[name] = save_variants(name, load(path))
        log(f"  {name}  ({mapping[name]['width']}x{mapping[name]['height']})")

    log("Foto potong:")
    for name, spec in CUTOUT:
        path = src.path(spec)
        if not path.exists():
            pertahankan(name, f"sumber hilang {path}")
            continue
        im = load(path)
        if im.mode != "RGBA":
            sys.exit(f"{path} harus PNG transparan (potongan).")
        mapping[name] = save_variants(name, trim_alpha(im), quality=82)
        log(f"  {name}  ({mapping[name]['width']}x{mapping[name]['height']})")

    log("Pasangan buka-tutup:")
    fills: dict[str, tuple] = {}
    for name, spec, opt in REVEAL:
        path = src.path(spec)
        if not path.exists():
            pertahankan(name, f"sumber hilang {path}")
            continue
        im = load(path)
        cx, cy, jw = (opt["cx"], opt["cy"], opt["jw"])
        if im.mode == "RGBA":
            cx, cy, jw = posisi_dari_potongan(im)
        out = reveal_crop(im, cx, cy, jw, fills.get(opt.get("fill_from", "")))
        fills[name] = border_color(out)
        mapping[name] = save_variants(name, out)
        log(f"  {name}  ({mapping[name]['width']}x{mapping[name]['height']})")

    log("Tanpa asli di boomboo-aset (tidak dibuat ulang):")
    for name, why in TANPA_ASLI.items():
        pertahankan(name, why)

    log("Brand SVG:")
    for rel, name in BRAND_SVG:
        path = src.kit / rel
        if path.exists():
            shutil.copyfile(path, OUT_BRAND / name)
        else:
            log(f"  [lewati] {rel} tidak ada")
    pola = src.path(POLA_PNG)
    if pola.exists():  # pola sketsa tuna juga dibuat WebP ringan untuk latar CSS
        im = Image.open(pola).convert("RGBA")
        k = 800 / im.width
        im.resize((800, round(im.height * k)), Image.LANCZOS).save(OUT_BRAND / "abon-pola-tuna.webp", "WEBP", quality=85)
    log(f"  {len(BRAND_SVG)} file")

    log("Raster untuk canvas:")
    build_raster(src)

    log("Font:")
    build_fonts(src)

    # urutan kunci mengikuti peta lama supaya diff kecil
    urut = {k: mapping[k] for k in lama if k in mapping}
    urut.update({k: v for k, v in mapping.items() if k not in urut})
    body = json.dumps(urut, indent=2, ensure_ascii=False)
    OUT_MAP.write_text(
        "// DIBUAT OTOMATIS oleh scripts/prepare_assets.py (npm run aset) dari C:\\projects\\boomboo-aset\\.\n"
        "// Jangan diedit manual. width/height = ukuran terbesar (untuk rasio), srcSet = semua ukuran WebP.\n"
        f"export const images = {body}\n",
        encoding="utf-8",
    )
    log(f"Selesai: {len(urut)} gambar -> {OUT_MAP.relative_to(ROOT)}"
        f" ({len(hilang)} sumber hilang, {len(TANPA_ASLI)} tanpa asli)")


if __name__ == "__main__":
    main()
