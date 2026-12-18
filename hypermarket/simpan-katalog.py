#!/usr/bin/env python3
# Darurat C (18 Des 2026): salinan katalog publik Hyper Market jadi JSON statis (hypermarket/katalog-cadangan.json).
# Dipakai halaman ocklu.com/hypermarket kalau api.ocklu.com mati ("lagi perawatan").
# Sumber: rute publik ?r=pasar (kolom yang memang sudah publik; kontak penjual tidak pernah ada di rute ini).
# Kalau API mati: berkas lama DIBIARKAN (tidak ditimpa kosong), skrip keluar 0 biar job lain tetap jalan.
import json, pathlib, sys, urllib.request
from datetime import datetime, timezone, timedelta

API = "https://api.ocklu.com/functions/v1/hypermarket?r=pasar"
F = pathlib.Path(__file__).with_name("katalog-cadangan.json")
BOLEH = ("id", "judul", "deskripsi", "jenis", "industri", "harga", "mata_uang", "wilayah", "penjual", "url", "foto", "kanal", "pada", "status")
try:
    req = urllib.request.Request(API, headers={"User-Agent": "OCKLU-cadangan/1.0 (+https://ocklu.com/hypermarket/)"})
    P = json.load(urllib.request.urlopen(req, timeout=40)).get("penawaran", [])
except Exception as e:
    print(f"API tidak bisa diambil ({e}); salinan lama dibiarkan."); sys.exit(0)
if not P:
    print("API balas kosong; salinan lama dibiarkan."); sys.exit(0)
isi = [{k: p.get(k) for k in BOLEH if k in p} for p in P]
lama = json.loads(F.read_text()) if F.exists() else {}
if lama.get("penawaran") == isi:
    print("tidak ada perubahan"); sys.exit(0)
wib = datetime.now(timezone(timedelta(hours=7)))
F.write_text(json.dumps({"diperbarui": wib.strftime("%Y-%m-%d %H:%M WIB"), "sumber": API, "jumlah": len(isi), "penawaran": isi},
                        ensure_ascii=False, indent=1) + "\n")
print(f"tersimpan {len(isi)} penawaran")
