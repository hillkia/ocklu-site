// Relay rapat OCKLU — pengganti Supabase Realtime (7 Des 2026). Paid in Full — Jesus is God ✝️
// Bentuknya sengaja mirip supabase-js: channel().on().subscribe(), track(), untrack(), send(), presenceState().
// Server: wss://api.ocklu.com/functions/v1/rapat-ws (server OCKLU sendiri, bukan Supabase).
(function () {
  var ALAMAT = 'wss://api.ocklu.com/functions/v1/rapat-ws';
  function Saluran(topik, opsi) {
    this.topik = topik;
    this.kunci = (opsi && opsi.config && opsi.config.presence && opsi.config.presence.key) || null;
    this.peng = [];            // [{jenis, event, cb}]
    this.state = {};
    this.ws = null; this.statusCb = null; this.tutup = false; this.coba = 0; this.trackIsi = null; this.denyut = null;
  }
  Saluran.prototype.on = function (jenis, saring, cb) { this.peng.push({ jenis: jenis, event: saring && saring.event, cb: cb }); return this; };
  Saluran.prototype.presenceState = function () { return this.state; };
  Saluran.prototype._kirim = function (o) { if (this.ws && this.ws.readyState === 1) { this.ws.send(JSON.stringify(o)); return true; } return false; };
  Saluran.prototype.subscribe = function (cb) { this.statusCb = cb || null; this._sambung(); return this; };
  Saluran.prototype._status = function (s) { if (this.statusCb) try { this.statusCb(s); } catch (e) { console.warn('relay', e); } };
  Saluran.prototype._sambung = function () {
    var self = this; if (self.tutup) return;
    var ws = new WebSocket(ALAMAT + '?topic=' + encodeURIComponent(self.topik)); self.ws = ws;
    ws.onmessage = function (e) {
      var m; try { m = JSON.parse(e.data); } catch (x) { return; }
      if (m.t === 'ok') {
        self.coba = 0;
        if (self.trackIsi) self._kirim({ t: 'track', key: self.kunci, state: self.trackIsi });
        clearInterval(self.denyut); self.denyut = setInterval(function () { self._kirim({ t: 'ping' }); }, 25000);
        self._status('SUBSCRIBED');
      } else if (m.t === 'sync') {
        self.state = m.state || {};
        self.peng.forEach(function (p) { if (p.jenis === 'presence' && (!p.event || p.event === 'sync')) try { p.cb(); } catch (x) { console.warn('relay', x); } });
      } else if (m.t === 'bc') {
        self.peng.forEach(function (p) { if (p.jenis === 'broadcast' && p.event === m.event) try { p.cb({ type: 'broadcast', event: m.event, payload: m.payload }); } catch (x) { console.warn('relay', x); } });
      }
    };
    ws.onclose = function () {
      clearInterval(self.denyut); if (self.tutup) return;
      self._status('CHANNEL_ERROR');
      var tunggu = Math.min(15000, 1000 * Math.pow(2, self.coba++));
      setTimeout(function () { self._sambung(); }, tunggu);
    };
  };
  Saluran.prototype.track = function (isi) {
    this.trackIsi = isi; if (!this.kunci) this.kunci = 'k' + Math.random().toString(36).slice(2, 12);
    this._kirim({ t: 'track', key: this.kunci, state: isi }); return Promise.resolve('ok');
  };
  Saluran.prototype.untrack = function () { this.trackIsi = null; this._kirim({ t: 'untrack' }); return Promise.resolve('ok'); };
  Saluran.prototype.send = function (o) { return Promise.resolve(this._kirim({ t: 'send', event: o.event, payload: o.payload }) ? 'ok' : 'error'); };
  Saluran.prototype.close = function () { this.tutup = true; clearInterval(this.denyut); if (this.ws) try { this.ws.close(); } catch (e) {} };
  window.RelayOCKLU = {
    channel: function (topik, opsi) { return new Saluran(topik, opsi); },
    removeChannel: function (ch) { if (ch) ch.close(); }
  };
})();
