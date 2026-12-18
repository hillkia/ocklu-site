/* Darurat C (18 Des 2026): kalau api.ocklu.com mati, tampilkan "lagi perawatan" + katalog dari salinan statis
   (katalog-cadangan.json, diperbarui harian oleh GitHub Actions). Kalau API hidup, skrip ini diam. */
(function () {
  var API = "https://api.ocklu.com/functions/v1/hypermarket?r=pasar";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function aman(u) { return /^https?:\/\//i.test(u || "") ? u : ""; }
  function harga(p) { return p.harga == null ? "Harga nego" : (p.mata_uang || "") + " " + Number(p.harga).toLocaleString("id-ID"); }
  function tampil() {
    fetch("/hypermarket/katalog-cadangan.json", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (d) {
      var box = document.createElement("section");
      box.id = "hmPerawatan";
      box.style.cssText = "max-width:1100px;margin:12px auto;padding:14px 16px;border:2px solid #f5a524;border-radius:12px;background:#fff8e6;color:#3a2a00;font:15px/1.5 system-ui,sans-serif";
      var isi = '<b style="font-size:17px">🛠️ Hyper Market lagi perawatan.</b> Fitur langsung (pesan, tawar, daftar) sementara mati. ' +
        "Di bawah ini katalog dari salinan terakhir (" + esc(d.diperbarui) + "), " + esc(d.jumlah) + " penawaran. Coba lagi beberapa saat.";
      isi += '<div style="display:grid;gap:8px;margin-top:10px;max-height:70vh;overflow:auto">';
      (d.penawaran || []).forEach(function (p) {
        var u = aman(p.url);
        isi += '<div style="background:#fff;border:1px solid #eadcb0;border-radius:8px;padding:8px 10px"><b>' + esc(p.judul) + "</b>" +
          '<div style="font-size:13px;color:#6b5a2a">' + esc(p.penjual || "") + (p.wilayah ? " · " + esc(p.wilayah) : "") + " · " + esc(harga(p)) + "</div>" +
          (p.deskripsi ? '<div style="font-size:13px">' + esc(String(p.deskripsi).slice(0, 220)) + "</div>" : "") +
          (u ? '<a rel="nofollow ugc noopener" target="_blank" href="' + esc(u) + '" style="font-size:13px">Buka</a>' : "") + "</div>";
      });
      box.innerHTML = isi + "</div>";
      document.body.insertBefore(box, document.body.firstChild);
    }).catch(function () {});
  }
  var selesai = false;
  // Banner cuma kalau API beneran mati: galat jaringan, status 5xx, atau tidak menjawab 30 detik
  // (halaman HM sibuk banyak permintaan, jadi batas pendek bikin alarm palsu).
  var t = setTimeout(function () { if (!selesai) { selesai = true; tampil(); } }, 30000);
  fetch(API, { cache: "no-store" }).then(function (r) {
    if (selesai) return; selesai = true; clearTimeout(t);
    if (r.status >= 500) tampil();
  }).catch(function () { if (!selesai) { selesai = true; clearTimeout(t); tampil(); } });
})();
