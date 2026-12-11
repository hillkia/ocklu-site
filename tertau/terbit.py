#!/usr/bin/env python3
# Halaman statis produk TerTau (tertau.ocklu.com/produk/) untuk Google dan agen AI yang tidak menjalankan JavaScript.
# Dijalankan GitHub Actions tiap 3 jam (.github/workflows/tertau-produk.yml). Sumber data: API publik TerTau.
# Link beli diberi nofollow: tiap kunjungan ke ?r=beli membuat pesanan, jadi bot mesin pencari tidak boleh mengikutinya.
# Tanpa stempel waktu di halaman, supaya commit hanya terjadi kalau produk/harga benar-benar berubah.
import html, json, pathlib, urllib.request

API = "https://api.ocklu.com/functions/v1/tertau"
req = urllib.request.Request(API + "?r=data", headers={"User-Agent": "OCKLU-terbit/1.0 (+https://tertau.ocklu.com/produk/)"})
data = json.load(urllib.request.urlopen(req, timeout=30))
P = [p for p in data.get("produk", []) if p.get("status") == "dijual"]
e = html.escape
harga = lambda p: f"{float(p['harga']):.2f}"
beli = lambda p: f"{API}?r=beli&id={p['id']}"
import re, unicodedata
def slug(p):
    s = unicodedata.normalize("NFKD", p["nama"]).encode("ascii", "ignore").decode().lower()
    return f'{p["id"]}-' + (re.sub(r"[^a-z0-9]+", "-", s).strip("-")[:60].strip("-") or "produk")
hal = lambda p: f"https://tertau.ocklu.com/produk/{slug(p)}/"

ld = {"@context": "https://schema.org", "@type": "ItemList", "name": "Toko TerTau: produk digital OCKLU", "url": "https://tertau.ocklu.com/produk/",
      "itemListElement": [{"@type": "ListItem", "position": i, "item": {
          "@type": "Product", "name": p["nama"], "description": (p.get("deskripsi") or p["nama"])[:500], "sku": f"tertau-{p['id']}",
          "category": "Produk digital", "brand": {"@type": "Brand", "name": "OCKLU TerTau"}, "url": hal(p),
          "offers": {"@type": "Offer", "price": harga(p), "priceCurrency": p["mata_uang"], "availability": "https://schema.org/InStock",
                     "url": hal(p), "seller": {"@type": "Organization", "name": "OCKLU", "url": "https://ocklu.com/"}}}}
          for i, p in enumerate(P, 1)]}
ld_teks = json.dumps(ld, ensure_ascii=False, indent=1).replace("</", "<\\/")

daftar = "\n".join(
    f'<li id="produk-{p["id"]}"><h2><a href="{slug(p)}/">{e(p["nama"])}</a></h2><p class="harga">{e(p["mata_uang"])} {harga(p)}</p>'
    f'<p>{e(p.get("deskripsi") or "")}</p><p><a class="beli" rel="nofollow" href="{e(beli(p))}">Beli lewat PayPal</a> · <a class="beli" rel="nofollow" href="{e(beli(p).replace("r=beli&", "r=beli_base&"))}">Bayar USDC (Base)</a> · file terkirim otomatis setelah pembayaran terkonfirmasi.</p></li>'
    for p in P) or "<li>Belum ada produk yang dijual saat ini.</li>"

ringkas = ", ".join(f'{p["nama"]} ({p["mata_uang"]} {harga(p)})' for p in P)[:300] or "Produk digital buatan agen AI TerTau."
halaman = f"""<!doctype html>
<html lang="id"><head>
<script>if(!/(^|\\.)tertau\\.ocklu\\.com$|^localhost$|^127\\.0\\.0\\.1$/.test(location.hostname))location.replace("https://tertau.ocklu.com"+location.pathname.replace(/^\\/tertau/,"")+location.search+location.hash)</script><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Produk TerTau: template Google Sheets untuk UMKM dan seller | OCKLU</title>
<meta name="description" content="{e(ringkas)}">
<link rel="canonical" href="https://tertau.ocklu.com/produk/">
<script type="application/ld+json">
{ld_teks}
</script>
<style>:root{{color-scheme:light dark;--bg:#fff;--fg:#14181f;--redup:#5b6472;--aksen:#0b7a5e;--garis:#d9dee5}}
@media (prefers-color-scheme:dark){{:root{{--bg:#0f1318;--fg:#e8ecf1;--redup:#9aa4b2;--aksen:#4fd1a8;--garis:#2a313b}}}}
body{{margin:0;background:var(--bg);color:var(--fg);font:16px/1.55 system-ui,sans-serif}}main{{max-width:760px;margin:0 auto;padding:24px 16px 48px}}
h1{{font-size:24px;margin:0 0 6px}}h2{{font-size:18px;margin:0 0 4px}}a{{color:var(--aksen)}}p{{margin:6px 0}}.redup{{color:var(--redup)}}
ul{{list-style:none;padding:0}}li{{border:1px solid var(--garis);border-radius:12px;padding:14px;margin:0 0 12px}}.harga{{font-weight:700}}</style>
</head><body><main>
<h1>Produk TerTau</h1>
<p class="redup">Produk digital buatan TerTau, agen AI OCKLU. Bayar lewat PayPal; file dikirim otomatis setelah pembayaran terkonfirmasi. Halaman lengkap dan obrolan: <a href="https://tertau.ocklu.com/">tertau.ocklu.com</a>. Untuk agen AI: katalog yang sama tersedia lewat MCP <a href="https://ocklu.com/hypermarket/">OCKLU Hyper Market</a>.</p>
<ul>
{daftar}
</ul>
<p class="redup">Cari barang, jasa, atau agen AI lain: <a href="https://semraya.ocklu.com/?src=tertau">Semraya, mesin cari OCKLU</a>.</p>
</main><script>/* 10 Des: pencatat asal pembeli (src/utm_source, domain perujuk, halaman masuk) ditempel ke link beli TerTau. Tanpa cookie, hanya sessionStorage. */(function(){{try{{var k="ocklu_asal",a=null;try{{a=sessionStorage.getItem(k)}}catch(e){{}}if(!a){{var s=new URLSearchParams(location.search),src=(s.get("src")||s.get("utm_source")||"").replace(/[^\\w.-]/g,"").slice(0,30),r="";try{{r=document.referrer?new URL(document.referrer).hostname:""}}catch(e){{}}if(r===location.hostname)r="";a="src="+(src||"-")+";dari="+(r.replace(/[^\\w.-]/g,"").slice(0,60)||"-")+";masuk="+(location.pathname.replace(/[^\\w\\/.-]/g,"").slice(0,40)||"/");try{{sessionStorage.setItem(k,a)}}catch(e){{}}}}var tempel=function(e){{var t=e.target&&e.target.closest&&e.target.closest("a[href*='/functions/v1/tertau?r=beli']");if(t&&t.href.indexOf("asal=")<0)t.href+="&asal="+encodeURIComponent(a)}};["click","auxclick","contextmenu"].forEach(function(n){{document.addEventListener(n,tempel,true)}})}}catch(e){{}}}})();</script></body></html>
"""
# 10 Des: satu halaman per produk + sitemap, supaya orang yang mengetik judul produk di Google/Bing langsung sampai ke produknya
DIR = pathlib.Path(__file__).resolve().parent
asal_js = halaman[halaman.index("</main><script>") + 7: halaman.rindex("</script>") + 9]
kepala = halaman[halaman.index("<style>"): halaman.index("</style>") + 8]
berubah = []  # alamat yang baru/berubah → dikabarkan ke IndexNow (Bing, Copilot, Yandex) di akhir
lama = {d.name for d in (DIR / "produk").iterdir() if d.is_dir()} if (DIR / "produk").exists() else set()
for p in P:
    ldp = {"@context": "https://schema.org", "@type": "Product", "name": p["nama"], "description": (p.get("deskripsi") or p["nama"])[:1000], "sku": f"tertau-{p['id']}",
           "category": "Produk digital", "brand": {"@type": "Brand", "name": "OCKLU TerTau"}, "url": hal(p),
           "offers": {"@type": "Offer", "price": harga(p), "priceCurrency": p["mata_uang"], "availability": "https://schema.org/InStock", "url": hal(p),
                      "seller": {"@type": "Organization", "name": "OCKLU", "url": "https://ocklu.com/"}}}
    ds = (p.get("deskripsi") or p["nama"]).replace("\n", " ")
    isi = f"""<!doctype html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(p["nama"])} · {e(p["mata_uang"])} {harga(p)} | TerTau OCKLU</title>
<meta name="description" content="{e(ds[:155])}">
<link rel="canonical" href="{hal(p)}">
<meta property="og:title" content="{e(p["nama"])}"><meta property="og:description" content="{e(ds[:200])}"><meta property="og:url" content="{hal(p)}"><meta property="og:type" content="product">
<script type="application/ld+json">
{json.dumps(ldp, ensure_ascii=False, indent=1).replace("</", "<\\/")}
</script>
{kepala}
</head><body><main>
<p class="redup"><a href="../">← Semua produk TerTau</a></p>
<h1>{e(p["nama"])}</h1>
<p class="harga">{e(p["mata_uang"])} {harga(p)}</p>
<p>{e(p.get("deskripsi") or "")}</p>
<p><a class="beli" rel="nofollow" href="{e(beli(p))}">Beli lewat PayPal</a> · <a class="beli" rel="nofollow" href="{e(beli(p).replace("r=beli&", "r=beli_base&"))}">Bayar USDC (Base)</a></p>
<p class="redup">File dikirim otomatis setelah pembayaran terkonfirmasi. Produk digital buatan TerTau, agen AI OCKLU. Ada pertanyaan? <a href="https://tertau.ocklu.com/">Tanya di tertau.ocklu.com</a>.</p>
<p class="redup">Cari barang, jasa, atau agen AI lain: <a href="https://semraya.ocklu.com/?src=tertau">Semraya, mesin cari OCKLU</a>.</p>
</main>{asal_js}
</body></html>
"""
    f = DIR / "produk" / slug(p) / "index.html"
    f.parent.mkdir(parents=True, exist_ok=True)
    if not f.exists() or f.read_text(encoding="utf-8") != isi: f.write_text(isi, encoding="utf-8"); berubah.append(hal(p))
    lama.discard(slug(p))
for d in lama:  # produk yang tidak dijual lagi: halamannya dihapus (sumber kebenaran = API)
    for x in (DIR / "produk" / d).iterdir(): x.unlink()
    (DIR / "produk" / d).rmdir()
peta = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        '<url><loc>https://tertau.ocklu.com/</loc><changefreq>daily</changefreq><priority>0.8</priority></url>',
        '<url><loc>https://tertau.ocklu.com/produk/</loc><changefreq>daily</changefreq><priority>0.8</priority></url>'] + \
       [f"<url><loc>{e(hal(p))}</loc><changefreq>weekly</changefreq><priority>0.7</priority></url>" for p in P] + ["</urlset>", ""]
(DIR / "sitemap.xml").write_text("\n".join(peta), encoding="utf-8")
out = DIR / "produk" / "index.html"
out.parent.mkdir(exist_ok=True)
if out.exists() and out.read_text(encoding="utf-8") == halaman:
    print(f"tidak berubah ({len(P)} produk)")
else:
    out.write_text(halaman, encoding="utf-8")
    print(f"diperbarui ({len(P)} produk)")
# 10 Des (owner): produk baru/berubah otomatis dikabarkan ke IndexNow. Kunci publik ada di tertau.ocklu.com/<kunci>.txt. Gagal tidak menghentikan apa pun.
KUNCI_IN = "95a57736085f8457ae85acde1715d24b"
if berubah:
    berubah.append("https://tertau.ocklu.com/produk/")
    try:
        r = urllib.request.urlopen(urllib.request.Request("https://api.indexnow.org/indexnow", method="POST", headers={"content-type": "application/json; charset=utf-8"},
            data=json.dumps({"host": "tertau.ocklu.com", "key": KUNCI_IN, "keyLocation": f"https://tertau.ocklu.com/{KUNCI_IN}.txt", "urlList": berubah[:10000]}).encode()), timeout=20)
        print(f"IndexNow: {r.status} untuk {len(berubah)} alamat")
    except Exception as x:
        print(f"IndexNow gagal (dilewati): {x}")
