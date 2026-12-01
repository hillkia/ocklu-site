/* Pintu Tamu OCKLU (1 Des 2026): data dasbor Hyper Market dimuat setelah ada tanda manusia (gerak/sentuh/scroll/tombol).
   Kawanan robot server cloud yang tidak berinteraksi hanya mendapat kartu nama OCKLU. Owner/perangkat owner tetap lewat seperti biasa. */
(function () {
  var A = "https://njghzieuuopukuagrswu.supabase.co/functions/v1/hypermarket", T = null, antre = [], minta = false;
  try { var s = JSON.parse(sessionStorage.getItem("hm_tiket") || "null"); if (s && s.exp > Date.now() + 60000) T = s.t; } catch (e) {}
  var asli = window.fetch.bind(window);
  function lepas() { var q = antre; antre = []; q.forEach(function (f) { f(); }); }
  function ambil() {
    if (T || minta) return; minta = true;
    asli(A + "?r=tiket", { headers: { "x-manusia": "1" } }).then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.tiket) { T = d.tiket; try { sessionStorage.setItem("hm_tiket", JSON.stringify({ t: T, exp: d.exp })); } catch (e) {} }
      lepas();
    }).catch(lepas);
  }
  ["pointermove", "pointerdown", "touchstart", "keydown", "scroll", "wheel"].forEach(function (e) { addEventListener(e, ambil, { once: true, passive: true }); });
  window.fetch = function (u, o) {
    var url = typeof u === "string" ? u : (u && u.url) || "";
    var get = !o || !o.method || String(o.method).toUpperCase() === "GET";
    if (url.indexOf(A) !== 0 || !get) return asli(u, o);
    function jalan() { o = Object.assign({}, o || {}); var h = new Headers(o.headers || {}); if (T) h.set("x-tiket", T); o.headers = h; return asli(u, o); }
    if (T) return jalan();
    return new Promise(function (ok, gagal) { antre.push(function () { jalan().then(ok, gagal); }); });
  };
})();
