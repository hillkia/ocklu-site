(() => {
  const API = "https://api.ocklu.com/functions/v1/pantau?r=insight";
  let en = localStorage.getItem("ins_bhs") === "en" || (!localStorage.getItem("ins_bhs") && !/^id/i.test(navigator.language));
  const $ = (id) => document.getElementById(id), L = (o) => (o && typeof o === "object" ? (en ? o.en : o.id) : o) ?? "";
  const el = (t, txt) => { const e = document.createElement(t); if (txt != null) e.textContent = String(txt); return e; };
  const tabel = (judul, baris) => { if (!baris?.length) return null; const w = el("div"); w.append(el("h2", judul)); const t = el("table");
    baris.forEach((b) => { const tr = el("tr"); b.forEach((x) => tr.append(el("td", x))); t.append(tr); }); w.append(t); return w; };
  let D = null;
  function gambar() {
    document.documentElement.lang = en ? "en" : "id"; $("bhs").textContent = en ? "ID" : "EN";
    if (!D || D.pesan) { $("judul").textContent = "OCKLU Insight"; $("ringkas").textContent = L(D?.pesan) || (en ? "Loading…" : "Memuat…"); return; }
    $("judul").textContent = L(D.judul); $("ringkas").textContent = L(D.ringkas);
    const isi = $("isi"); isi.replaceChildren();
    if (D.keadaan_pasar) { isi.append(el("h2", en ? "Market mood" : "Keadaan pasar"));
      isi.append(el("p", `${en ? "Real visitors" : "Tamu asli"}: ${L(D.keadaan_pasar.tamu)} · ${en ? "AI agents" : "Agen AI"}: ${L(D.keadaan_pasar.agen_ai)}`)); }
    if (D.aktivitas_agen) { isi.append(el("h2", en ? "AI agent activity" : "Aktivitas agen AI")); isi.append(el("p", L(D.aktivitas_agen))); }
    const ide = D.ide_umkm || []; if (ide.length) { isi.append(el("h2", en ? "Ideas for small businesses this week" : "Ide buat UMKM minggu ini")); const ol = el("ol"); ide.forEach((x) => ol.append(el("li", L(x)))); isi.append(ol); }
    const nt = (judul, xs) => tabel(judul, (xs || []).map((x) => [x.kata, `${x.sebelum} → ${x.sekarang}`]));
    [nt(en ? "Rising searches" : "Lagi naik", D.lagi_naik), nt(en ? "Falling searches" : "Lagi turun / lesu", D.lagi_turun)].forEach((x) => x && isi.append(x));
    [tabel(en ? "What people searched (≥3 visitors each)" : "Yang dicari (≥3 tamu per kata)", (D.yang_dicari || []).map((x) => [x.kata, `${x.tamu} ${en ? "visitors" : "tamu"}`])),
     tabel(en ? "Why they came" : "Kenapa mereka datang", (D.kenapa_datang || []).map((x) => [x.niat, x.persen + "%"])),
     tabel(en ? "Where they came from" : "Datang dari mana", (D.jalur_datang || []).map((x) => [x.situs, x.persen + "%"])),
     tabel(en ? "Country" : "Negara", (D.negara || []).map((x) => [x.negara, x.persen + "%"])),
     tabel(en ? "How far they went" : "Sejauh mana mereka jalan", (D.corong_persen || []).map((x) => [x.tahap, x.persen + "%"]))].forEach((x) => x && isi.append(x));
    const pel = L(D.pelajaran) || []; if (pel.length) { isi.append(el("h2", en ? "Lessons" : "Pelajaran")); const ul = el("ul"); pel.forEach((p) => ul.append(el("li", p))); isi.append(ul); }
    $("metode").textContent = L(D.metode); $("lengkap").textContent = L(D.versi_lengkap);
  }
  $("bhs").onclick = () => { en = !en; localStorage.setItem("ins_bhs", en ? "en" : "id"); gambar(); };
  fetch(API).then((r) => r.json()).then((d) => { D = d; gambar(); }).catch(() => { D = { pesan: { id: "Server lagi sibuk.", en: "Server is busy." } }; gambar(); });
  gambar();
})();
