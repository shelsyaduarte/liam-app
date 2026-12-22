/* Ilustraciones originales del laboratorio. Dibujos planos de trazo,
   en la paleta pastel de la app. Todo es SVG: no hay imágenes externas. */
(function () {
  'use strict';

  var T = '#2A3230';                 // tinta del trazo
  var V = { verde: '#9ECFBB', verdeO: '#5FAE92', azul: '#A8C7E6', azulO: '#6B9CCB',
    rosa: '#E7B9C8', rosaO: '#C98BA2', violeta: '#C3B5E6', violetaO: '#9480C9',
    ambar: '#EFCB92', ambarO: '#D4A052', rojo: '#E8A9A2', rojoO: '#CE7A72',
    crema: '#F6EFE2', vidrio: '#E8F0F2', vidrio2: '#D3E3E7', gris: '#C9D2CE', blanco: '#FFFFFF' };

  function svg(vb, inner, cls) {
    return '<svg class="ilu ' + (cls || '') + '" viewBox="' + vb + '" fill="none" stroke="' + T +
      '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
  }
  function f(d, col) { return '<path d="' + d + '" fill="' + col + '"/>'; }
  function l(d) { return '<path d="' + d + '"/>'; }
  function c(x, y, r, col) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (col || 'none') + '"/>'; }
  function e(x, y, rx, ry, col) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + (col || 'none') + '"/>'; }
  function r(x, y, w, h, rd, col) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rd + '" fill="' + (col || 'none') + '"/>';
  }
  function g(inner, tr) { return '<g transform="' + tr + '">' + inner + '</g>'; }
  /* trazos finos sin contorno, para detalles */
  function fino(inner, w) { return '<g stroke-width="' + (w || 1.5) + '">' + inner + '</g>'; }

  /* ── Piezas reutilizables ─────────────────────────────────────── */
  var P = {};

  P.mesa = function (y) { return l('M8 ' + y + 'H312'); };

  P.tubo = function (col, nivel) {           // 26 de ancho, 64 de alto, origen arriba-izquierda
    var h = nivel === undefined ? 30 : nivel;
    return r(0, 0, 26, 7, 2.5, V.vidrio) +
      f('M3 7h20v30l-10 22-10-22z', V.vidrio) +
      f('M' + (3 + (30 - h) * 0.33) + ' ' + (67 - h - 12) + 'h' + (20 - (30 - h) * 0.66) + 'v' + Math.min(h, 30) + 'l-' + (10 - (30 - h) * 0.33) + ' ' + (22 * Math.min(1, h / 30)) + 'l-' + (10 - (30 - h) * 0.33) + ' -' + (22 * Math.min(1, h / 30)) + 'z', col) +
      l('M3 7h20');
  };

  P.tuboSimple = function (col) {
    return f('M0 0h24v8l-3 4v42a9 9 0 0 1-18 0V12L0 8z', V.vidrio) +
      f('M4 32h16v22a8 8 0 0 1-16 0z', col) + l('M3 11h18');
  };

  P.matraz = function (col) {               // 54 x 58
    return f('M20 2v16L4 48a5 5 0 0 0 4 8h38a5 5 0 0 0 4-8L34 18V2z', V.vidrio) +
      f('M12 38h30l8 12a5 5 0 0 1-4 6H8a5 5 0 0 1-4-6z', col) +
      l('M17 2h20');
  };

  P.placa = function (col, colonias) {      // círculo de radio 26 centrado en 0,0
    var s = c(0, 0, 26, col) + c(0, 0, 21, 'none');
    (colonias || []).forEach(function (p) {
      s += fino(c(p[0], p[1], p[2] || 2.6, p[3] || V.crema), 1.4);
    });
    return s;
  };

  P.gota = function (col, s) {
    s = s || 1;
    return g(f('M0 -11c5.6 6.4 8.4 10 8.4 13.2A8.4 8.4 0 1 1-8.4 2.2C-8.4-1-5.6-4.6 0-11z', col), 'scale(' + s + ')');
  };

  P.llama = function () {
    return f('M0 0c4.5 5.4 6.8 8.4 6.8 11.4A6.8 6.8 0 1 1-6.8 11.4C-6.8 8.4-4.5 5.4 0 0z', V.ambar) +
      fino(f('M0 6c2.2 2.8 3.2 4.2 3.2 5.6a3.2 3.2 0 1 1-6.4 0c0-1.4 1-2.8 3.2-5.6z', V.rojo), 1.3);
  };

  P.helice = function (w, h, col) {
    var A = w / 2, cx = w / 2, vueltas = 1.5, n = 54, fase = Math.PI * 2 * vueltas;
    function x(t, signo) { return cx + signo * A * Math.sin(t * fase); }
    function hebra(signo) {
      var d = '';
      for (var i = 0; i <= n; i++) {
        var t = i / n;
        d += (i ? 'L' : 'M') + x(t, signo).toFixed(1) + ' ' + (h * t).toFixed(1);
      }
      return d;
    }
    var s = fino('<path d="' + hebra(1) + '" fill="none" stroke="' + T + '" stroke-linecap="round"/>', 2.6) +
      fino('<path d="' + hebra(-1) + '" fill="none" stroke="' + T + '" stroke-linecap="round"/>', 2.6);
    /* dos peldaños por media vuelta, en la parte ancha */
    for (var m = 0; m < vueltas * 2; m++) {
      [0.32, 0.68].forEach(function (d) {
        var t = (m + d) / (vueltas * 2), y = (h * t).toFixed(1);
        s += fino('<path d="M' + x(t, 1).toFixed(1) + ' ' + y + 'H' + x(t, -1).toFixed(1) + '" stroke="' +
          (col || V.violetaO) + '" stroke-linecap="round"/>', 2.6);
      });
    }
    return s;
  };

  P.bacilo = function (col, rot) {
    return g(r(-9, -4.5, 18, 9, 4.5, col), 'rotate(' + (rot || 0) + ')');
  };
  P.coco = function (col) { return c(0, 0, 5.2, col); };

  P.asa = function () {
    return l('M34 0 14 20') + l('M34 0a3 3 0 0 1 0 4L22 16') + c(8, 26, 8, 'none');
  };

  P.pipeta = function (col) {
    return f('M4 0h14l-2 11 3 5v13l-8 28-8-28V16l3-5z', V.gris) + f('M5 22h12v7l-6 22-6-22z', col) + l('M4.5 16h13');
  };

  /* ── Escenas de protocolo (320 × 150) ─────────────────────────── */
  var E = {};

  E['adn-wizard'] = function () {
    return svg('0 0 320 150',
      g(P.tuboSimple(V.verde), 'translate(40 42)') +
      g(P.tuboSimple(V.vidrio2), 'translate(86 42)') +
      fino('<path d="M96 76c6-5 12 5 18 0s12 5 18 0" stroke="' + V.verdeO + '"/>', 2.4) +
      g(c(0, 0, 30, V.vidrio) + c(0, 0, 23, V.blanco) + l('M0 -30v8M26 15l-7-4M-26 15l7-4') + c(0, 0, 4, T),
        'translate(212 74)') +
      fino(l('M250 40c10-6 22-6 32 0') + l('M254 48c9-5 19-5 28 0'), 1.6) +
      P.mesa(126) +
      g(P.gota(V.rosa, .8), 'translate(150 44)'));
  };

  E['adn-hervido'] = function () {
    var s = r(60, 76, 120, 44, 10, V.gris) + r(74, 66, 92, 14, 4, V.vidrio2);
    [82, 104, 126, 148].forEach(function (x) { s += g(r(0, 0, 14, 26, 4, V.rosa), 'translate(' + x + ' 56)'); });
    s += fino('<path d="M96 46c0-6 8-6 8-12M124 44c0-6 8-6 8-12M152 46c0-6 8-6 8-12" stroke="' + V.azulO + '"/>', 2);
    s += r(206, 86, 54, 34, 8, V.azul) + fino(l('M214 96h38M214 104h30M214 112h34'), 1.6);
    s += P.mesa(126);
    return svg('0 0 320 150', s);
  };

  E.cuantificacion = function () {
    return svg('0 0 320 150',
      r(70, 54, 86, 66, 10, V.vidrio2) + r(82, 64, 62, 34, 5, V.blanco) +
      fino('<path d="M88 90c8 0 10-18 16-18s8 18 16 18 8-10 16-10" stroke="' + V.azulO + '"/>', 2.4) +
      l('M92 108h42') +
      g(P.gota(V.azul, .7), 'translate(186 60)') +
      r(172, 76, 28, 44, 7, V.vidrio) + f('M176 98h20v18a6 6 0 0 1-20 0z', V.azul) +
      g(P.helice(22, 50, V.rosaO), 'translate(238 56)') +
      P.mesa(126));
  };

  E.pcr = function () {
    var s = r(44, 64, 130, 56, 10, V.gris) + r(44, 50, 130, 20, 8, V.vidrio2) + l('M58 60h102');
    [60, 78, 96, 114, 132, 150].forEach(function (x, i) {
      s += fino(c(x + 5, 80, 5.4, i % 2 ? V.rosa : V.ambar), 1.6);
    });
    s += r(196, 46, 96, 74, 10, V.blanco);
    s += fino('<path d="M206 104c0-26 8-26 8-44M222 104c0-26 8-26 8-44M238 104c0-26 8-26 8-44" stroke="' + V.verdeO + '"/>', 2);
    s += fino('<path d="M206 68h76" stroke="' + V.rojoO + '" stroke-dasharray="5 5"/>', 2);
    s += P.mesa(126);
    return svg('0 0 320 150', s);
  };

  E.electroforesis = function () {
    var s = r(44, 46, 160, 74, 10, V.vidrio2) + r(56, 56, 136, 54, 6, V.violeta);
    [0, 1, 2, 3, 4].forEach(function (i) {
      var x = 66 + i * 26;
      s += fino(r(x, 60, 16, 5, 2, V.blanco), 1.4);
      var n = i === 0 ? [16, 30, 42, 52, 62, 74] : i % 2 ? [30, 56] : [42];
      n.forEach(function (y) { s += fino(r(x, 60 + y * .55, 16, 4.5, 2, V.crema), 1.2); });
    });
    s += l('M44 56h-14M204 56h14') + c(26, 56, 5, V.rojo) + c(222, 56, 5, T);
    s += r(238, 62, 54, 58, 9, V.gris) + fino(l('M248 78h34M248 90h26M248 102h30'), 1.6);
    s += P.mesa(126);
    return svg('0 0 320 150', s);
  };

  E['identificacion-16s'] = function () {
    var s = g(P.helice(34, 76, V.azulO), 'translate(44 36)');
    s += g(c(0, 0, 24, V.vidrio) + l('M17 17 32 32'), 'translate(150 66)');
    s += r(204, 48, 88, 60, 9, V.blanco);
    s += fino('<path d="M212 92c4 0 5-18 9-18s5 18 9 18 5-24 9-24 5 24 9 24 5-14 9-14 5 14 9 14" stroke="' + V.verdeO + '"/>', 2.2);
    s += fino(l('M212 100h72'), 1.6);
    s += P.mesa(126);
    return svg('0 0 320 150', s);
  };

  E.medios = function () {
    var s = g(P.matraz(V.ambar), 'translate(40 56)');
    s += g(r(0, 0, 40, 56, 6, V.crema) + r(6, -8, 28, 10, 3, V.gris) + fino(r(8, 14, 24, 22, 3, V.blanco), 1.4),
      'translate(118 60)');
    s += g(r(-36, -2, 72, 18, 4, V.ambar) + r(-39, -10, 78, 10, 3, V.vidrio), 'translate(240 100)');
    s += fino('<path d="M224 66c0 12 8 16 8 26" stroke="' + V.ambarO + '"/>', 3.4);
    s += P.mesa(126);
    return svg('0 0 320 150', s);
  };

  E.estria = function () {
    var col = [[-12, -12], [-15, -5], [-7, -14], [4, -13], [10, -4], [13, 7], [2, 13], [-8, 10], [-3, 2], [7, 2]];
    var s = g(P.placa(V.ambar, col.map(function (p) { return [p[0], p[1], 2.4, V.crema]; })), 'translate(104 76)');
    s += '<g class="estria-traza">' + fino('<path d="M84 60c14-8 26-6 34 2"/><path d="M88 72c12-6 22-4 28 4"/><path d="M94 86c10-4 18-2 22 6"/>', 2).replace(/<g /, '<g stroke="' + V.ambarO + '" ') + '</g>';
    s += g(P.asa(), 'translate(196 44)');
    s += g(P.llama(), 'translate(272 74)') + l('M262 118h20M272 118V92');
    s += P.mesa(126);
    return svg('0 0 320 150', s);
  };

  E.ufc = function () {
    var s = '';
    [30, 72, 114].forEach(function (x, i) {
      s += g(P.tuboSimple([V.rojo, V.rosa, V.vidrio2][i]), 'translate(' + x + ' 46)');
      if (i < 2) s += fino('<path d="M' + (x + 28) + ' 70h10" stroke="' + T + '" marker-end=""/>', 1.8) +
        l('M' + (x + 34) + ' 66 ' + (x + 39) + ' 70 ' + (x + 34) + ' 74');
    });
    var col = [[-14, -8], [-4, -14], [8, -10], [14, 2], [4, 10], [-10, 6], [0, -2], [-16, 4], [10, 14]];
    s += g(P.placa(V.crema, col.map(function (p) { return [p[0], p[1], 2.8, V.rosa]; })), 'translate(224 76)');
    s += P.mesa(126);
    return svg('0 0 320 150', s);
  };

  E.gram = function () {
    var s = r(34, 56, 110, 62, 5, V.vidrio) + fino(e(90, 88, 34, 20, V.violeta), 1.6);
    [[74, 82], [92, 76], [104, 92], [82, 96], [98, 88]].forEach(function (p, i) {
      s += fino(g(i % 2 ? P.coco(V.violetaO) : P.bacilo(V.rosaO, 24), 'translate(' + p[0] + ' ' + p[1] + ')'), 1.4);
    });
    s += g(f('M0 0h18v10l-4 6v30a5 5 0 0 1-10 0V16L0 10z', V.violeta) + l('M1 13h16'), 'translate(174 44)');
    s += g(P.gota(V.violeta, .8), 'translate(183 112)');
    s += g(f('M0 0h18v10l-4 6v30a5 5 0 0 1-10 0V16L0 10z', V.rojo) + l('M1 13h16'), 'translate(232 44)');
    s += g(P.gota(V.rojo, .8), 'translate(241 112)');
    return svg('0 0 320 150', s);
  };

  E.ziehl = function () {
    var s = r(40, 50, 116, 64, 5, V.vidrio) + fino(e(98, 82, 36, 22, V.azul), 1.6);
    [[80, 74], [96, 84], [112, 76], [88, 92], [108, 92]].forEach(function (p, i) {
      s += fino(g(P.bacilo(V.rojoO, i % 2 ? 30 : -20), 'translate(' + p[0] + ' ' + p[1] + ')'), 1.4);
    });
    s += g(P.llama(), 'translate(196 96)') + l('M186 126h20M196 126v-18');
    s += fino('<path d="M214 68c8-4 14-2 18 4M218 56c9-5 17-2 21 5" stroke="' + V.gris + '"/>', 2);
    s += g(f('M0 0h18v10l-4 6v30a5 5 0 0 1-10 0V16L0 10z', V.rojo) + l('M1 13h16'), 'translate(262 40)');
    return svg('0 0 320 150', s);
  };

  E.glicerol = function () {
    var s = r(60, 100, 200, 20, 6, V.vidrio2);
    [78, 112, 146, 180, 214].forEach(function (x, i) {
      s += g(r(0, 0, 20, 44, 5, V.vidrio) + r(2, 22, 16, 20, 3, [V.verde, V.rosa, V.azul, V.ambar, V.violeta][i]) +
        r(3, -7, 14, 8, 3, V.gris), 'translate(' + x + ' 56)');
    });
    s += fino('<g stroke="' + V.azulO + '"><path d="M276 44v34M262 52l28 18M290 52l-28 18"/></g>', 2.2);
    return svg('0 0 320 150', s);
  };

  E['kirby-bauer'] = function () {
    var d = [[-13, -11], [13, -11], [0, 2], [-13, 13], [13, 13]];
    var s = g(P.placa(V.crema, []), 'translate(112 74)');
    d.forEach(function (p) {
      s += fino(c(112 + p[0], 74 + p[1], 9.5, V.vidrio2), 1.2);
      s += fino(c(112 + p[0], 74 + p[1], 4.4, V.blanco), 1.4);
    });
    s += r(196, 56, 14, 64, 4, V.ambar) + fino(l('M196 66h7M196 76h10M196 86h7M196 96h10M196 106h7'), 1.4);
    s += g(c(0, 0, 20, V.vidrio) + l('M14 14 26 26'), 'translate(254 68)');
    s += P.mesa(126);
    return svg('0 0 320 150', s);
  };

  E.blee = function () {
    var cx = 108, cy = 74;
    var s = c(cx, cy, 46, V.crema) + c(cx, cy, 40, 'none');
    /* halos deformados hacia el disco central: la sinergia */
    s += fino(f('M78 60a15 15 0 1 0 0 30c13 0 22-6 22-15s-9-15-22-15z', V.vidrio2), 1.3);
    s += fino(f('M138 60a15 15 0 1 1 0 30c-13 0-22-6-22-15s9-15 22-15z', V.vidrio2), 1.3);
    s += fino(c(78, 75, 4.6, V.blanco) + c(138, 75, 4.6, V.blanco) + c(108, 75, 4.6, V.ambar), 1.5);
    s += '<text x="108" y="130" text-anchor="middle" font-size="11.5" font-family="Jakarta,sans-serif" font-weight="600" fill="' + T + '" stroke="none">sinergia con clavulanato</text>';
    s += g(P.helice(20, 48, V.violetaO), 'translate(214 44)');
    s += '<text x="258" y="82" font-size="20" font-family="Jakarta,sans-serif" font-weight="700" fill="' + T + '" stroke="none">bla</text>';
    s += fino('<text x="258" y="100" font-size="11.5" font-family="Jakarta,sans-serif" fill="' + T + '" stroke="none">confirmación</text>', 1);
    return svg('0 0 320 150', s);
  };

  E.campana = function () {
    var s = r(52, 24, 170, 96, 10, V.gris) + r(64, 34, 146, 30, 5, V.vidrio2) +
      r(64, 70, 146, 38, 5, V.vidrio) + l('M64 70h146') + l('M126 64h24');
    s += g(fino(P.tuboSimple(V.verde), 1.5), 'translate(90 76) scale(.5)');
    s += g(fino(P.placa(V.ambar, [[-8, -4, 2, V.crema], [6, 4, 2, V.crema]]), 1.5), 'translate(150 92) scale(.5)');
    s += fino('<g stroke="' + V.azulO + '"><path d="M84 40v16M118 40v16M152 40v16M186 40v16"/></g>', 1.8);
    s += l('M238 108c0-16 14-10 14-26');
    s += P.mesa(126);
    return svg('0 0 320 150', s);
  };

  E.residuos = function () {
    var s = r(36, 48, 90, 72, 10, V.vidrio2) + c(104, 84, 11, V.blanco) + l('M104 73v22M93 84h22');
    s += fino(l('M48 64h18M48 104h18'), 1.6);
    s += f('M152 60h50l8 56a6 6 0 0 1-6 7h-54a6 6 0 0 1-6-7z', V.rojo) + l('M148 60h58') + l('M168 52h18v8h-18z');
    s += fino(c(177, 92, 10, 'none') + c(177, 92, 3, T), 2);
    s += r(238, 70, 54, 50, 8, V.ambar) + l('M238 84h54') + fino(l('M252 62v8M266 62v8M280 62v8'), 2);
    s += P.mesa(126);
    return svg('0 0 320 150', s);
  };

  /* ── Escena principal y de áreas ──────────────────────────────── */
  E.inicio = function () {
    var MESA = 126;
    function obj(inner, i) { return '<g class="ent-obj" style="--i:' + i + '">' + inner + '</g>'; }
    /* cada pieza apoyada en la línea de la mesa, sin encimarse */
    var s = obj(g(P.matraz(V.verde), 'translate(20 ' + (MESA - 56) + ')'), 0);
    s += obj(g(P.tuboSimple(V.rosa), 'translate(90 ' + (MESA - 63) + ')'), 1);
    s += obj(g(P.tuboSimple(V.azul), 'translate(120 ' + (MESA - 63) + ')'), 2);
    s += obj(g(P.placa(V.ambar, [[-11, -7, 3, V.crema], [6, -11, 3, V.crema], [11, 5, 3, V.crema], [-6, 9, 3, V.crema], [1, -1, 3, V.crema]]),
      'translate(186 ' + (MESA - 26) + ')'), 3);
    s += obj(g(P.helice(26, 60, V.violetaO), 'translate(234 ' + (MESA - 60) + ')'), 4);
    s += obj(g(P.pipeta(V.verde), 'translate(286 ' + (MESA - 57) + ')'), 5);
    s += '<g class="ent-mesa">' + P.mesa(MESA) + '</g>';
    return svg('0 0 320 150', s);
  };


  var AREA = {
    micro: function () {
      return svg('0 0 120 120', g(P.placa(V.ambar, [[-9, -7, 3, V.crema], [5, -10, 3, V.crema], [11, 3, 3, V.crema], [-4, 9, 3, V.crema], [-13, 4, 3, V.crema]]), 'translate(60 60)'));
    },
    molecular: function () {
      return svg('0 0 120 120', g(P.helice(34, 84, V.azulO), 'translate(43 18)'));
    },
    resistencia: function () {
      var s = g(P.placa(V.crema, []), 'translate(60 60)');
      [[-12, -10], [12, -10], [0, 12]].forEach(function (p) {
        s += fino(c(60 + p[0], 60 + p[1], 10, V.vidrio2), 1.2) + fino(c(60 + p[0], 60 + p[1], 4.4, V.blanco), 1.4);
      });
      return svg('0 0 120 120', s);
    },
    bioseguridad: function () {
      return svg('0 0 120 120',
        r(22, 20, 76, 80, 9, V.gris) + r(31, 29, 58, 24, 4, V.vidrio2) + r(31, 59, 58, 30, 4, V.vidrio) +
        fino('<g stroke="' + V.azulO + '"><path d="M44 34v12M60 34v12M76 34v12"/></g>', 1.8));
    }
  };

  /* ── Personajes de Microbiología mínima ───────────────────────── */
  var BICHOS = {
    bacteria: function () {
      return svg('0 0 120 120',
        g(r(-30, -16, 60, 32, 16, V.verde) +
          fino(c(-10, -3, 3.4, T) + c(10, -3, 3.4, T), 1) +
          fino('<path d="M-9 7c5 5 13 5 18 0" stroke="' + T + '"/>', 2) +
          fino('<path d="M30 -8c10-4 14 4 20 2M30 8c10 4 14-4 20-2M-30 0c-10 0-12 8-18 8" stroke="' + V.verdeO + '"/>', 2),
          'translate(60 60)'));
    },
    virus: function () {
      var s = c(60, 60, 24, V.violeta);
      for (var i = 0; i < 10; i++) {
        var a = i * Math.PI / 5, x = 60 + Math.cos(a) * 24, y = 60 + Math.sin(a) * 24;
        s += fino(l('M' + x + ' ' + y + 'L' + (60 + Math.cos(a) * 34) + ' ' + (60 + Math.sin(a) * 34)), 2) +
          fino(c(60 + Math.cos(a) * 36, 60 + Math.sin(a) * 36, 3.4, V.violetaO), 1.4);
      }
      s += fino(c(52, 56, 3.2, T) + c(68, 56, 3.2, T), 1) +
        fino('<path d="M52 68c5 4 11 4 16 0" stroke="' + T + '"/>', 2);
      return svg('0 0 120 120', s);
    },
    hongo: function () {
      return svg('0 0 120 120',
        f('M24 58c0-22 16-34 36-34s36 12 36 34z', V.rosa) +
        fino(c(44, 44, 5, V.rosaO) + c(72, 40, 6, V.rosaO) + c(60, 52, 4, V.rosaO), 1.4) +
        f('M46 58h28v30a14 14 0 0 1-28 0z', V.crema) +
        fino(c(54, 70, 3, T) + c(68, 70, 3, T), 1) +
        fino('<path d="M55 80c3 3 8 3 11 0" stroke="' + T + '"/>', 2));
    },
    alga: function () {
      return svg('0 0 120 120',
        e(60, 60, 30, 22, V.verde) +
        fino('<g stroke="' + V.verdeO + '"><path d="M38 52c10 4 14 10 14 18M60 44c0 10-2 18-6 26M82 52c-8 6-12 12-12 20"/></g>', 2) +
        fino(c(52, 56, 3.2, T) + c(70, 56, 3.2, T), 1) +
        fino('<path d="M53 68c5 4 11 4 16 0" stroke="' + T + '"/>', 2));
    },
    microscopio: function () {
      return svg('0 0 120 120',
        f('M22 100h76a5 5 0 0 1 5 5v5H17v-5a5 5 0 0 1 5-5z', V.gris) +
        fino('<path d="M72 46c14 10 16 32 4 46" stroke="' + T + '"/>', 2.4) +
        f('M48 16h28a8 8 0 0 1 8 8v22a8 8 0 0 1-8 8H48a8 8 0 0 1-8-8V24a8 8 0 0 1 8-8z', V.azul) +
        r(54, 54, 16, 14, 3, V.gris) +
        f('M26 80h48v8H26z', V.vidrio2) + fino(r(40, 74, 22, 6, 2, V.blanco), 1.4) +
        fino(c(54, 32, 3.6, T) + c(70, 32, 3.6, T), 1) +
        fino('<path d="M54 42c4 4 12 4 16 0" stroke="' + T + '"/>', 2.2));
    },
    parasito: function () {
      return svg('0 0 120 120',
        f('M30 60c0-18 14-30 30-30s30 12 30 30-14 32-30 32-30-14-30-32z', V.ambar) +
        fino('<path d="M90 60c10-6 18-2 24 6" stroke="' + V.ambarO + '"/>', 2.4) +
        fino(c(52, 54, 3.4, T) + c(70, 54, 3.4, T), 1) +
        fino('<path d="M50 68c7 6 15 6 22 0" stroke="' + T + '"/>', 2) +
        fino('<g stroke="' + V.ambarO + '"><path d="M42 84c-6 6-12 6-16 2M78 84c6 6 12 6 16 2"/></g>', 2));
    }
  };

  /* ── Dibujos explicativos ─────────────────────────────────────── */

  /* Tubo de PCR con sus componentes, etiquetado */
  function tuboPCR() {
    var s = f('M70 24h80v18l-10 16v56l-30 40-30-40V58L70 42z', V.vidrio) + l('M72 48h76');
    s += f('M72 86h76v28l-38 50-38-50z', '#EAF3F6');
    s += f('M40 10h58a6 6 0 0 1 6 6v10H40a8 8 0 0 1 0-16z', V.gris) + l('M104 16v10');
    /* componentes */
    s += fino(g(c(0, 0, 9, V.ambar) + c(-5, -4, 4, V.ambar) + c(5, 3, 5, V.ambar), 'translate(96 104)'), 1.6);
    s += fino(c(130, 96, 5, V.violeta) + c(118, 118, 5, V.violeta) + c(136, 124, 5, V.violeta), 1.5);
    s += fino(c(92, 132, 3.4, V.rojo) + c(100, 138, 3.4, V.azul) + c(122, 140, 3.4, V.verde) +
      c(130, 146, 3.4, V.ambar) + c(110, 150, 3.4, V.rosa), 1.3);
    s += fino(f('M140 60c10-4 18 2 16 10-2 8-14 8-18 2s-6-10 2-12z', V.verde), 1.6);
    s += fino(g(P.helice(16, 34, V.azulO), 'translate(100 158) scale(.8)'), 1.5);
    return s;
  }
  function pcrEtiquetado() {
    var s = g(tuboPCR(), 'translate(112 0)');
    var et = [
      [104, 104, 'Taq polimerasa', 0, 196],
      [104, 62, 'Tampón y MgCl₂', 0, 250],
      [336, 100, 'Cebadores', 1, 250],
      [336, 142, 'dNTPs', 1, 236],
      [336, 174, 'ADN molde', 1, 222]
    ];
    et.forEach(function (x) {
      var ini = x[3];
      s += fino('<path d="M' + (ini ? 330 : 110) + ' ' + x[1] + 'H' + x[4] + '" stroke="' + V.gris + '"/>', 1.6);
      s += '<text x="' + x[0] + '" y="' + (x[1] + 4) + '" text-anchor="' + (ini ? 'start' : 'end') +
        '" font-size="13" font-family="Jakarta,sans-serif" font-weight="600" fill="' + T + '" stroke="none">' + x[2] + '</text>';
    });
    return svg('0 0 460 200', s, 'ancha');
  }

  /* Pared celular: Gram positiva frente a Gram negativa */
  function paredCelular() {
    function rotulo(x, y, t, size, peso) {
      return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + size +
        '" font-family="Jakarta,sans-serif" font-weight="' + (peso || 600) + '" fill="' + T + '" stroke="none">' + t + '</text>';
    }
    var s = rotulo(90, 22, 'Gram positiva', 14, 700) + rotulo(270, 22, 'Gram negativa', 14, 700);
    /* columna izquierda: peptidoglicano grueso */
    s += r(30, 34, 120, 26, 4, V.violeta) + fino(l('M42 34v26M54 34v26M66 34v26M78 34v26M90 34v26M102 34v26M114 34v26M126 34v26M138 34v26'), 1.3);
    s += r(30, 62, 120, 12, 3, V.ambar);
    s += rotulo(90, 90, 'pared gruesa', 11.5) + rotulo(90, 104, 'retiene el cristal violeta', 11, 500);
    /* columna derecha: membrana externa + pared delgada */
    s += r(210, 30, 120, 11, 3, V.gris);
    s += r(210, 45, 120, 9, 3, V.violeta) + fino(l('M222 45v9M238 45v9M254 45v9M270 45v9M286 45v9M302 45v9M318 45v9'), 1.2);
    s += r(210, 58, 120, 12, 3, V.ambar);
    s += rotulo(270, 90, 'pared delgada', 11.5) + rotulo(270, 104, 'con membrana externa', 11, 500);
    s += g(P.coco(V.violetaO), 'translate(66 128)') + g(P.coco(V.violetaO), 'translate(90 128)') + g(P.coco(V.violetaO), 'translate(114 128)');
    s += g(P.bacilo(V.rosaO, 0), 'translate(242 128)') + g(P.bacilo(V.rosaO, 0), 'translate(298 128)');
    return svg('0 0 360 148', s, 'ancha');
  }

  /* ── Dibujos interactivos ─────────────────────────────────────── */

  /* Gel simulado: carril con marcador y una banda por fragmento */
  function gelSimulado(pbs, pct) {
    var alto = 190, top = 26, esc = Math.log10, max = 10000, min = 50;
    function y(pb) {
      pb = Math.max(min, Math.min(max, pb));
      var t = (esc(max) - esc(pb)) / (esc(max) - esc(min));
      var ajuste = 1 + (pct - 1) * 0.08;
      return top + 8 + t * (alto - top - 26) * Math.min(1.25, ajuste);
    }
    var ladder = [10000, 3000, 1500, 750, 400, 200, 100];
    var s = r(6, 6, 308, alto + 14, 10, '#3C3550');
    s += r(16, top - 12, 288, 10, 3, '#241F33');
    ladder.forEach(function (pb) {
      s += fino(r(22, y(pb), 48, 5, 2, '#D9E7C9'), 0);
      s += '<text x="76" y="' + (y(pb) + 4.5) + '" font-size="11" font-family="Jakarta,sans-serif" fill="#AFBFA6" stroke="none">' + pb + '</text>';
    });
    (pbs || []).slice(0, 4).forEach(function (pb, i) {
      var x = 126 + i * 48;
      s += fino(r(x, top - 12, 42, 10, 3, '#241F33'), 0);
      if (pb > 0) {
        s += fino(r(x, y(pb), 42, 6, 2, '#F4E7A4'), 0);
        s += '<text x="' + (x + 21) + '" y="' + (y(pb) - 6) + '" text-anchor="middle" font-size="10.5" font-family="Jakarta,sans-serif" fill="#E8DFA0" stroke="none">' + pb + '</text>';
      }
    });
    s += '<text x="26" y="' + (alto + 12) + '" font-size="10.5" font-family="Jakarta,sans-serif" fill="#8E9C92" stroke="none">marcador (pb)</text>';
    return '<svg viewBox="0 0 320 ' + (alto + 26) + '" fill="none" stroke="none" class="ilu gel" aria-hidden="true">' + s + '</svg>';
  }

  /* Serie de diluciones */
  function serieDiluciones(n, sembrada) {
    var s = '', ancho = 300 / Math.max(4, n + 1);
    for (var i = 0; i <= n; i++) {
      var x = 12 + i * ancho, op = Math.max(0.08, 1 - i * (1 / Math.max(3, n)));
      s += '<g class="tubo-dil" style="--i:' + i + '">' + g(r(0, 0, Math.min(26, ancho - 8), 56, 6, V.vidrio) +
        '<rect x="3" y="22" width="' + (Math.min(26, ancho - 8) - 6) + '" height="30" rx="4" fill="' + V.rosa + '" fill-opacity="' + op + '"/>',
        'translate(' + x + ' 16)') + '</g>';
      s += '<text x="' + (x + Math.min(26, ancho - 8) / 2) + '" y="88" text-anchor="middle" font-size="11" font-family="Jakarta,sans-serif" font-weight="600" fill="' + T + '" stroke="none">' +
        (i === 0 ? 'orig' : '10⁻' + i) + '</text>';
      if (i === sembrada) s += fino(c(x + Math.min(26, ancho - 8) / 2, 102, 7, V.verde), 1.6);
    }
    return svg('0 0 320 116', s, 'ancha');
  }

  /* Placa para el contador: cada toque deja una colonia */
  function placaContador(puntos) {
    var s = c(110, 110, 100, V.crema) + c(110, 110, 88, 'none');
    (puntos || []).forEach(function (p, i) {
      var nueva = i === puntos.length - 1 ? ' class="colonia-nueva"' : '';
      s += '<g' + nueva + ' style="transform-origin:' + p[0] + 'px ' + p[1] + 'px">' + fino(c(p[0], p[1], 4.4, V.rosa), 1.4) + '</g>';
    });
    return '<svg viewBox="0 0 220 220" fill="none" stroke="' + T + '" stroke-width="2.2" class="ilu placa-t" aria-hidden="true">' + s + '</svg>';
  }

  /* Célula que cambia de color según el paso de la tinción de Gram */
  function celulaGram(paso, tipo) {
    var col = [V.vidrio2, V.violeta, V.violeta, tipo === 'pos' ? V.violeta : V.vidrio2, tipo === 'pos' ? V.violeta : V.rosa][paso] || V.vidrio2;
    var borde = [V.gris, V.violetaO, V.violetaO, tipo === 'pos' ? V.violetaO : V.gris, tipo === 'pos' ? V.violetaO : V.rosaO][paso] || V.gris;
    var s = '';
    if (tipo === 'pos') {
      s += c(60, 60, 30, col) + fino(c(60, 60, 24, 'none') + '<circle cx="60" cy="60" r="27" fill="none" stroke="' + borde + '" stroke-width="7"/>', 1.6);
    } else {
      s += r(22, 44, 76, 32, 16, col) + fino('<rect x="26" y="48" width="68" height="24" rx="12" fill="none" stroke="' + borde + '" stroke-width="3.5"/>', 1.4);
    }
    return svg('0 0 120 120', s);
  }


  /* ── Animaciones que explican ─────────────────────────────────── */

  /* Un ciclo de PCR: las hebras se separan, los cebadores se pegan y la Taq copia.
     El estado lo lleva el atributo data-fase del contenedor; el movimiento lo hace el CSS. */
  function pcrCiclo() {
    function hebra(y, abajo, clase) {
      var s = '<g class="' + clase + '"><path d="M40 ' + y + 'h240" stroke="' + V.azulO + '" stroke-width="7" stroke-linecap="round"/>';
      for (var i = 0; i < 12; i++) s += '<path d="M' + (52 + i * 20) + ' ' + y + 'v' + (abajo ? 9 : -9) + '" stroke="' + V.azulO + '" stroke-width="3.4"/>';
      return s + '</g>';
    }
    var s = hebra(50, true, 'pcr-sup') + hebra(114, false, 'pcr-inf');
    s += '<g class="pcr-ceb pcr-ceb-a"><rect x="44" y="96" width="48" height="12" rx="6" fill="' + V.violeta + '" stroke="' + T + '" stroke-width="2"/></g>';
    s += '<g class="pcr-ceb pcr-ceb-b"><rect x="228" y="56" width="48" height="12" rx="6" fill="' + V.violeta + '" stroke="' + T + '" stroke-width="2"/></g>';
    s += '<path class="pcr-nueva pcr-nueva-a" d="M92 102h186" stroke="' + V.verdeO + '" stroke-width="7" stroke-linecap="round"/>';
    s += '<path class="pcr-nueva pcr-nueva-b" d="M228 62H42" stroke="' + V.verdeO + '" stroke-width="7" stroke-linecap="round"/>';
    s += '<g class="pcr-taq pcr-taq-a">' + fino(c(0, 0, 13, V.ambar), 2) + '</g>';
    s += '<g class="pcr-taq pcr-taq-b">' + fino(c(0, 0, 13, V.ambar), 2) + '</g>';
    return '<svg class="ilu pcr-anim" data-fase="0" viewBox="0 0 320 164" fill="none" stroke="' + T +
      '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + s + '</svg>';
  }

  /* Gel que corre: cada banda viaja desde el pozo hasta su posición. */
  function gelCorrible(pbs, pct) {
    var alto = 190, top = 26, max = 10000, min = 50;
    function y(pb) {
      pb = Math.max(min, Math.min(max, pb));
      var t = (Math.log10(max) - Math.log10(pb)) / (Math.log10(max) - Math.log10(min));
      return top + 8 + t * (alto - top - 26) * Math.min(1.25, 1 + (pct - 1) * 0.08);
    }
    var ladder = [10000, 3000, 1500, 750, 400, 200, 100];
    var s = r(6, 6, 308, alto + 14, 10, '#3C3550');
    s += r(16, top - 12, 288, 10, 3, '#241F33');
    ladder.forEach(function (pb, i) {
      s += '<g class="banda" style="--y:' + (y(pb) - top + 12).toFixed(1) + 'px;--d:' + (0.25 + i * 0.05) + 's">' +
        fino(r(22, top - 12, 48, 5, 2, '#D9E7C9'), 0) +
        '<text x="76" y="' + (top - 7.5) + '" font-size="11" font-family="Jakarta,sans-serif" fill="#AFBFA6" stroke="none">' + pb + '</text></g>';
    });
    (pbs || []).slice(0, 4).forEach(function (pb, i) {
      var x = 126 + i * 48;
      s += fino(r(x, top - 12, 42, 10, 3, '#241F33'), 0);
      if (pb > 0) {
        s += '<g class="banda" style="--y:' + (y(pb) - top + 12).toFixed(1) + 'px;--d:0.15s">' +
          fino(r(x, top - 12, 42, 6, 2, '#F4E7A4'), 0) +
          '<text x="' + (x + 21) + '" y="' + (top - 18) + '" text-anchor="middle" font-size="10.5" font-family="Jakarta,sans-serif" fill="#E8DFA0" stroke="none">' + pb + '</text></g>';
      }
    });
    s += '<text x="26" y="' + (alto + 12) + '" font-size="10.5" font-family="Jakarta,sans-serif" fill="#8E9C92" stroke="none">marcador (pb)</text>';
    return '<svg viewBox="0 0 320 ' + (alto + 26) + '" fill="none" stroke="none" class="ilu gel" aria-hidden="true">' + s + '</svg>';
  }

  /* Célula de Gram con partes identificadas: el color se cambia por JS y el CSS lo transiciona. */
  function celulaGramViva(tipo) {
    var s;
    if (tipo === 'pos') {
      s = '<circle class="g-cuerpo" cx="60" cy="60" r="30" fill="' + V.vidrio2 + '"/>' +
        '<circle class="g-pared" cx="60" cy="60" r="27" fill="none" stroke="' + V.gris + '" stroke-width="7"/>';
    } else {
      s = '<rect class="g-cuerpo" x="22" y="44" width="76" height="32" rx="16" fill="' + V.vidrio2 + '"/>' +
        '<rect class="g-pared" x="26" y="48" width="68" height="24" rx="12" fill="none" stroke="' + V.gris + '" stroke-width="3.5"/>';
    }
    return '<svg class="ilu celula-gram" data-tipo="' + tipo + '" viewBox="0 0 120 120" fill="none" stroke="' + T +
      '" stroke-width="2.2" aria-hidden="true">' + s + '</svg>';
  }
  var GRAM_COL = {
    pos: [[V.vidrio2, V.gris], [V.violeta, V.violetaO], [V.violeta, V.violetaO], [V.violeta, V.violetaO], [V.violeta, V.violetaO]],
    neg: [[V.vidrio2, V.gris], [V.violeta, V.violetaO], [V.violeta, V.violetaO], [V.vidrio2, V.gris], [V.rosa, V.rosaO]]
  };

  /* Anillo de avance para el temporizador. */
  function anillo(frac) {
    var r2 = 46, c2 = 2 * Math.PI * r2;
    return '<svg class="anillo" viewBox="0 0 110 110" fill="none" aria-hidden="true">' +
      '<circle cx="55" cy="55" r="' + r2 + '" stroke="currentColor" stroke-opacity=".18" stroke-width="7"/>' +
      '<circle cx="55" cy="55" r="' + r2 + '" stroke="currentColor" stroke-width="7" stroke-linecap="round" ' +
      'stroke-dasharray="' + c2.toFixed(1) + '" stroke-dashoffset="' + (c2 * (1 - Math.max(0, Math.min(1, frac)))).toFixed(1) +
      '" transform="rotate(-90 55 55)"/></svg>';
  }


  /* ── Simuladores ──────────────────────────────────────────────── */

  /* Antibiograma: placa de 90 mm con un disco de 6 mm y su halo, a escala. */
  function placaHalo(haloMm) {
    var esc = 2.3, R = 45 * esc, cx = 118, cy = 118;
    var rh = Math.max(3.2, haloMm / 2) * esc;
    var s = c(cx, cy, R, V.crema) + c(cx, cy, R - 7, 'none');
    /* césped bacteriano: tono turbio con punteado */
    s += fino('<circle cx="' + cx + '" cy="' + cy + '" r="' + (R - 12) + '" fill="#CBD3C2"/>', 0);
    var pts = '';
    for (var k = 0; k < 170; k++) {
      var a = k * 2.399963, rr = Math.sqrt(k / 170) * (R - 15);
      var px = cx + rr * Math.cos(a), py = cy + rr * Math.sin(a);
      if (Math.sqrt((px - cx) * (px - cx) + (py - cy) * (py - cy)) > rh + 3)
        pts += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="2.4" fill="#AEBAA4"/>';
    }
    s += fino(pts, 0);
    /* halo de inhibición: agar limpio */
    s += fino('<circle cx="' + cx + '" cy="' + cy + '" r="' + rh.toFixed(1) + '" fill="' + V.crema + '"/>', 0);
    s += fino('<circle cx="' + cx + '" cy="' + cy + '" r="' + rh.toFixed(1) + '" fill="none" stroke="' + T +
      '" stroke-width="1.8" stroke-dasharray="6 5"/>', 0);
    s += fino(c(cx, cy, 3 * esc, V.blanco), 1.8);
    s += '<g class="regla-halo">' +
      fino('<path d="M' + (cx - rh).toFixed(1) + ' ' + cy + 'h' + (2 * rh).toFixed(1) + '" stroke="' + T + '"/>', 1.8) +
      fino('<path d="M' + (cx - rh).toFixed(1) + ' ' + (cy - 8) + 'v16M' + (cx + rh).toFixed(1) + ' ' + (cy - 8) + 'v16" stroke="' + T + '"/>', 2.4) +
      '<text x="' + cx + '" y="' + (cy + R + 28) + '" text-anchor="middle" font-size="17" font-family="Jakarta,sans-serif" font-weight="800" fill="' + T + '" stroke="none">' +
      haloMm + ' mm</text></g>';
    return '<svg class="ilu placa-halo" viewBox="0 0 236 262" fill="none" stroke="' + T +
      '" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true">' + s + '</svg>';
  }

  /* Turbidez del inóculo frente al 0.5 de McFarland. */
  function tuboTurbidez(mcf) {
    function tubo(x, op, et) {
      return g(f('M0 0h34v10l-5 7v62a12 12 0 0 1-24 0V17L0 10z', V.vidrio) +
        '<path d="M6 34h22v45a11 11 0 0 1-22 0z" fill="#C9CFC6" fill-opacity="' + op.toFixed(2) + '"/>' +
        l('M2 14h30') +
        '<text x="17" y="104" text-anchor="middle" font-size="11" font-family="Jakarta,sans-serif" font-weight="700" fill="' + T + '" stroke="none">' + et + '</text>',
        'translate(' + x + ' 10)');
    }
    function opacidad(m) { return Math.max(0, Math.min(1, m / 4)) * 0.92; }
    return svg('0 0 180 122', tubo(28, opacidad(0.5), '0.5 patrón') + tubo(112, opacidad(mcf), 'tu tubo'), 'ancha');
  }

  /* Micropipeta: el volumen puesto y si cae dentro del intervalo recomendado. */
  var PIPETAS = { p20: { n: 'P20', min: 2, max: 20 }, p200: { n: 'P200', min: 20, max: 200 }, p1000: { n: 'P1000', min: 100, max: 1000 } };
  function pipetaSVG(modelo, vol) {
    var m = PIPETAS[modelo], fuera = vol < m.min || vol > m.max, bajo = !fuera && vol < m.max * 0.1;
    var col = fuera ? V.rojo : bajo ? V.ambar : V.verde;
    var s = f('M34 6h32a8 8 0 0 1 8 8v26H26V14a8 8 0 0 1 8-8z', col);
    s += f('M26 40h48v52H26z', V.vidrio);
    s += fino(r(29, 48, 42, 30, 4, V.blanco), 1.6);
    var txt = vol < 10 ? vol.toFixed(1) : String(Math.round(vol));
    s += '<text x="50" y="72" text-anchor="middle" font-size="' + (txt.length > 3 ? 18 : 24) +
      '" font-family="Jakarta,sans-serif" font-weight="800" fill="' + T + '" stroke="none">' + txt + '</text>';
    s += '<text x="50" y="88" text-anchor="middle" font-size="11" font-family="Jakarta,sans-serif" font-weight="700" fill="' + T + '" stroke="none">µL</text>';
    s += f('M34 92h32l-5 34h-22z', V.gris);
    s += f('M40 126h20l-6 30h-8z', V.vidrio2);
    s += f('M44 156h12l-4 26h-4z', V.vidrio);
    s += '<text x="110" y="30" font-size="13" font-family="Jakarta,sans-serif" font-weight="800" fill="' + T + '" stroke="none">' + m.n + '</text>';
    s += '<text x="110" y="50" font-size="12" font-family="Jakarta,sans-serif" fill="' + T + '" stroke="none">' + m.min + ' – ' + m.max + ' µL</text>';
    return svg('0 0 230 196', s);
  }

  /* Perfil del termociclador: la temperatura a lo largo de un ciclo. */
  function perfilPCR() {
    var Y = { c95: 36, c72: 78, c55: 104, c4: 146 };
    var pts = [[44, Y.c4], [44, Y.c95], [92, Y.c95], [106, Y.c55], [136, Y.c55], [148, Y.c72], [188, Y.c72],
      [200, Y.c95], [220, Y.c95], [232, Y.c55], [260, Y.c55], [270, Y.c72], [302, Y.c72], [314, Y.c4], [330, Y.c4]];
    var d = 'M' + pts.map(function (p) { return p[0] + ' ' + p[1]; }).join('L');
    var s = '';
    [[Y.c95, '95 °C'], [Y.c72, '72 °C'], [Y.c55, '55 °C'], [Y.c4, '4 °C']].forEach(function (t) {
      s += fino('<path d="M40 ' + t[0] + 'h294" stroke="' + V.gris + '" stroke-dasharray="3 5"/>', 1.2);
      s += '<text x="36" y="' + (t[0] + 4) + '" text-anchor="end" font-size="11" font-family="Jakarta,sans-serif" font-weight="700" fill="' + T + '" stroke="none">' + t[1] + '</text>';
    });
    s += '<path class="perfil-linea" d="' + d + '" stroke="' + V.rojoO + '" stroke-width="3.4" fill="none" stroke-linejoin="round" stroke-linecap="round"/>';
    /* corchete de los ciclos, debajo de la curva */
    s += fino('<path d="M106 162v6h154v-6" stroke="' + T + '"/>', 1.6);
    s += '<text x="183" y="184" text-anchor="middle" font-size="12" font-family="Jakarta,sans-serif" font-weight="700" fill="' + T + '" stroke="none">se repite 35 veces</text>';
    s += '<g class="perfil-punto">' + fino(c(0, 0, 7, V.ambar), 2) +
      '<animateMotion id="perfilMov" dur="9s" repeatCount="2" begin="indefinite" rotate="0"><mpath href="#perfilRuta"/></animateMotion></g>';
    return '<svg class="ilu perfil-pcr" viewBox="0 0 340 196" fill="none" stroke="' + T +
      '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + s +
      '<path id="perfilRuta" d="' + d + '" fill="none" stroke="none"/></svg>';
  }

  /* Siembra por estría: cada cuadrante diluye más el inóculo. */
  function placaCuadrantes(n) {
    var cx = 118, cy = 118, R = 100, rad = Math.PI / 180;
    function pol(r, a) { return [cx + r * Math.cos(a * rad), cy + r * Math.sin(a * rad)]; }
    function arco(r, a1, a2) {
      var p = pol(r, a1), q = pol(r, a2);
      return 'M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + 'A' + r + ' ' + r + ' 0 0 1 ' + q[0].toFixed(1) + ' ' + q[1].toFixed(1);
    }
    var s = c(cx, cy, R, V.ambar) + c(cx, cy, R - 8, 'none');
    var total = Math.min(4, n);
    for (var i = 0; i < total; i++) {
      var base = -108 + i * 86, grueso = [6, 4.6, 3.6, 3][i], radios = [[42, 58, 74, 86], [44, 60, 76], [46, 64, 80], [50, 70]][i];
      var trazo = '';
      radios.forEach(function (r, j) { trazo += arco(r, base + j * 3, base + 66 - j * 4); });
      s += '<g class="cuad' + (i === total - 1 ? ' nuevo' : '') + '">' +
        fino('<path d="' + trazo + '" stroke="' + V.crema + '" stroke-width="' + grueso + '" fill="none" stroke-linecap="round"/>', 0) + '</g>';
    }
    /* colonias sueltas al final del último arrastre */
    if (total >= 2) {
      var sueltas = [[], [[0.55, 48], [0.72, 42]], [[0.5, 60], [0.68, 52], [0.85, 46]],
        [[0.42, 72], [0.58, 62], [0.74, 56], [0.9, 50]]][total - 1];
      var b = -108 + (total - 1) * 86;
      sueltas.forEach(function (p) {
        var q = pol(p[1], b + 34 + p[0] * 36);
        s += fino('<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="5.2" fill="' + V.crema + '"/>', 1.5);
      });
    }
    return '<svg class="ilu placa-cuad" viewBox="0 0 236 236" fill="none" stroke="' + T +
      '" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true">' + s + '</svg>';
  }

  window.ILU = {
    escena: function (id) { return E[id] ? E[id]() : ''; },
    tiene: function (id) { return !!E[id]; },
    area: function (a) { return AREA[a] ? AREA[a]() : ''; },
    bicho: function (b) { return BICHOS[b] ? BICHOS[b]() : ''; },
    pcrEtiquetado: pcrEtiquetado,
    paredCelular: paredCelular,
    gel: gelCorrible,
    gelQuieto: gelSimulado,
    pcrCiclo: pcrCiclo,
    celulaGramViva: celulaGramViva,
    gramColores: GRAM_COL,
    anillo: anillo,
    placaHalo: placaHalo,
    tuboTurbidez: tuboTurbidez,
    pipeta: pipetaSVG,
    pipetas: PIPETAS,
    perfilPCR: perfilPCR,
    placaCuadrantes: placaCuadrantes,
    diluciones: serieDiluciones,
    placaContador: placaContador,
    celulaGram: celulaGram,
    color: V
  };
})();
