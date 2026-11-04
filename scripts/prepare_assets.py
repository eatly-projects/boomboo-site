#!/usr/bin/env python3
"""
Menyiapkan aset BoomBoo untuk website (sekali jalan, aman diulang).

Yang dikerjakan:
1. Foto terpilih -> WebP ukuran ~800 px dan ~1600 px di sisi panjang.
   Tidak pernah memperbesar (upscale) dan EXIF dibuang.
   Hasil: public/images/<nama>-<sisi-panjang>.webp
2. Peta ukuran gambar -> src/content/images.js (dibuat otomatis, jangan diedit manual).
3. Logo, maskot, ikon, dan elemen seri (SVG master) -> public/brand/
   + versi PNG kecil untuk canvas (stiker & partikel) -> public/brand/raster/
4. Font -> public/fonts/*.woff (dipangkas ke huruf Latin supaya ringan).

Cara pakai (dari folder project):
    python scripts/prepare_assets.py
    python scripts/prepare_assets.py --brand "<folder brand>" --aset "<folder aset-boomboo>"

Folder brand default: _bahan/ (bahan mentah BoomBoo, diabaikan git).
Jika --aset tidak diisi, script memakai _bahan/aset-boomboo. Kalau folder itu belum ada,
script mengekstrak aset-boomboo.zip dari folder brand ke _bahan/.
Berkas asli di folder brand hanya DIBACA, tidak pernah diubah.

Butuh: Pillow, fontTools. Opsional: PyMuPDF (untuk merender SVG Si Cumi ke PNG).
"""

from __future__ import annotations

import argparse
import json
import shutil
import sys
import zipfile
from pathlib import Path

from PIL import Image, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT_IMG = ROOT / "public" / "images"
OUT_BRAND = ROOT / "public" / "brand"
OUT_RASTER = OUT_BRAND / "raster"
OUT_FONT = ROOT / "public" / "fonts"
OUT_MAP = ROOT / "src" / "content" / "images.js"

DEFAULT_BRAND = ROOT / "_bahan"
TARGETS = (800, 1600)  # sisi panjang

# --------------------------------------------------------------------------------------
# Daftar foto. (nama-output, sumber, opsi)
#   sumber diawali "A:" = folder aset-boomboo hasil ekstrak zip, "B:" = folder brand.
# --------------------------------------------------------------------------------------
FOTO = [
    # 11 foto katalog varian (latar merah, ~880 px)
    ("produk-cumi-level-2", "A:07-foto-produk/semua-produk/cumi-level-2.jpg"),
    ("produk-cumi-level-4", "A:07-foto-produk/semua-produk/cumi-level-4.jpg"),
    ("produk-teri-level-2", "A:07-foto-produk/semua-produk/teri-level-2.jpg"),
    ("produk-teri-level-4", "A:07-foto-produk/semua-produk/teri-level-4.jpg"),
    ("produk-daun-jeruk-level-2", "A:07-foto-produk/semua-produk/daun-jeruk-level-2.jpg"),
    ("produk-daun-jeruk-level-4", "A:07-foto-produk/semua-produk/daun-jeruk-level-4.jpg"),
    ("produk-sachet-level-2", "A:07-foto-produk/semua-produk/sachet-daun-jeruk-level-2.jpg"),
    ("produk-sachet-level-4", "A:07-foto-produk/semua-produk/sachet-daun-jeruk-level-4.jpg"),
    ("produk-cakalang-level-2", "A:07-foto-produk/semua-produk/cakalang-level-2.jpg"),
    ("produk-chili-oil", "A:07-foto-produk/semua-produk/chili-oil.jpg"),
    ("produk-abon-tuna", "A:07-foto-produk/semua-produk/abon-ikan-tuna.jpg"),
    # Foto makanan Abon (versi resolusi lebih besar dari folder resmi 07-foto-produk/abon)
    ("abon-nasi-kuning", "A:07-foto-produk/abon/nasi-kuning.jpg"),
    ("abon-roti", "A:07-foto-produk/abon/roti-teh.jpg"),
    ("abon-bubur", "A:07-foto-produk/abon/bubur.jpg"),
    ("abon-isi", "A:07-foto-produk/abon/abon-tuna-piring-kayu-2.jpg"),
    # Galeri studio kursi merah
    ("galeri-cumi-level-2-dan-4", "B:produk boomboo/Merah/hf_20260918_041733_44882049-5e96-42f1-b3c1-f49e564a2277.png"),
    ("galeri-teri-level-2-dan-4", "B:produk boomboo/Merah/hf_20260918_050128_2fb37388-1bff-4732-9264-e56069290a26.png"),
    ("galeri-daun-jeruk-level-2-dan-4", "B:produk boomboo/Merah/hf_20260918_050722_9b0afa2c-c782-40c9-8fb4-5d1e5732cfd5.png"),
    ("galeri-daun-jeruk-kursi", "B:produk boomboo/Merah/hf_20260918_050959_523ee1f4-1b08-45d5-a3ec-da2e1224f894.png"),
    ("galeri-cakalang-level-2", "B:produk boomboo/Merah/hf_20260918_071135_cfa3d991-fd39-4c0f-92a3-015478599840.png"),
    ("galeri-sachet-tumpuk", "B:produk boomboo/Merah/hf_20260918_075035_5fd31ba7-9407-4cef-a8f9-6071b97af5eb.png"),
    ("galeri-sachet-lebar", "B:produk boomboo/Merah/hf_20260918_080128_04c6cbc6-935b-4db5-be06-95306de72d50.png"),
    ("galeri-cakalang-kursi", "B:produk boomboo/Merah/hf_20260918_083048_be0b3dbd-8ba4-42ef-a368-01ee59015aab.png"),
    # Chili oil (latar pink, untuk Studio Stiker)
    ("chili-oil-pink", "B:chili oil/BOOMBOO_chili_oil_jar_2K_20261019134058.jpg"),
]

# Foto potong (latar transparan) untuk hero, abon, dan chili oil.
CUTOUT = [
    ("cutout-chili-oil", "B:chili oil/IMG_0397.PNG", {"mode": "alpha"}),
    ("cutout-cumi-level-4-terbuka", "B:produk boomboo/foto terbuka/Cumi Level 4 - angle 1.png", {"mode": "alpha"}),
    # PNG ini sebenarnya berlatar putih (alpha penuh), jadi latarnya dibuang di sini.
    # Bagian bawah (pantulan) dipotong di 90,5% tinggi.
    ("cutout-abon-pouch", "B:abon/produk dan mood board/FOTO PRODUK (1).png", {"mode": "white", "crop_bottom": 0.905}),
]

# Pasangan foto "Buka tutupnya" (tutup = katalog, buka = foto jar terbuka).
# cx, cy = titik tengah label jar (pecahan lebar/tinggi foto), jw = lebar jar (pecahan lebar foto).
# Semua dipotong persegi dengan jar selebar 62% bingkai supaya kedua foto sejajar.
REVEAL = [
    ("buka-cumi-level-2-tutup", "A:07-foto-produk/semua-produk/cumi-level-2.jpg", {"cx": 0.51, "cy": 0.585, "jw": 0.48}),
    ("buka-cumi-level-2-buka", "B:produk boomboo/foto terbuka/117ad68b-dfc6-4f34-b3b7-fa5ee97585ba_resize.jpg", {"cx": 0.50, "cy": 0.655, "jw": 0.64}),
    ("buka-cumi-level-4-tutup", "A:07-foto-produk/semua-produk/cumi-level-4.jpg", {"cx": 0.495, "cy": 0.585, "jw": 0.53}),
    ("buka-cumi-level-4-buka", "B:produk boomboo/foto terbuka/Cumi Level 4 - angle 1.png", {"cx": 0.495, "cy": 0.715, "jw": 0.79, "fill_from": "buka-cumi-level-4-tutup"}),
    ("buka-teri-level-4-tutup", "A:07-foto-produk/semua-produk/teri-level-4.jpg", {"cx": 0.515, "cy": 0.615, "jw": 0.57}),
    ("buka-teri-level-4-buka", "B:produk boomboo/foto terbuka/a7fba84c-1021-4747-acb8-2eebfc954df4_resize.jpg", {"cx": 0.495, "cy": 0.70, "jw": 0.65}),
]
REVEAL_JAR = 0.62  # lebar jar terhadap sisi bingkai
REVEAL_LABEL_Y = 0.62  # posisi tengah label di bingkai (dari atas)

# SVG master yang disalin apa adanya ke public/brand/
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

# PNG kecil untuk canvas. (sumber, nama, tinggi atau lebar target)
RASTER = [
    ("A:02-ikon/cabai-brandbook-boomred.png", "cabai-boomred.png", {"h": 240}),
    ("A:02-ikon/percikan-brandbook-boomred.png", "percikan-boomred.png", {"h": 240}),
    ("A:03-maskot-ilustrasi/abon/maskot-tuna-koki.png", "maskot-tuna-koki.png", {"h": 900}),
    ("A:01-logo/boomboo-logo-putih.png", "logo-putih.png", {"w": 800}),
    ("SVG:03-maskot-ilustrasi/cumi/karakter-cumi-merah.svg", "maskot-cumi-merah.png", {"h": 900}),
]

# Font: (sumber, nama-output)
FONTS = [
    ("05-font/core/Anak Cakep.otf", "anak-cakep.woff"),
    ("05-font/core/NimbusSans-Regular.otf", "nimbus-sans-regular.woff"),
    ("05-font/core/NimbusSans-Bold.otf", "nimbus-sans-bold.woff"),
    ("05-font/abon/Comicy.otf", "comicy.woff"),
    ("05-font/abon/Bear Days.otf", "bear-days.woff"),
    ("05-font/abon/Inter/static/Inter_18pt-Regular.ttf", "inter-regular.woff"),
    ("05-font/abon/Inter/static/Inter_18pt-SemiBold.ttf", "inter-semibold.woff"),
]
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


def resolve(spec: str, aset: Path, brand: Path) -> Path:
    prefix, rel = spec.split(":", 1)
    return (aset if prefix == "A" else brand) / rel


def load(path: Path) -> Image.Image:
    if path.suffix.lower() == ".heic":
        raise ValueError("HEIC dilewati")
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


def save_variants(name: str, im: Image.Image, quality: int = 80) -> dict:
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
        # tanpa parameter exif -> metadata EXIF tidak ikut tersimpan
        out.save(dest, "WEBP", quality=quality, method=5)
        entries.append({"w": out.width, "h": out.height, "src": f"/images/{dest.name}"})
    biggest = entries[-1]
    return {
        "width": biggest["w"],
        "height": biggest["h"],
        "src": entries[0]["src"],
        "srcSet": ", ".join(f"{e['src']} {e['w']}w" for e in entries),
        "alpha": im.mode == "RGBA",
    }


def remove_white_bg(im: Image.Image, crop_bottom: float | None, tol: int = 14) -> Image.Image:
    import numpy as np

    im = im.convert("RGB")
    if crop_bottom:
        im = im.crop((0, 0, im.width, int(im.height * crop_bottom)))
    a = np.asarray(im).astype(int)
    near_white = np.abs(255 - a).max(-1) <= tol

    def run(c):  # piksel putih yang bersambung dari tepi
        return np.cumprod(c, axis=1).astype(bool)

    bg = (
        run(near_white)
        | run(near_white[:, ::-1])[:, ::-1]
        | run(near_white.T).T
        | run(near_white.T[:, ::-1])[:, ::-1].T
    )
    alpha = Image.fromarray(np.where(bg, 0, 255).astype("uint8"))
    alpha = alpha.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1))
    out = im.convert("RGBA")
    out.putalpha(alpha)
    return out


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


def ensure_aset(arg: str | None, brand: Path) -> Path:
    if arg:
        p = Path(arg)
        if not p.exists():
            sys.exit(f"Folder aset tidak ditemukan: {p}")
        return p
    target = ROOT / "_bahan" / "aset-boomboo"
    if target.exists():
        return target
    zpath = brand / "aset-boomboo.zip"
    if not zpath.exists():
        sys.exit(f"aset-boomboo.zip tidak ditemukan di {brand}. Isi --aset secara manual.")
    log(f"Mengekstrak {zpath} -> {target.parent}")
    with zipfile.ZipFile(zpath) as z:
        z.extractall(target.parent)
    if not target.exists():
        sys.exit("Isi zip tidak berisi folder aset-boomboo/. Isi --aset secara manual.")
    return target


def build_fonts(aset: Path) -> None:
    try:
        from fontTools import subset
    except ImportError:
        sys.exit("fontTools belum terpasang. Jalankan: pip install fonttools")
    OUT_FONT.mkdir(parents=True, exist_ok=True)
    for rel, name in FONTS:
        src = aset / rel
        opts = subset.Options()
        opts.flavor = "woff"
        opts.layout_features = ["*"]
        opts.name_IDs = ["*"]
        opts.notdef_outline = True
        font = subset.load_font(str(src), opts)
        sub = subset.Subsetter(opts)
        sub.populate(unicodes=FONT_UNICODES)
        sub.subset(font)
        subset.save_font(font, str(OUT_FONT / name), opts)
        log(f"  font {name}  {(OUT_FONT / name).stat().st_size // 1024} KB")
    lic = aset / "05-font/abon/Inter/OFL.txt"
    if lic.exists():
        shutil.copyfile(lic, OUT_FONT / "inter-OFL.txt")


def build_raster(aset: Path) -> None:
    OUT_RASTER.mkdir(parents=True, exist_ok=True)
    for spec, name, size in RASTER:
        prefix, rel = spec.split(":", 1)
        if prefix == "SVG":
            try:
                import pymupdf
            except ImportError:
                log(f"  [lewati] {name}: PyMuPDF tidak ada, stiker memakai SVG")
                continue
            doc = pymupdf.open(str(aset / rel))
            page = doc[0]
            zoom = size["h"] / page.rect.height
            pix = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), alpha=True)
            pix.save(str(OUT_RASTER / name))
            log(f"  raster {name} {pix.width}x{pix.height}")
            continue
        im = Image.open(aset / rel).convert("RGBA")
        if "h" in size:
            k = size["h"] / im.height
        else:
            k = size["w"] / im.width
        if k < 1:
            im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        im.save(OUT_RASTER / name, "PNG", optimize=True)
        log(f"  raster {name} {im.width}x{im.height}")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--brand", default=str(DEFAULT_BRAND))
    ap.add_argument("--aset", default=None)
    args = ap.parse_args()

    brand = Path(args.brand)
    if not brand.exists():
        sys.exit(f"Folder brand tidak ditemukan: {brand}")
    aset = ensure_aset(args.aset, brand)

    OUT_IMG.mkdir(parents=True, exist_ok=True)
    OUT_BRAND.mkdir(parents=True, exist_ok=True)
    for old in OUT_IMG.glob("*.webp"):
        old.unlink()

    mapping: dict[str, dict] = {}

    log("Foto:")
    for name, spec in FOTO:
        src = resolve(spec, aset, brand)
        try:
            mapping[name] = save_variants(name, load(src))
            log(f"  {name}  ({mapping[name]['width']}x{mapping[name]['height']})")
        except Exception as exc:  # file hilang tidak boleh menghentikan seluruh proses
            log(f"  [lewati] {name}: {exc}")

    log("Foto potong:")
    for name, spec, opt in CUTOUT:
        src = resolve(spec, aset, brand)
        try:
            im = load(src)
            if opt["mode"] == "white":
                im = remove_white_bg(im, opt.get("crop_bottom"))
            im = trim_alpha(im.convert("RGBA"))
            mapping[name] = save_variants(name, im, quality=82)
            log(f"  {name}  ({mapping[name]['width']}x{mapping[name]['height']})")
        except Exception as exc:
            log(f"  [lewati] {name}: {exc}")

    log("Pasangan buka-tutup:")
    fills: dict[str, tuple] = {}
    for name, spec, opt in REVEAL:
        src = resolve(spec, aset, brand)
        try:
            im = load(src)
            fill = fills.get(opt.get("fill_from", ""))
            out = reveal_crop(im, opt["cx"], opt["cy"], opt["jw"], fill)
            fills[name] = border_color(out)
            mapping[name] = save_variants(name, out)
            log(f"  {name}  ({mapping[name]['width']}x{mapping[name]['height']})")
        except Exception as exc:
            log(f"  [lewati] {name}: {exc}")

    log("Brand SVG:")
    for rel, name in BRAND_SVG:
        src = aset / rel
        if src.exists():
            shutil.copyfile(src, OUT_BRAND / name)
        else:
            log(f"  [lewati] {rel} tidak ada")
    # pola sketsa tuna juga dibuat WebP ringan untuk latar CSS
    pola = aset / "04-elemen-seri/abon/pola-tuna-sketsa-tile.png"
    if pola.exists():
        im = Image.open(pola).convert("RGBA")
        k = 800 / im.width
        im.resize((800, round(im.height * k)), Image.LANCZOS).save(OUT_BRAND / "abon-pola-tuna.webp", "WEBP", quality=85)
    log(f"  {len(BRAND_SVG)} file")

    log("Raster untuk canvas:")
    build_raster(aset)

    log("Font:")
    build_fonts(aset)

    OUT_MAP.parent.mkdir(parents=True, exist_ok=True)
    body = json.dumps(mapping, indent=2, ensure_ascii=False)
    OUT_MAP.write_text(
        "// DIBUAT OTOMATIS oleh scripts/prepare_assets.py. Jangan diedit manual.\n"
        "// width/height = ukuran terbesar (untuk rasio), srcSet = semua ukuran WebP.\n"
        f"export const images = {body}\n",
        encoding="utf-8",
    )
    log(f"Selesai: {len(mapping)} gambar -> {OUT_MAP.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
