/* Lienzo de medición sobre una foto. Se usa para medir halos de inhibición y
   para leer tamaños de banda en un gel. Todo ocurre en el teléfono: la foto
   nunca sale de aquí, no se sube a ningún lado. */
(function () {
  'use strict';

  var TINTA = '#2A3230', ACENTO = '#6E2740', VERDE = '#2F7A62';

  function Medidor(lienzo, alCambiar) {
    this.c = lienzo;
    this.ctx = lienzo.getContext('2d');
    this.base = document.createElement('canvas');
    this.img = null;
    this.puntos = [];           /* en coordenadas de pantalla del lienzo */
    this.alCambiar = alCambiar || function () {};
    this.arrastre = null;
    this.etiquetas = [];        /* {a, b, texto, color} por cada par medido */
    this.notas = [];            /* {p, texto, color} para puntos sueltos */
    this.modo = 'pares';        /* 'pares' mide distancias; 'puntos' marca bandas */
    this.ligar();
  }

  Medidor.prototype.cargar = function (archivo, listo) {
    var yo = this, img = new Image();
    img.onload = function () {
      yo.img = img;
      yo.puntos = [];
      yo.etiquetas = [];
      yo.notas = [];
      yo.ajustar();
      listo && listo();
    };
    img.onerror = function () { listo && listo('No se pudo abrir esa imagen.'); };
    img.src = URL.createObjectURL(archivo);
  };

  Medidor.prototype.ajustar = function () {
    if (!this.img) return;
    var ancho = this.c.parentNode.clientWidth || 320;
    var maxAlto = Math.max(260, Math.round(window.innerHeight * 0.46));
    var e = Math.min(ancho / this.img.width, maxAlto / this.img.height);
    var w = Math.round(this.img.width * e), h = Math.round(this.img.height * e);
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    this.c.style.width = w + 'px'; this.c.style.height = h + 'px';
    this.c.width = Math.round(w * dpr); this.c.height = Math.round(h * dpr);
    this.base.width = this.c.width; this.base.height = this.c.height;
    this.dpr = dpr; this.w = w; this.h = h;
    var bc = this.base.getContext('2d');
    bc.setTransform(dpr, 0, 0, dpr, 0, 0);
    bc.drawImage(this.img, 0, 0, w, h);
    this.pintar();
  };

  Medidor.prototype.pintar = function (lupa) {
    if (!this.img) return;
    var x = this.ctx, d = this.dpr;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, this.c.width, this.c.height);
    x.drawImage(this.base, 0, 0);
    x.setTransform(d, 0, 0, d, 0, 0);

    var yo = this;
    this.etiquetas.forEach(function (e) { yo.trazo(e.a, e.b, e.texto, e.color); });
    this.notas.forEach(function (n) { yo.rotulo(n.p, n.texto, n.color); });
    /* par en curso: el primer punto solo, esperando al segundo */
    if (this.modo === 'pares' && this.puntos.length % 2 === 1)
      this.marca(this.puntos[this.puntos.length - 1], ACENTO);
    if (lupa) this.lupa(lupa.x, lupa.y);
  };

  Medidor.prototype.marca = function (p, col) {
    var x = this.ctx;
    x.save();
    x.strokeStyle = '#fff'; x.lineWidth = 4;
    x.beginPath(); x.moveTo(p.x - 9, p.y); x.lineTo(p.x + 9, p.y);
    x.moveTo(p.x, p.y - 9); x.lineTo(p.x, p.y + 9); x.stroke();
    x.strokeStyle = col; x.lineWidth = 2;
    x.beginPath(); x.moveTo(p.x - 9, p.y); x.lineTo(p.x + 9, p.y);
    x.moveTo(p.x, p.y - 9); x.lineTo(p.x, p.y + 9); x.stroke();
    x.restore();
  };

  Medidor.prototype.trazo = function (a, b, texto, col) {
    var x = this.ctx;
    x.save();
    x.strokeStyle = '#fff'; x.lineWidth = 5; x.lineCap = 'round';
    x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke();
    x.strokeStyle = col || ACENTO; x.lineWidth = 2.4;
    x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke();
    x.restore();
    this.marca(a, col || ACENTO); this.marca(b, col || ACENTO);
    if (!texto) return;
    var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 - 13;
    x.save();
    x.font = '700 13px Jakarta, system-ui, sans-serif';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    var an = x.measureText(texto).width + 14;
    x.fillStyle = 'rgba(255,255,255,.94)';
    if (x.roundRect) { x.beginPath(); x.roundRect(mx - an / 2, my - 11, an, 22, 7); x.fill(); }
    else x.fillRect(mx - an / 2, my - 11, an, 22);
    x.fillStyle = col || ACENTO; x.fillText(texto, mx, my);
    x.restore();
  };

  Medidor.prototype.rotulo = function (p, texto, col) {
    var x = this.ctx;
    x.save();
    x.strokeStyle = '#fff'; x.lineWidth = 5; x.lineCap = 'round';
    x.beginPath(); x.moveTo(p.x - 22, p.y); x.lineTo(p.x + 22, p.y); x.stroke();
    x.strokeStyle = col || ACENTO; x.lineWidth = 2.4;
    x.beginPath(); x.moveTo(p.x - 22, p.y); x.lineTo(p.x + 22, p.y); x.stroke();
    if (texto) {
      x.font = '700 12px Jakarta, system-ui, sans-serif';
      x.textBaseline = 'middle';
      var an = x.measureText(texto).width + 12;
      var tx = p.x + 26, der = tx + an > this.w;
      if (der) tx = p.x - 26 - an;
      x.fillStyle = 'rgba(255,255,255,.94)';
      if (x.roundRect) { x.beginPath(); x.roundRect(tx, p.y - 10, an, 20, 6); x.fill(); }
      else x.fillRect(tx, p.y - 10, an, 20);
      x.fillStyle = col || ACENTO; x.textAlign = 'left';
      x.fillText(texto, tx + 6, p.y);
    }
    x.restore();
  };

  Medidor.prototype.notar = function (p, texto, color) {
    this.notas.push({ p: p, texto: texto, color: color });
    this.pintar();
  };

  /* Lupa: sin ella es imposible poner el punto donde de verdad va. */
  Medidor.prototype.lupa = function (px, py) {
    var x = this.ctx, R = 52, Z = 3.2;
    var cx = px, cy = py - R - 30;
    if (cy - R < 4) cy = py + R + 30;
    cx = Math.max(R + 2, Math.min(this.w - R - 2, cx));
    x.save();
    x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.closePath();
    x.fillStyle = '#fff'; x.fill(); x.clip();
    x.drawImage(this.base,
      (px - R / Z) * this.dpr, (py - R / Z) * this.dpr, (2 * R / Z) * this.dpr, (2 * R / Z) * this.dpr,
      cx - R, cy - R, 2 * R, 2 * R);
    x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 3;
    x.beginPath(); x.moveTo(cx - 14, cy); x.lineTo(cx + 14, cy);
    x.moveTo(cx, cy - 14); x.lineTo(cx, cy + 14); x.stroke();
    x.strokeStyle = ACENTO; x.lineWidth = 1.4;
    x.beginPath(); x.moveTo(cx - 14, cy); x.lineTo(cx + 14, cy);
    x.moveTo(cx, cy - 14); x.lineTo(cx, cy + 14); x.stroke();
    x.restore();
    x.save();
    x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2);
    x.strokeStyle = TINTA; x.lineWidth = 3; x.stroke();
    x.restore();
  };

  Medidor.prototype.pos = function (ev) {
    var r = this.c.getBoundingClientRect();
    var t = ev.touches && ev.touches[0] ? ev.touches[0] : (ev.changedTouches && ev.changedTouches[0]) || ev;
    return {
      x: Math.max(0, Math.min(this.w, t.clientX - r.left)),
      y: Math.max(0, Math.min(this.h, t.clientY - r.top))
    };
  };

  Medidor.prototype.ligar = function () {
    var yo = this;
    function baja(ev) {
      if (!yo.img) return;
      ev.preventDefault();
      yo.arrastre = yo.pos(ev);
      yo.pintar(yo.arrastre);
    }
    function mueve(ev) {
      if (!yo.arrastre) return;
      ev.preventDefault();
      yo.arrastre = yo.pos(ev);
      yo.pintar(yo.arrastre);
    }
    function sube(ev) {
      if (!yo.arrastre) return;
      ev.preventDefault();
      var p = yo.pos(ev);
      yo.arrastre = null;
      yo.puntos.push(p);
      yo.pintar();
      yo.alCambiar(yo.puntos.slice());
    }
    this.c.addEventListener('touchstart', baja, { passive: false });
    this.c.addEventListener('touchmove', mueve, { passive: false });
    this.c.addEventListener('touchend', sube, { passive: false });
    this.c.addEventListener('mousedown', baja);
    window.addEventListener('mousemove', mueve);
    window.addEventListener('mouseup', sube);
  };

  Medidor.prototype.deshacer = function () {
    this.puntos.pop();
    if (this.modo === 'puntos') this.notas.pop();
    else if (this.etiquetas.length * 2 > this.puntos.length) this.etiquetas.pop();
    this.pintar();
    this.alCambiar(this.puntos.slice());
  };
  Medidor.prototype.limpiar = function () {
    this.puntos = []; this.etiquetas = []; this.notas = []; this.pintar(); this.alCambiar([]);
  };
  Medidor.prototype.anotar = function (a, b, texto, color) {
    this.etiquetas.push({ a: a, b: b, texto: texto, color: color });
    this.pintar();
  };
  Medidor.prototype.dist = function (a, b) {
    return Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));
  };

  window.MEDIDOR = Medidor;
})();
