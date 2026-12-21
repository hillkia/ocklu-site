// Pantau Tamu · dasbor owner. Semua teks dari server dipasang pakai textContent (anti sisipan script dari tamu jahil).
(() => {
  const API = "https://api.ocklu.com/functions/v1/pantau";
  const $ = (id) => document.getElementById(id);
  const el = (tag, opsi = {}, ...anak) => { const e = document.createElement(tag); if (opsi.k) e.className = opsi.k; if (opsi.t != null) e.textContent = String(opsi.t); for (const a of anak) if (a) e.append(a); return e; };
  const kartu = (judul, lebar, ...isi) => el("section", { k: "k" + (lebar ? " lebar" : "") }, el("h2", { t: judul }), ...isi);
  const pinSimpan = () => sessionStorage.getItem("pt_pin") || "";
  async function panggil(r, opsi = {}) {
    const res = await fetch(`${API}?r=${r}${opsi.q || ""}`, { method: opsi.body ? "POST" : "GET", headers: { "x-owner": pinSimpan(), "content-type": "application/json" }, body: opsi.body ? JSON.stringify(opsi.body) : undefined });
    const d = await res.json().catch(() => ({ galat: "jawaban server rusak" }));
    if (!res.ok) throw new Error(d.galat || `server ${res.status}`);
    return d;
  }
  const tabel = (kolom, baris) => { const t = el("table"); const h = el("tr"); kolom.forEach((k) => h.append(el("th", { t: k }))); t.append(h);
    baris.forEach((b) => { const tr = el("tr"); b.forEach((x) => tr.append(x instanceof Node ? el("td", {}, x) : el("td", { t: x ?? "" }))); t.append(tr); }); return t; };
  const batang = (daftar, total) => { const w = el("div"); daftar.forEach(([nama, n]) => { const p = total ? Math.round(n / total * 100) : 0; const b = el("div", { k: "bar" }); b.style.width = Math.max(2, p) + "%";
    w.append(el("div", { t: `${nama} · ${n}${total ? ` (${p}%)` : ""}` }), b); }); return w; };

  function gambar(d) {
    const m = $("main"); m.replaceChildren();
    const g = d.siapa.per_golongan, ng = d.siapa.nama_golongan;
    // 1. ringkas
    const angka = el("div", { k: "angka" });
    [["Tamu asli", d.siapa.tamu_asli, "manusia + agen beneran"], ["Robot (dibuang dari hitungan)", g.robot || 0, `${d.siapa.robot_dibuang_peristiwa} langkah robot`], ["Balik lagi", d.balik.balik_lagi, `${d.balik.persen_balik}% tamu asli`], ["Minta dikabari", d.balik.minta_dikabari, "opt-in"], ["Lunas", d.uang.lunas, "transaksi"]]
      .forEach(([a, b, c]) => angka.append(el("div", {}, el("span", { k: "redup", t: a }), el("b", { t: b }), el("span", { k: "redup", t: c }))));
    const dk = d.detak; const sehat = dk && dk.ok;
    m.append(el("section", { k: "k lebar" }, el("b", { k: sehat ? "ok" : "bahaya", t: sehat ? `✅ LUKAS jalan normal · terakhir ${dk.umur_menit} menit lalu` : `⚠️ LUKAS bermasalah · terakhir jalan ${dk?.umur_menit ?? "?"} menit lalu` }),
      dk && dk.gagal && dk.gagal.length ? el("div", { k: "bahaya", t: "Gagal terakhir: " + dk.gagal.join(" · ") }) : null));
    m.append(kartu(`Ringkasan ${d.jendela_hari} hari`, true, angka,
      el("p", { k: "redup", t: `Tebakan besok: ${d.tebak.besok_tamu_asli} tamu asli · yakin: ${d.tebak.yakin} · dasar: ${d.tebak.dasar}` }),
      el("p", { k: "redup", t: `Peluang transaksi: ${d.tebak.peluang_transaksi_7_hari.kata}` }),
      el("p", { k: d.rantai_rekap.utuh ? "ok" : "bahaya", t: d.rantai_rekap.utuh ? `🔒 Rekap harian utuh (${d.rantai_rekap.hari} hari, gak ada yang ngedit)` : `⚠️ Rekap harian ${d.rantai_rekap.rusak_di} pernah diubah orang!` })));
    // 2. aksi uang
    const aks = el("div");
    d.aksi_uang.siap.forEach((a) => { const x = el("div", { k: "aksi" }, el("b", { t: a.judul }), el("div", { k: "redup", t: `Kenapa: ${a.kenapa}` }), el("div", { t: `Langkah: ${a.langkah}` }), el("div", { k: "redup", t: `Potensi: ${a.potensi}` }));
      if (a.contoh) x.append(el("div", { k: "redup", t: "Contoh kebutuhan: " + a.contoh.slice(0, 4).join(" · ") })); aks.append(x); });
    if (!d.aksi_uang.siap.length) aks.append(el("p", { k: "redup", t: "Belum ada aksi uang yang didukung data." }));
    const belum = el("ul"); d.aksi_uang.belum_bisa.forEach((t) => belum.append(el("li", { k: "redup", t })));
    m.append(kartu("💰 Aksi uang (dari data, urut paling kuat buktinya)", true, aks, el("h2", { t: "Yang belum bisa jadi duit (jujur)" }), belum));
    // 3. kerjaan agen LUKAS
    const lk = d.aksi_lukas || [];
    m.append(kartu("🤖 Yang udah dikerjain agen LUKAS (bisa dibatalin)", true, lk.length ? tabel(["Kapan", "Apa", ""], lk.map((a) => {
      const t = a.dibatalkan ? el("span", { k: "redup", t: "dibatalkan" }) : el("button", { k: "halus", t: "Batalin" });
      if (!a.dibatalkan) t.onclick = async () => { if (!confirm("Batalin aksi ini? (data gak dihapus, cuma dimatiin)")) return; try { await panggil("batal", { body: { id: a.id } }); muat(); } catch (e) { alert(e.message); } };
      return [new Date(a.pada).toLocaleString("id-ID"), a.judul, t]; })) : el("p", { k: "redup", t: "Belum ada." })));
    // 4. siapa
    const tot = Object.values(g).reduce((s, n) => s + n, 0);
    m.append(kartu("Siapa yang dateng", false, batang(Object.entries(g).map(([k, n]) => [ng[k] || k, n]), tot),
      el("p", { k: "redup", t: "Kenapa dianggap robot: " + d.siapa.kenapa_dianggap_robot.map(([a, n]) => `${a} (${n})`).join(" · ") }),
      el("p", { k: "redup", t: "Robot terbanyak: " + d.siapa.robot_teratas.map(([a, n]) => `${a} (${n})`).join(" · ") }),
      d.tamu_baru_lama ? el("p", { k: "redup", t: `Buku tamu: ${d.tamu_baru_lama.baru} pendatang baru · ${d.tamu_baru_lama.balik_lagi} yang lama balik · ${d.tamu_baru_lama.langganan_setia} setia (≥3 hari)` }) : null));
    // 5. per hari
    m.append(kartu("Per hari (WIB)", false, tabel(["Hari", "Asli", "Manusia", "Agen disuruh", "Agen", "Robot"], d.per_hari.slice(-14).map((h) => [h.hari, h.asli, h.manusia, h.agen_suruhan, h.agen_asli, h.robot]))));
    // 6. kenapa datang + dari mana
    m.append(kartu("Kenapa mereka dateng", false, batang(d.kenapa_datang.map((x) => [x.niat, x.n]), d.siapa.tamu_asli),
      el("h2", { t: "Dateng dari mana" }), batang(d.dari_mana.situs, d.siapa.tamu_asli), el("p", { k: "redup", t: "Negara: " + d.dari_mana.negara.map(([a, n]) => `${a} ${n}`).join(" · ") })));
    const daftar = (judul, x) => el("p", { k: "redup", t: `${judul}: ` + ((x || []).map(([a, n]) => `${a} (${n})`).join(" · ") || "-") });
    m.append(kartu("Jaringan & alat yang dipakai (tamu asli)", false, daftar("Kota/provinsi", d.dari_mana.wilayah), daftar("Perangkat", d.dari_mana.perangkat),
      daftar("Aplikasi/agen", d.dari_mana.aplikasi), daftar("Aplikasi MCP + versi", d.dari_mana.klien_mcp), daftar("Jenis jaringan", d.dari_mana.jaringan),
      el("p", { k: "redup", t: `Agen bawa agen: ${d.ajak?.sah ?? 0} ajakan sah (dapat bonus) · ${d.ajak?.tunggu ?? 0} nunggu dibuktiin` })));
    // 7. mau apa
    m.append(kartu("Mereka nyari apa", false, tabel(["Kata", "Kali", "Kosong"], d.mau_apa.dicari.map((x) => [x.kata, x.kali, x.kosong ? el("span", { k: "bahaya", t: x.kosong }) : "0"])),
      el("h2", { t: "Kebutuhan yang ditulis" }), tabel(["Butuh", "Ada produk?"], d.mau_apa.kebutuhan.map((x) => [x.butuh, x.sudah_ada_produk ? "ada" : "belum"]))));
    // 8. jalur + pergi + gerak
    m.append(kartu("Jalur sampai pergi", false, tabel(["Tahap", "Tamu", "Hilang"], d.jalur.tahap.map((t, i) => [t, d.jalur.corong[i], i ? d.jalur.turun_persen[i] + "%" : ""])),
      el("h2", { t: "Pergi karena (tebakan dari langkah terakhir)" }), batang(d.jalur.pergi_karena, d.siapa.tamu_asli),
      el("h2", { t: "Tebak gerak: abis langkah X biasanya ngapain" }), tabel(["Dari", "Lanjut ke"], d.gerak.map((x) => [`${x.dari} (${x.n})`, x.lanjut.map((l) => `${l.ke} ${l.persen}%`).join(" · ")]))));
    // 9. tamu panas
    m.append(kartu("🔥 Tamu paling deket beli (tanpa IP/kontak)", true, tabel(["Suhu", "Siapa", "Lokasi & alat", "Dari", "Nyari", "Tahap", "Datang", "Tebakan berikutnya"],
      d.panas.map((p) => [el("b", { k: p.suhu, t: `${p.suhu} ${p.skor_beli}` }), `${p.aplikasi}${p.klien ? " · " + p.klien : ""}`, [p.negara, p.wilayah, p.perangkat, p.jaringan].filter(Boolean).join(" · ") || "-", p.dari || "-", p.nyari.join(", ") || p.niat, p.tahap, `${p.hari_datang} hari`, p.tebak_berikut]))));
    // 10. uang + klik tanpa beli + pemasok papan
    m.append(kartu("Uang & klik tanpa beli", false, el("p", { t: `Lunas: ${d.uang.lunas} · menunggu: ${d.uang.menunggu}` }),
      el("p", { k: "redup", t: "Dilihat tamu asli: " + d.uang.produk_dilihat.map(([a, n]) => `${a} (${n})`).join(" · ") }),
      el("p", { k: "redup", t: "Minta link beli: " + d.uang.produk_diminta_link.map(([a, n]) => `${a} (${n})`).join(" · ") }),
      el("h2", { t: `Klik Bayar tanpa lunas (mulai ${d.klik_tanpa_beli_mulai.slice(0, 10)})` }),
      d.klik_tanpa_beli.length ? tabel(["Produk", "Mencet bayar", "Lunas", "Saran"], d.klik_tanpa_beli.map((x) => [x.produk, x.dibuat, x.lunas, x.saran])) : el("p", { k: "redup", t: "Mulai keisi setelah etalase kepasang." }),
      el("p", { k: "redup", t: `Papan kebutuhan fisik yang masih dicariin penjual: ${d.papan_fisik_terbuka}` })));
    // 10b. penyedot berat + data berbayar
    m.append(kartu("Penyedot berat (≥100 panggilan/hari) & data berbayar", false, el("p", { t: `Kunci data dalam terjual: ${d.akses_terjual}` }),
      d.penyedot.length ? tabel(["Aplikasi", "Golongan", "Per hari", "Alat"], d.penyedot.map((p) => [p.aplikasi, p.golongan, p.per_hari, p.alat_teratas])) : el("p", { k: "redup", t: "Belum ada." })));
    // 11. tren
    m.append(kartu("Tren pencarian mingguan (agregat, bisa dijual)", false, d.tren_terakhir ? tabel(["Kata", "Tamu beda"], d.tren_terakhir.baris.map((b) => [b.kata, b.tamu])) : el("p", { k: "redup", t: "Laporan pertama keluar Senin 08.00 WIB." })));
    // 11b. OCKLU Insight (laporan gratis ala McKinsey; terbit cuma kalau owner pencet)
    const ins = d.insight || { draf: [], terbit: [] }, sudah = new Set(ins.terbit.map((x) => x.laporan_id));
    const bikin = el("button", { k: "halus", t: "Bikin draf sekarang" }); bikin.onclick = async () => { try { await panggil("insight_bikin", { body: {} }); muat(); } catch (e) { alert(e.message); } };
    m.append(kartu("OCKLU Insight (laporan gratis, terbit di ocklu.com/hypermarket/insight/)", false, el("p", { k: "redup", t: "LUKAS bikin draf tiap tanggal 1. Publik cuma lihat yang lu pencet Terbitkan." }), bikin,
      ins.draf.length ? tabel(["Bulan", "Dibuat", ""], ins.draf.map((x) => { const b = sudah.has(x.id) ? el("span", { k: "ok", t: "terbit" }) : el("button", { t: "Terbitkan" });
        if (!sudah.has(x.id)) b.onclick = async () => { if (!confirm("Terbitkan laporan ini ke publik (2 bahasa)?")) return; try { await panggil("insight_terbit", { body: { id: x.id } }); muat(); } catch (e) { alert(e.message); } };
        return [x.bulan || "-", new Date(x.pada).toLocaleString("id-ID"), b]; })) : el("p", { k: "redup", t: "Belum ada draf." })));
    // 11c. produk data ala McKinsey: laporan sektor + antrean riset khusus
    const bs = el("button", { k: "halus", t: "Bikin laporan semua sektor sekarang" }); bs.onclick = async () => { try { await panggil("sektor_bikin", { body: {} }); muat(); } catch (e) { alert(e.message); } };
    const rs = (d.riset || []).map((x) => { let aksi;
      if (x.status === "antre") { aksi = el("div"); const ta = el("textarea"); ta.rows = 3; ta.placeholder = "Tempel laporan (markdown) yang ditulis sesi Claude"; ta.style.width = "100%";
        const tb = el("button", { t: "Setor ke pembeli" }); tb.onclick = async () => { if (!confirm("Setor laporan ini? Pembeli bisa langsung ambil pakai link-nya.")) return; try { await panggil("riset_setor", { body: { id: x.id, hasil_md: ta.value } }); muat(); } catch (e) { alert(e.message); } };
        aksi.append(ta, tb); } else aksi = el("span", { k: "ok", t: x.status });
      return [new Date(x.pada).toLocaleDateString("id-ID"), x.topik, aksi]; });
    m.append(kartu("Produk data: laporan sektor & riset khusus", true, el("p", { k: "redup", t: "Laporan sektor dibikin LUKAS tiap tanggal 1. Terakhir: " + ((d.sektor_terbaru || []).slice(0, 7).map((x) => x.jenis.replace("sektor:", "")).join(", ") || "belum ada") }), bs,
      el("h2", { t: "Antrean riset pesanan khusus" }), rs.length ? tabel(["Masuk", "Topik", "Setor"], rs) : el("p", { k: "redup", t: "Belum ada pesanan." })));
    // 12. setelan
    const s = d.setelan, tg = (k, label, nyala) => { const b = el("button", { k: "halus", t: `${label}: ${nyala ? "NYALA" : "MATI"} (pencet buat ganti)` });
      b.onclick = async () => { try { await panggil("setel", { body: { [k]: !nyala } }); muat(); } catch (e) { alert(e.message); } }; return b; };
    m.append(kartu("Setelan", false, tg("kabari_email", "Email kabar ke tamu yang minta (dari Gmail lu)", s.kabari_email), el("br"), el("br"), tg("tg_harian", "Ringkasan harian ke Telegram lu", s.tg_harian),
      el("p", { k: "redup", t: `Versi ${d.versi} · dihitung ${new Date(d.dihitung).toLocaleString("id-ID")}` })));
  }
  async function muat() {
    try { gambar(await panggil("data", { q: `&hari=${$("hari").value}` })); }
    catch (e) { if (/PIN|kebanyakan/i.test(e.message)) { sessionStorage.removeItem("pt_pin"); $("isi").hidden = true; $("masuk").hidden = false; $("galat").textContent = e.message; } else alert("Gagal ambil data: " + e.message); }
  }
  $("tombolMasuk").onclick = () => { sessionStorage.setItem("pt_pin", $("pin").value); $("pin").value = ""; $("masuk").hidden = true; $("isi").hidden = false; muat(); };
  $("pin").onkeydown = (e) => { if (e.key === "Enter") $("tombolMasuk").click(); };
  $("segar").onclick = muat; $("hari").onchange = muat;
  if (pinSimpan()) { $("masuk").hidden = true; $("isi").hidden = false; muat(); }
})();
