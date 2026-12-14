#!/usr/bin/env python3
"""
Memilah _bahan/ dan brosur/aset/ ke rumah aset tunggal C:\\projects\\boomboo-aset\\ (tugas T422, 14 Des 2026).

- Foto ASLI BOOMBOO yang belum ada di boomboo-aset -> foto-produk/<produk>/ atau brand/ (nama sesuai README).
- Buatan AI / ragu / belum dilihat -> ragu-jangan-dipakai/dari-boomboo-interaktif/<alasan>/<jalur asli>.
- Yang isinya (SHA-256) sudah ada di mana pun di boomboo-aset TIDAK disalin lagi.
- Berkas sumber hanya DIBACA. Tidak ada yang dihapus atau ditimpa (tujuan yang sudah ada = dilewati).

Cara pakai (dari folder project):
    python scripts/pilah_bahan.py                       # uji coba: hanya menampilkan rencana
    python scripts/pilah_bahan.py --jalankan            # benar-benar menyalin + menulis DAFTAR.md
    python scripts/pilah_bahan.py --bahan "C:/projects/boomboo-interaktif/_bahan"
Lalu: git -C C:/projects/boomboo-aset add -A && git -C C:/projects/boomboo-aset commit -m "..."
"""

from __future__ import annotations

import argparse
import hashlib
import os
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_ASET = Path(os.environ.get("BOOMBOO_ASET", r"C:\projects\boomboo-aset"))
DEFAULT_BAHAN = Path(r"C:\projects\boomboo-interaktif\_bahan")
BROSUR = ROOT / "brosur" / "aset"
RAGU = "ragu-jangan-dipakai/dari-boomboo-interaktif"

# Folder HEIC mentah dari Kak Ema (latar putih) -> folder produk di boomboo-aset + bagian nama
HEIC_FOLDER = {
    "Cakalang Lv 2": ("sambal-cakalang-jar-lv2", "sambal-cakalang-jar-lv2-bg-putih"),
    "Cumi Lv 2": ("sambal-cumi-jar-lv2", "sambal-cumi-jar-lv2-bg-putih"),
    "Cumi Lv 4": ("sambal-cumi-jar-lv4", "sambal-cumi-jar-lv4-bg-putih"),
    "Daun Jeruk Lv 2": ("sambal-daun-jeruk-jar-lv2", "sambal-daun-jeruk-jar-lv2-bg-putih"),
    "Daun Jeruk Lv 4": ("sambal-daun-jeruk-jar-lv4", "sambal-daun-jeruk-jar-lv4-bg-putih"),
    "Teri Lv 2": ("sambal-teri-jar-lv2", "sambal-teri-jar-lv2-bg-putih"),
    "Teri Lv 4": ("sambal-teri-jar-lv4", "sambal-teri-jar-lv4-bg-putih"),
    "Sachet Lv 2": ("sambal-daun-jeruk-sachet-lv2", "sambal-daun-jeruk-sachet-lv2-kotak-bg-putih"),
    "Sachet Lv 4": ("sambal-daun-jeruk-sachet-lv4", "sambal-daun-jeruk-sachet-lv4-kotak-bg-putih"),
    "Sachet Lv 4/Kemasan Baru": ("sambal-daun-jeruk-sachet-lv4", "sambal-daun-jeruk-sachet-lv4-kotak-kemasan-baru-bg-putih"),
}
# Nomor IMG yang versi edit JPG-nya ("dari kak ema") SUDAH ada di boomboo-aset (*-bg-putih-*):
# HEIC mentahnya tidak disalin lagi (satu versi per foto).
SUDAH_ADA_EDIT = {"5838", "5870", "5890", "5891", "5892", "5893", "5895", "5903", "5909"}

# Keputusan per berkas / pola (jalur relatif ke _bahan atau brosur/aset). Urutan penting: pola pertama yang cocok.
#   ("asli", tujuan)          -> salin ke boomboo-aset/<tujuan>
#   ("sudah", keterangan)     -> sudah terwakili di boomboo-aset (versi lain / lebih besar), tidak disalin
#   ("ai", alasan)            -> ragu-jangan-dipakai/.../buatan-ai/
#   ("ragu", alasan)          -> ragu-jangan-dipakai/.../belum-jelas/
#   ("lewati", alasan)        -> tidak disalin sama sekali (bukan aset BOOMBOO / urusan pribadi)
BAHAN_ATURAN = [
    # ---- buatan AI (pasti) ----
    (r"(^|/)hf_[^/]*$", ("ai", "Higgsfield (hf_*)")),
    (r"(^|/)Gemini_Generated_Image[^/]*$", ("ai", "Gemini")),
    (r"_2K_\d{14}", ("ai", "Gemini / Google Generative (pola nama *_2K_<waktu>, C2PA trainedAlgorithmicMedia)")),
    (r"^chili oil/generated/", ("ai", "folder 'generated' (hasil generate)")),
    (r"^produk boomboo/App/", ("ai", "folder App: C2PA trainedAlgorithmicMedia")),
    (r"^produk boomboo/foto terbuka/Cumi Level 4 - angle [234]", ("ai", "Cumi Level 4 angle 2/3/4: C2PA AI")),
    (r"^produk boomboo/foto terbuka/Cumi Level 4 - angle 1\.", ("ragu", "seri yang sama dengan angle 2-4 buatan AI; turunannya sudah dicatat ragu oleh project Video")),
    # ---- asli yang belum ada ----
    (r"^produk boomboo/foto terbuka/a7fba84c-1021-4747-acb8-2eebfc954df4_resize\.jpg$",
     ("asli", "foto-produk/sambal-teri-jar-lv4/sambal-teri-jar-lv4-terbuka-bg-putih-03.jpg")),
    # ---- sudah terwakili ----
    (r"^produk boomboo/foto terbuka/117ad68b-", ("sudah", "foto-produk/siap-desain/cumi-level-2-terbuka-hd.png (versi HD)")),
    (r"^produk boomboo/dari kak ema/", ("sudah", "foto-produk/*/*-bg-putih-* (foto Kak Ema)")),
    (r"^chili oil/IMG_0397\.PNG$", ("sudah", "foto-produk/siap-desain/chili-oil-jar.png (potongan yang sama)")),
    (r"^abon/produk dan mood board/FOTO PRODUK( \(1\))?\.png$", ("sudah", "foto-produk/siap-desain/abon-pouch.png + brand/kit-resmi/07-foto-produk/abon/mockup-pouch-depan.png")),
    (r"^produk boomboo/boomboo-logo-putih\.png$", ("sudah", "brand/kit-resmi/01-logo/boomboo-logo-putih.png, brand/boomboo-logo-putih-transparan.png")),
    (r"^aset-boomboo\.zip$", ("sudah", "brand/kit-resmi/ (isi zip disalin utuh)")),
    (r"^brand-book-boomboo-2026\.pdf$", ("sudah", "brand/kit-resmi/00-dokumen/brand-book-boomboo-2026.pdf")),
    (r"^aset-boomboo/", ("sudah", "brand/kit-resmi/ (hasil ekstrak zip)")),
    (r"^README\.txt$", ("lewati", "catatan folder _bahan")),
    # ---- belum dilihat / asal tidak jelas -> ragu (supaya tercatat, jangan dipakai) ----
    (r".*", ("ragu", "asal / pembuat belum jelas, belum diperiksa satu per satu")),
]

BROSUR_ATURAN = [
    (r"^(utama|lepas|horeca)-.*\.png$", ("sudah", "foto-produk/siap-desain/ (potongan yang sama)")),
    (r"^(chili-oil-jar|abon-pouch)\.png$", ("sudah", "foto-produk/siap-desain/")),
    (r"^(cumi|teri|daun-jeruk|sachet|cakalang)-level-\d\.jpg$", ("sudah", "brand/kit-resmi/07-foto-produk/semua-produk/")),
    (r"^abon-nasi-kuning\.jpg$", ("sudah", "brand/kit-resmi/07-foto-produk/semua-produk/abon-nasi-kuning.jpg")),
    (r"^logo-halal-indonesia\.png$", ("asli", "brand/logo-lain/logo-halal-indonesia.png")),
    (r"^logo-(kojitiam|the-101|weirdough)\.png$", ("asli", r"brand/logo-lain/logo-klien-\1.png")),
    (r"^qr-whatsapp\.svg$", ("asli", "brand/qr/qr-whatsapp-boomboo.svg")),
    (r"^dus-", ("ragu", "kardus contoh ('AK-SAMBAL MEDE', PT. EATS), bukan foto produk BOOMBOO asli")),
    (r"^maklon-jar-label-kosong\.png$", ("ragu", "foto jar yang labelnya dihapus (hasil edit untuk Maklon)")),
    (r"^arieolla-foto-", ("lewati", "foto pribadi Ibu Arieolla, bukan aset BOOMBOO")),
    (r".*", ("ragu", "belum diperiksa")),
]


def sha(p: Path) -> str:
    h = hashlib.sha256()
    with p.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def walk(d: Path):
    if not d.exists():
        return []
    return sorted(p for p in d.rglob("*") if p.is_file() and ".git" not in p.parts)


def putuskan(rel: str, aturan) -> tuple[str, str]:
    for pola, (jenis, isi) in aturan:
        m = re.search(pola, rel)
        if m:
            return jenis, m.expand(isi) if jenis == "asli" else isi
    return "ragu", "tidak cocok aturan"


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--aset", default=str(DEFAULT_ASET))
    ap.add_argument("--bahan", default=str(DEFAULT_BAHAN))
    ap.add_argument("--jalankan", action="store_true", help="benar-benar menyalin (tanpa ini hanya uji coba)")
    args = ap.parse_args()
    aset, bahan = Path(args.aset), Path(args.bahan)
    if not aset.exists():
        sys.exit(f"boomboo-aset tidak ditemukan: {aset}")

    print("Menghitung hash isi boomboo-aset ...", flush=True)
    ada: dict[str, str] = {sha(p): p.relative_to(aset).as_posix() for p in walk(aset)}

    rencana = []  # (sumber, jenis, tujuan-rel atau None, keterangan)
    nomor_heic: dict[str, int] = {}

    for label, root, aturan in (("_bahan", bahan, BAHAN_ATURAN), ("brosur/aset", BROSUR, BROSUR_ATURAN)):
        for p in walk(root):
            rel = p.relative_to(root).as_posix()
            if p.name == "TIDAK DIPAKAI LAGI.md":
                continue
            m = re.match(r"^produk boomboo/Boomboo_Original/(.+)/IMG_(\d+)\.heic$", rel, re.I)
            if m and m.group(1) in HEIC_FOLDER:
                folder, awal = HEIC_FOLDER[m.group(1)]
                if m.group(2) in SUDAH_ADA_EDIT:
                    rencana.append((p, "sudah", None, f"versi edit JPG IMG_{m.group(2)} sudah ada (*-bg-putih-*)"))
                    continue
                n = nomor_heic.get(awal, 0) + 1
                nomor_heic[awal] = n
                tujuan = f"foto-produk/{folder}/{awal}-ema-mentah-{n:02d}.heic"
                rencana.append((p, "asli", tujuan, f"HEIC mentah Kak Ema IMG_{m.group(2)}"))
                continue
            jenis, isi = putuskan(rel, aturan)
            if jenis == "asli":
                rencana.append((p, "asli", isi, ""))
            elif jenis in ("ai", "ragu"):
                sub = "buatan-ai" if jenis == "ai" else "belum-jelas"
                rencana.append((p, jenis, f"{RAGU}/{sub}/{label.replace('/', '-')}/{rel}", isi))
            else:
                rencana.append((p, jenis, None, isi))

    hitung: dict[str, int] = {}
    baris_daftar = []
    for src, jenis, tujuan, ket in rencana:
        status = jenis
        if tujuan:
            h = sha(src)
            if h in ada:
                status, ket = "dobel", f"isi sama dengan {ada[h]}"
                tujuan = None
            elif (aset / tujuan).exists():
                status, ket = "bentrok", f"nama tujuan sudah dipakai berkas lain: {tujuan}"
                tujuan = None
            else:
                ada[h] = tujuan
        hitung[status] = hitung.get(status, 0) + 1
        print(f"[{status:7}] {src}" + (f"\n          -> {tujuan}" if tujuan else "") + (f"  ({ket})" if ket else ""))
        if tujuan and args.jalankan:
            dest = aset / tujuan
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, dest)
        if tujuan:
            baris_daftar.append(f"| `{src}` | `{tujuan}` | {status} | {ket} |")

    print("\nRingkasan:", ", ".join(f"{k}={v}" for k, v in sorted(hitung.items())))
    if args.jalankan:
        daftar = aset / RAGU / "DAFTAR.md"
        daftar.parent.mkdir(parents=True, exist_ok=True)
        daftar.write_text(
            "# Dari BoomBoo Interaktif (tugas T422, 14 Des 2026)\n\n"
            "Hasil `scripts/pilah_bahan.py` di project BoomBoo Interaktif. Berkas di `buatan-ai/` dan `belum-jelas/`\n"
            "**JANGAN DIPAKAI**. Berkas berstatus `asli` disalin ke `foto-produk/` atau `brand/`.\n\n"
            "| Sumber | Tujuan | Status | Keterangan |\n|---|---|---|---|\n" + "\n".join(baris_daftar) + "\n",
            encoding="utf-8",
        )
        print(f"Daftar ditulis: {daftar}")
    else:
        print("Uji coba saja. Tambahkan --jalankan untuk menyalin.")


if __name__ == "__main__":
    main()
