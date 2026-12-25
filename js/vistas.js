/* Vistas con interfaz propia: mezcla maestra, igualador, tesis y divulgación. */
(function () {
  'use strict';
  var ico = window.ico, U = window.CALC_UTIL;
  function esc(s) { return window.esc(s); }
  function ILU() { return window.ILU; }
  var V = {};
  window.VISTAS = V;

  function lamina(svgStr, tema, extra) {
    if (!svgStr) return '';
    return '<div class="lamina ' + (tema || '') + ' ' + (extra || '') + '">' + svgStr + '</div>';
  }
  function pestanas(items, sel, accion, igual) {
    return '<div class="pestanas ' + (igual ? 'igual' : '') + '" role="tablist">' + items.map(function (x) {
      return '<button class="pestana" role="tab" aria-selected="' + (x[0] === sel) + '" data-a="' + accion +
        '" data-t="' + esc(x[0]) + '">' + (x[2] ? ico(x[2]) : '') + esc(x[1]) + '</button>';
    }).join('') + '</div>';
  }

  /* ── Mezcla maestra de PCR ──────────────────────────────────── */
  var MM_DEF = [
    { n: 'Amortiguador 10×', s: 10, f: 1, u: '×' },
    { n: 'MgCl₂', s: 25, f: 2, u: 'mM' },
    { n: 'dNTPs', s: 10, f: 0.2, u: 'mM' },
    { n: 'Cebador F', s: 10, f: 0.4, u: 'µM' },
    { n: 'Cebador R', s: 10, f: 0.4, u: 'µM' },
    { n: 'Taq polimerasa', s: 5, f: 0.025, u: 'U/µL' },
    { n: 'ADN molde', fijo: 2 }
  ];
  function mmEstado() {
    var g = window.leer('mm', null);
    return g && g.filas ? g : { filas: MM_DEF.map(function (f) { return Object.assign({}, f); }), n: 10, vol: 25, extra: 10 };
  }
  V.mastermix = function (c) {
    var e = mmEstado();
    var h = window.cabeceraUI(c.nombre, c.desc, true);
    h += lamina(ILU() ? ILU().escena('pcr') : '', 'azul');
    h += '<form id="formMM" autocomplete="off"><div class="rejilla tres">' +
      campoNum('mm_n', 'Reacciones', e.n, 1) + campoNum('mm_vol', 'Volumen (µL)', e.vol, 1) + campoNum('mm_extra', 'Excedente (%)', e.extra, 1) +
      '</div></form>';
    h += '<div class="rot">' + ico('gota') + 'Componentes</div><div id="mmFilas"></div>';
    h += '<button class="btn fantasma ancho" data-a="mm-add" style="margin-top:9px">' + ico('mas') + 'Agregar componente</button>';
    h += '<div id="mmSalida"></div>';
    h += '<button class="btn fantasma ancho" data-a="mm-reset" style="margin-top:11px">' + ico('reiniciar') + 'Volver al ejemplo</button>';
    h += '<div class="nota" style="margin-top:13px">' + esc(c.nota) + '</div>';
    return h;
  };
  function campoNum(id, l, v, paso) {
    return '<div class="campo"><label for="' + id + '">' + esc(l) + '</label><div class="ctrl">' +
      '<input id="' + id + '" name="' + id + '" type="number" inputmode="decimal" step="' + (paso || 'any') + '" value="' + v + '"></div></div>';
  }
  function mmPinta() {
    var e = mmEstado(), cont = window.$('#mmFilas');
    if (!cont) return;
    cont.innerHTML = e.filas.map(function (f, i) {
      var cab = '<div class="card pad" style="margin-bottom:8px"><div style="display:flex;gap:8px;align-items:center;margin-bottom:9px">' +
        '<input class="inp" style="flex:1" value="' + esc(f.n) + '" data-mm="n" data-i="' + i + '" aria-label="Nombre">' +
        '<button class="iconbtn" data-a="mm-del" data-i="' + i + '" aria-label="Quitar">' + ico('cerrar') + '</button></div>';
      if (f.fijo != null) {
        return cab + '<div class="ctrl"><input type="number" inputmode="decimal" step="any" value="' + f.fijo + '" data-mm="fijo" data-i="' + i + '" aria-label="Volumen fijo">' +
          '<span class="sel" style="display:grid;place-items:center;flex:0 0 116px;background-image:none">µL fijos</span></div></div>';
      }
      return cab + '<div class="rejilla dos">' +
        '<div><div class="ctrl"><input type="number" inputmode="decimal" step="any" value="' + f.s + '" data-mm="s" data-i="' + i + '" aria-label="Stock"></div>' +
        '<div style="font-size:.76rem;color:var(--tenue);margin-top:4px;font-weight:600">Stock (' + esc(f.u) + ')</div></div>' +
        '<div><div class="ctrl"><input type="number" inputmode="decimal" step="any" value="' + f.f + '" data-mm="f" data-i="' + i + '" aria-label="Final"></div>' +
        '<div style="font-size:.76rem;color:var(--tenue);margin-top:4px;font-weight:600">Final (' + esc(f.u) + ')</div></div>' +
        '</div></div>';
    }).join('');
    mmCalcula();
  }
  function mmCalcula() {
    var e = mmEstado(), out = window.$('#mmSalida');
    if (!out) return;
    var n = e.n, vol = e.vol, k = n * (1 + e.extra / 100);
    if (!(n > 0) || !(vol > 0)) { out.innerHTML = '<div class="salida mal"><div class="et">Falta algo</div><div class="n2">Indica cuántas reacciones y de qué volumen.</div></div>'; return; }
    var filas = [], suma = 0, mal = null, fijo = 0;
    e.filas.forEach(function (f) {
      var v;
      if (f.fijo != null) { v = +f.fijo; fijo += v; }
      else {
        if (!(f.s > 0)) { mal = f.n; return; }
        v = vol * (f.f / f.s);
        if (f.f > f.s) mal = f.n;
      }
      suma += v;
      filas.push([f.n, U.sig(v, 4), U.sig(v * k, 4)]);
    });
    if (mal) { out.innerHTML = '<div class="salida mal"><div class="et">Revisa ' + esc(mal) + '</div><div class="n2">La concentración final no puede ser mayor que la del stock, y el stock no puede ser cero.</div></div>'; return; }
    var agua = vol - suma;
    if (agua < 0) { out.innerHTML = '<div class="salida mal"><div class="et">No cabe</div><div class="n2">Los componentes suman ' + U.sig(suma, 4) + ' µL y la reacción es de ' + vol + ' µL. Sube el volumen de reacción o baja alguna concentración.</div></div>'; return; }
    filas.unshift(['Agua libre de nucleasas', U.sig(agua, 4), U.sig(agua * k, 4)]);
    filas.push(['Total', U.sig(vol, 4), U.sig(vol * k, 4)]);
    out.innerHTML = '<div class="salida"><div class="et">Volumen total de la mezcla</div><div class="v">' + U.sig(vol * k, 4) + '<small>µL</small></div>' +
      '<div class="n2">Para ' + n + ' reacciones con ' + e.extra + ' % de excedente. Reparte ' + U.sig(vol - fijo, 4) + ' µL por tubo y agrega el molde aparte.</div></div>' +
      '<div class="tabla-env" style="margin-top:13px">' + window.tablaHTML({ columnas: ['Componente', 'µL/reacción', 'µL totales'], filas: filas }) + '</div>';
  }

  /* ── Igualador de concentraciones ───────────────────────────── */
  function igEstado() {
    var g = window.leer('ig', null);
    return g && g.m ? g : { m: [{ n: 'Muestra 1', c: 120 }, { n: 'Muestra 2', c: 85 }, { n: 'Muestra 3', c: 230 }], obj: 50, vf: 20 };
  }
  V.igualador = function (c) {
    var e = igEstado();
    var h = window.cabeceraUI(c.nombre, c.desc, true);
    h += '<form id="formIG" autocomplete="off"><div class="rejilla dos">' +
      campoNum('ig_obj', 'Concentración objetivo (ng/µL)', e.obj) + campoNum('ig_vf', 'Volumen final (µL)', e.vf) +
      '</div></form>';
    h += '<div class="rot">' + ico('tubos') + 'Muestras</div><div id="igFilas"></div>';
    h += '<div class="rejilla dos" style="margin-top:9px">' +
      '<button class="btn fantasma" data-a="ig-add">' + ico('mas') + 'Muestra</button>' +
      '<button class="btn fantasma" data-a="ig-min">' + ico('menos') + 'La más diluida</button></div>';
    h += '<div id="igSalida"></div><div class="nota" style="margin-top:13px">' + esc(c.nota) + '</div>';
    return h;
  };
  function igPinta() {
    var e = igEstado(), cont = window.$('#igFilas');
    if (!cont) return;
    cont.innerHTML = e.m.map(function (m, i) {
      return '<div class="ctrl" style="margin-bottom:7px">' +
        '<input class="inp" style="flex:1.3" value="' + esc(m.n) + '" data-ig="n" data-i="' + i + '" aria-label="Nombre">' +
        '<input type="number" inputmode="decimal" step="any" value="' + m.c + '" data-ig="c" data-i="' + i + '" aria-label="ng/µL" style="flex:1">' +
        '<button class="iconbtn" data-a="ig-del" data-i="' + i + '" aria-label="Quitar">' + ico('cerrar') + '</button></div>';
    }).join('');
    igCalcula();
  }
  function igCalcula() {
    var e = igEstado(), out = window.$('#igSalida');
    if (!out) return;
    if (!(e.obj > 0) || !(e.vf > 0)) { out.innerHTML = '<div class="salida mal"><div class="et">Falta algo</div><div class="n2">Indica la concentración objetivo y el volumen final.</div></div>'; return; }
    var filas = [], bajas = [];
    e.m.forEach(function (m) {
      if (!(m.c > 0)) return;
      var vm = e.obj * e.vf / m.c, vd = e.vf - vm;
      if (vd < 0) { bajas.push(m.n); filas.push([m.n, U.sig(m.c, 4), 'todo', '—']); }
      else filas.push([m.n, U.sig(m.c, 4), U.sig(vm, 3), U.sig(vd, 3)]);
    });
    var minC = Math.min.apply(null, e.m.map(function (m) { return m.c > 0 ? m.c : Infinity; }));
    out.innerHTML = '<div class="salida"><div class="et">Todas quedan en</div><div class="v">' + U.sig(e.obj, 4) + '<small>ng/µL</small></div>' +
      '<div class="n2">' + U.sig(e.obj * e.vf, 4) + ' ng en ' + U.sig(e.vf, 4) + ' µL por tubo.' +
      (bajas.length ? ' No alcanza en: ' + esc(bajas.join(', ')) + '.' : '') + '</div></div>' +
      '<div class="tabla-env" style="margin-top:13px">' +
      window.tablaHTML({ columnas: ['Muestra', 'ng/µL', 'µL muestra', 'µL agua'], filas: filas }) + '</div>' +
      (isFinite(minC) ? '<div class="nota" style="margin-top:11px">La más diluida está en ' + U.sig(minC, 4) + ' ng/µL: por arriba de esa concentración no todas alcanzan.</div>' : '');
  }

  /* ── Tesis ──────────────────────────────────────────────────── */
  var filtroTesis = 'todas';
  V.tesis = function () {
    var L = window.LAB, T = window.TESIS;
    var temas = {};
    T.forEach(function (t) { (t.tema || []).forEach(function (x) { temas[x] = (temas[x] || 0) + 1; }); });
    var orden = Object.keys(temas).sort(function (a, b) { return temas[b] - temas[a]; }).slice(0, 10);

    var h = '<h1>Tesis del laboratorio</h1><p class="lede">Quién trabajó qué, y con qué protocolos. Toca un protocolo para abrirlo.</p>';
    h += '<div class="filtros" style="margin-bottom:13px">' +
      (T.some(function (t) { return t.estado === 'curso'; }) ? ['todas', 'curso'] : ['todas']).concat(orden).map(function (f) {
        var et = f === 'todas' ? 'Todas' : f === 'curso' ? 'En curso' : f;
        return '<button class="filtro' + (f === filtroTesis ? ' on' : '') + '" data-a="f-tesis" data-f="' + esc(f) + '">' + esc(et) + '</button>';
      }).join('') + '</div>';

    var lista = T.filter(function (t) {
      if (filtroTesis === 'todas') return true;
      if (filtroTesis === 'curso') return t.estado === 'curso';
      return (t.tema || []).indexOf(filtroTesis) >= 0;
    });
    if (!lista.length) h += '<div class="nota">No hay tesis registradas con ese filtro.</div>';
    h += '<div class="rejilla" id="listaTesis">' + lista.map(function (t) {
      var prot = {};
      (t.tema || []).forEach(function (x) { (window.PROTOCOLOS_POR_TEMA[x] || []).forEach(function (p) { prot[p] = 1; }); });
      var ids = Object.keys(prot).slice(0, 4);
      return '<article class="tesis"><div class="ti">' + esc(t.titulo) + '</div>' +
        '<div class="au">' + esc(t.autor) + '</div>' +
        '<div class="pie"><span class="anio">' + t.anio + '</span>' +
        '<span class="marca-t' + (t.estado === 'curso' ? ' guinda' : '') + '">' + (t.estado === 'curso' ? 'En curso' : t.grado) + '</span>' +
        (t.tema || []).slice(0, 3).map(function (x) { return '<span class="marca-t">' + esc(x) + '</span>'; }).join('') + '</div>' +
        (t.nota ? '<div style="font-size:.84rem;color:var(--tenue);margin-top:6px">' + esc(t.nota) + '</div>' : '') +
        (ids.length ? '<div class="pie" style="margin-top:10px;border-top:1px solid var(--linea);padding-top:10px">' +
          ids.map(function (id) {
            var p = window.PROTOCOLOS.filter(function (x) { return x.id === id; })[0];
            return p ? '<a class="chip" href="#/protocolo/' + id + '">' + ico(p.icono) + esc(p.titulo.length > 24 ? p.titulo.slice(0, 23) + '…' : p.titulo) + '</a>' : '';
          }).join('') + '</div>' : '') +
        '</article>';
    }).join('') + '</div>';

    h += '<section style="margin-top:24px"><div class="rot">' + ico('microscopio') + 'El laboratorio</div>' +
      '<div class="card pad"><p style="margin:0 0 10px">Responsable: <strong>' + esc(L.responsable) + '</strong></p>' +
      '<div class="marcas">' + L.temas.map(function (t) { return '<span class="marca-t">' + esc(t) + '</span>'; }).join('') + '</div></div></section>';
    h += '<section><div class="rot">' + ico('tesis') + 'Estancias</div><div class="card pad"><p>' + esc(L.estancias.texto) + '</p>' +
      '<a class="btn ancho" href="' + esc(L.estancias.url) + '" target="_blank" rel="noopener">' + ico('enlace') + 'Registro de estancias</a></div></section>';
    h += '<section>' + window.filaUI(esc(L.url), 'enlace', '', 'Página oficial del laboratorio', 'cbg.ipn.mx') + '</section>';
    return h;
  };

  /* ── Divulgación ────────────────────────────────────────────── */
  var MODS = [
    ['codigo', 'Código genético', 'adn', 'Rueda interactiva y traductor de secuencias'],
    ['tabla', 'Tabla periódica', 'calculadora', '118 elementos, con su papel en el laboratorio'],
    ['pcr', '¿Qué es la PCR?', 'termociclador', 'Qué lleva el tubo y qué pasa en cada ciclo'],
    ['gram', 'Tinción de Gram', 'microscopio', 'Simulador paso a paso y pared celular'],
    ['micro', 'Microbiología mínima', 'bacteria', 'Tarjetas para ferias y visitas escolares'],
    ['colores', 'Colores de la biotecnología', 'hoja', 'Las diez ramas y qué hace cada una'],
    ['quimica', 'Unidades y seguridad', 'matraz', 'Concentración, moles y pictogramas'],
    ['antibiograma', 'Leer un antibiograma', 'regla', 'Mide el halo y decide sensible o resistente'],
    ['pipeta', 'Elegir la micropipeta', 'pipeta', 'Qué pipeta usar para cada volumen'],
    ['siembra', 'Sembrar por estría', 'asa', 'Cuadrante por cuadrante hasta aislar'],
    ['quiz', 'Ponte a prueba', 'escudo', 'Diez preguntas del laboratorio']
  ];
  V.ciencia = function () {
    return '<h1>Divulgación</h1><p class="lede">Material del laboratorio para explicar lo que hacemos, dentro y fuera del CBG.</p>' +
      lamina(ILU() ? ILU().escena('inicio') : '', 'verde') +
      '<div class="rejilla">' + MODS.map(function (x) {
        return window.filaUI('#/ciencia/' + x[0], x[2], 'guinda', x[1], x[3]);
      }).join('') + '</div>';
  };
  V.cienciaMod = function (id) {
    var f = { codigo: modCodigo, tabla: modTabla, pcr: modPCR, gram: modGram, colores: modColores, micro: modMicro,
      quimica: modQuimica, quiz: modQuiz, antibiograma: modAntibiograma, pipeta: modPipeta, siembra: modSiembra }[id];
    return f ? f() : V.ciencia();
  };

  /* Rueda del código genético */
  var BASES = ['U', 'C', 'A', 'G'];
  var COLB = { U: '#E0A33E', C: '#6B9CCB', A: '#CE7A72', G: '#5FAE92' };
  var COLAA = { apolar: '#DCE4D6', polar: '#CFE0EC', acido: '#F0D2CD', basico: '#D9D2EE', aromatico: '#EBDCC4', paro: '#3A3A3A' };

  function polar(cx, cy, r, a) { var t = (a - 90) * Math.PI / 180; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; }
  function arco(cx, cy, r1, r2, a1, a2) {
    var p1 = polar(cx, cy, r2, a1), p2 = polar(cx, cy, r2, a2), p3 = polar(cx, cy, r1, a2), p4 = polar(cx, cy, r1, a1);
    var g = a2 - a1 > 180 ? 1 : 0;
    return 'M' + p1[0].toFixed(2) + ' ' + p1[1].toFixed(2) +
      'A' + r2 + ' ' + r2 + ' 0 ' + g + ' 1 ' + p2[0].toFixed(2) + ' ' + p2[1].toFixed(2) +
      'L' + p3[0].toFixed(2) + ' ' + p3[1].toFixed(2) +
      'A' + r1 + ' ' + r1 + ' 0 ' + g + ' 0 ' + p4[0].toFixed(2) + ' ' + p4[1].toFixed(2) + 'Z';
  }
  function texto(cx, cy, r, a, t, size, color) {
    var p = polar(cx, cy, r, a);
    return '<text x="' + p[0].toFixed(1) + '" y="' + p[1].toFixed(1) + '" font-size="' + size + '" fill="' + color +
      '" text-anchor="middle" dominant-baseline="central">' + esc(t) + '</text>';
  }
  function ruedaSVG() {
    var S = 440, c = S / 2, s = '';
    var r = [34, 74, 112, 150, 206];
    BASES.forEach(function (b1, i) {
      var a1 = i * 90, a2 = a1 + 90;
      s += '<path class="seg anillo-1" style="--i:' + i + '" d="' + arco(c, c, r[0], r[1], a1, a2) + '" fill="' + COLB[b1] + '" stroke="#fff" stroke-width="1.5"/>';
      s += texto(c, c, (r[0] + r[1]) / 2, a1 + 45, b1, 21, '#fff');
      BASES.forEach(function (b2, j) {
        var b1a = a1 + j * 22.5, b2a = b1a + 22.5;
        s += '<path class="seg anillo-2" style="--i:' + (i * 4 + j) + '" d="' + arco(c, c, r[1], r[2], b1a, b2a) + '" fill="' + COLB[b2] + '" fill-opacity=".82" stroke="#fff" stroke-width="1.2"/>';
        s += texto(c, c, (r[1] + r[2]) / 2, b1a + 11.25, b2, 14, '#fff');
        var grupo = [], prev = null, ini = 0;
        BASES.forEach(function (b3, k) {
          var c1 = b1a + k * 5.625, c2 = c1 + 5.625, cod = b1 + b2 + b3;
          var aa = window.CODONES[cod];
          s += '<path class="seg" d="' + arco(c, c, r[2], r[3], c1, c2) + '" fill="' + COLB[b3] + '" fill-opacity=".55" stroke="#fff" stroke-width=".8" data-cod="' + cod + '"/>';
          s += texto(c, c, (r[2] + r[3]) / 2, c1 + 2.8, b3, 9.5, '#1b1b1b');
          if (aa !== prev) { if (prev !== null) grupo.push([ini, c1, prev]); prev = aa; ini = c1; }
          if (k === 3) grupo.push([ini, c2, aa]);
        });
        grupo.forEach(function (gp) {
          var info = window.AMINOACIDOS[gp[2]];
          s += '<path class="seg" d="' + arco(c, c, r[3], r[4], gp[0], gp[1]) + '" fill="' + (COLAA[info.clase] || '#ddd') +
            '" stroke="#fff" stroke-width="1" data-aa="' + gp[2] + '"/>';
          var med = (gp[0] + gp[1]) / 2, rot = med > 180 ? med + 90 : med - 90;
          var p = polar(c, c, (r[3] + r[4]) / 2 + 4, med);
          s += '<text x="' + p[0].toFixed(1) + '" y="' + p[1].toFixed(1) + '" font-size="12.5" text-anchor="middle" dominant-baseline="central" fill="' +
            (info.clase === 'paro' ? '#fff' : '#1b1b1b') + '" transform="rotate(' + rot.toFixed(1) + ' ' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')">' +
            esc(info.abr) + '</text>';
        });
      });
    });
    s += '<circle cx="' + c + '" cy="' + c + '" r="' + r[0] + '" fill="none" stroke="#fff" stroke-width="1.5"/>';
    s += '<circle cx="' + c + '" cy="' + c + '" r="13" fill="#fff"/>' + texto(c, c, 0, 0, '5′', 12, '#1b1b1b');
    return '<svg class="rueda" viewBox="0 0 ' + S + ' ' + S + '" role="img" aria-label="Rueda del código genético">' + s + '</svg>';
  }
  function modCodigo() {
    var h = window.cabeceraUI('Código genético', 'Se lee del centro hacia afuera: primera, segunda y tercera base.', true);
    h += '<section><div class="rot">' + ico('rueda') + 'La rueda</div>' +
      '<div class="lamina crema"><div class="rueda-env">' + ruedaSVG() + '</div></div>' +
      '<div id="codDetalle" class="panel-aa">Toca cualquier anillo de la rueda para ver el codón y su aminoácido.</div></section>';
    h += '<div class="aparte"><span>' + ico('adn') + 'Otra herramienta</span></div>';
    h += '<section><div class="rot">' + ico('adn') + 'Traductor de secuencias</div>' +
      '<p class="lede-s">Aquí pegas tu propia secuencia y te la traduce a proteína. Va por separado de la rueda: lo que toques arriba no cambia esto.</p>' +
      '<div class="campo"><label for="seqIn">Secuencia de ADN o ARN</label>' +
      '<textarea id="seqIn" class="txtin" rows="3" spellcheck="false">ATGGTTAGCAAAGGCGAAGAACTGTTTACCGGCTAA</textarea></div>' +
      '<div class="rejilla dos"><div class="campo"><label for="marco">Marco de lectura</label>' +
      '<select class="sel" id="marco"><option value="1">+1</option><option value="2">+2</option><option value="3">+3</option>' +
      '<option value="r1">−1</option><option value="r2">−2</option><option value="r3">−3</option></select></div>' +
      '<div class="campo"><label for="desdeAug">Empezar en</label><select class="sel" id="desdeAug">' +
      '<option value="0">El inicio</option><option value="1">El primer AUG</option></select></div></div>' +
      '<div id="trad"></div></section>';
    h += '<section><div class="rot">' + ico('lista') + 'Clases de aminoácido</div><div class="marcas">' +
      Object.keys(COLAA).map(function (k) {
        return '<span class="marca-t" style="background:' + COLAA[k] + ';color:' + (k === 'paro' ? '#fff' : '#1b1b1b') + '">' + esc(k) + '</span>';
      }).join('') + '</div></section>';
    return h;
  }
  function traducir() {
    var ta = window.$('#seqIn');
    if (!ta) return;
    var s = ta.value.toUpperCase().replace(/[^ACGTU]/g, '').replace(/T/g, 'U');
    var marco = window.$('#marco').value;
    if (marco[0] === 'r') {
      s = s.split('').reverse().map(function (b) { return { A: 'U', U: 'A', G: 'C', C: 'G' }[b]; }).join('');
      marco = marco[1];
    }
    s = s.slice(+marco - 1);
    if (window.$('#desdeAug').value === '1') { var k = s.indexOf('AUG'); s = k >= 0 ? s.slice(k) : ''; }
    var prot = '', html = '', gc = 0, n = 0;
    ta.value.toUpperCase().replace(/[^ACGTU]/g, '').split('').forEach(function (b) { n++; if (b === 'G' || b === 'C') gc++; });
    for (var i = 0; i + 3 <= s.length; i += 3) {
      var cod = s.substr(i, 3), aa = window.CODONES[cod];
      if (!aa) continue;
      var inf = window.AMINOACIDOS[aa];
      prot += aa;
      html += '<span class="aa aa-' + inf.clase + '" title="' + esc(cod + ' · ' + inf.nombre) + '">' + esc(inf.abr) + '</span> ';
    }
    var out = window.$('#trad');
    if (!out) return;
    out.innerHTML = s.length < 3
      ? '<div class="nota">Escribe al menos un codón de tres bases.</div>'
      : '<div class="secundario" style="margin-bottom:11px">' +
        '<div class="s"><div class="et">Longitud</div><div class="v">' + n + ' nt</div></div>' +
        '<div class="s"><div class="et">GC</div><div class="v">' + (n ? U.sig(gc / n * 100, 3) : 0) + ' %</div></div>' +
        '<div class="s"><div class="et">Aminoácidos</div><div class="v">' + prot.replace(/\*/g, '').length + '</div></div></div>' +
        '<div class="trad-salida">' + html + '</div>' +
        '<div class="nota" style="margin-top:9px">Una letra por aminoácido: <span class="mono">' + esc(prot) + '</span></div>';
  }

  /* Tabla periódica */
  var COLCAT = { 'no-metal': '#CFE3D4', alcalino: '#F3CBBE', alcalinoterreo: '#F6E0B9', transicion: '#DDE3EA', 'post-transicion': '#D7DDD8', metaloide: '#CFE0E8', halogeno: '#E8DCC0', noble: '#DDD3E8', lantanido: '#E4D5E0', actinido: '#E8D3D6' };
  var NOMCAT = { 'no-metal': 'No metal', alcalino: 'Alcalino', alcalinoterreo: 'Alcalinotérreo', transicion: 'Metal de transición', 'post-transicion': 'Metal del bloque p', metaloide: 'Metaloide', halogeno: 'Halógeno', noble: 'Gas noble', lantanido: 'Lantánido', actinido: 'Actínido' };
  function posicion(e) {
    if (e.z >= 57 && e.z <= 71) return { r: 9, c: 3 + (e.z - 57) };
    if (e.z >= 89 && e.z <= 103) return { r: 10, c: 3 + (e.z - 89) };
    return { r: e.p, c: e.g };
  }
  function modTabla() {
    var h = window.cabeceraUI('Tabla periódica', 'Toca un elemento. El punto marca los que se usan en el laboratorio.', true);
    h += '<div class="tp-env"><div class="tp">';
    window.ELEMENTOS.forEach(function (e) {
      var p = posicion(e);
      if (!p.c) return;
      h += '<button class="el' + (e.bio ? ' bio' : '') + '" data-a="el" data-z="' + e.z + '" style="grid-row:' + p.r + ';grid-column:' + p.c +
        ';background:' + COLCAT[e.c] + ';--i:' + e.z + '" aria-label="' + esc(e.n) + '"><span class="z">' + e.z + '</span><span class="s">' + e.s + '</span></button>';
    });
    h += '<div style="grid-row:9;grid-column:1/3"></div></div></div>';
    h += '<div id="elDet" class="card pad" style="margin-top:13px"><div class="lede" style="margin:0">Elige un elemento para ver su masa atómica y, cuando lo haya, su papel en el laboratorio.</div></div>';
    h += '<section style="margin-top:17px"><div class="rot">' + ico('lista') + 'Familias</div><div class="marcas">' +
      Object.keys(NOMCAT).map(function (k) {
        return '<span class="marca-t" style="background:' + COLCAT[k] + ';color:#1B2422">' + esc(NOMCAT[k]) + '</span>';
      }).join('') + '</div></section>';
    h += '<div class="nota" style="margin-top:13px">Masas atómicas estándar de la IUPAC. En los elementos sin isótopos estables se indica el número de masa del isótopo más estable.</div>';
    return h;
  }
  function pintaElemento(z) {
    var e = window.ELEMENTOS.filter(function (x) { return x.z === +z; })[0], d = window.$('#elDet');
    if (!e || !d) return;
    window.$$('.el').forEach(function (b) { b.classList.toggle('sel', b.getAttribute('data-z') === String(z)); });
    d.innerHTML = '<div style="display:flex;gap:14px;align-items:flex-start">' +
      '<div style="width:70px;height:70px;border-radius:17px;display:grid;place-items:center;background:' + COLCAT[e.c] + ';color:#1B2422;flex:none">' +
      '<div style="font-family:var(--serif);font-weight:600;font-size:1.8rem;line-height:1">' + e.s + '</div>' +
      '<div style="font-size:.7rem;font-weight:700">' + e.z + '</div></div>' +
      '<div><h3>' + esc(e.n) + '</h3><div style="font-size:.92rem;color:var(--suave);font-weight:600">' +
      (e.m ? U.sig(e.m, 6) + ' g/mol' : 'masa no establecida') + '</div>' +
      '<div class="marcas" style="margin-top:8px"><span class="marca-t">' + esc(NOMCAT[e.c]) + '</span>' +
      '<span class="marca-t">periodo ' + e.p + '</span>' + (e.g ? '<span class="marca-t">grupo ' + e.g + '</span>' : '') +
      (e.en ? '<span class="marca-t">χ ' + e.en + '</span>' : '') + '</div></div></div>' +
      (e.bio ? '<div class="dato" style="margin-top:13px"><span class="ficha">' + ico('matraz') + '</span><div><div class="k">En el laboratorio</div><p>' + esc(e.bio) + '</p></div></div>' : '');
  }

  /* PCR */
  function modPCR() {
    var P = window.PCR_EXPLICA;
    var h = window.cabeceraUI(P.titulo, 'Reacción en cadena de la polimerasa', true);
    h += '<div class="dato"><span class="ficha">' + ico('termociclador') + '</span><div><p style="margin:0">' + esc(P.entrada) + '</p></div></div>';
    h += '<section style="margin-top:18px"><div class="rot">' + ico('tubo') + 'Qué lleva el tubo</div>' +
      lamina(ILU() ? ILU().pcrEtiquetado() : '', 'azul') +
      '<div class="rejilla">' + P.ingredientes.map(function (i) {
        return '<div class="color-bt"><span class="color-pt" style="background:' + i.color + '22"><i style="background:' + i.color + '"></i></span>' +
          '<div><div class="n">' + esc(i.n) + '</div><div style="font-size:.9rem;color:var(--suave);line-height:1.45">' + esc(i.d) + '</div></div></div>';
      }).join('') + '</div></section>';
    h += '<section><div class="rot">' + ico('reiniciar') + 'Qué pasa en cada ciclo</div>' +
      lamina(ILU() ? ILU().pcrCiclo() : '', 'crema') +
      '<div class="rejilla" id="cicloPCR">' +
      P.etapas.map(function (e, i) {
        return '<div class="etapa" data-et="' + i + '"><div class="temp">' + esc(e.t) + '</div>' +
          '<div><div style="font-weight:700;font-size:1.02rem">' + esc(e.n) + '</div>' +
          '<div style="font-size:.92rem;color:var(--suave);line-height:1.45">' + esc(e.d) + '</div></div></div>';
      }).join('') + '</div>' +
      '<button class="btn ancho" data-a="pcr-anim" style="margin-top:11px">' + ico('play') + 'Ver un ciclo</button></section>';
    h += '<section><div class="rot">' + ico('termociclador') + 'El programa, visto como temperatura</div>' +
      lamina(ILU() ? ILU().perfilPCR() : '', 'crema') +
      '<button class="btn fantasma ancho" data-a="perfil-anim">' + ico('play') + 'Recorrer el programa</button>' +
      '<div class="nota" style="margin-top:11px">Desnaturalización inicial, luego el ciclo de tres temperaturas que se repite, extensión final y conservación a 4 °C.</div></section>';
    h += '<section><div class="rot">' + ico('calculadora') + 'Cuántas copias</div><div class="campo">' +
      '<label for="ciclos">Ciclos: <span id="ciclosN" class="num">30</span></label>' +
      '<input id="ciclos" type="range" min="1" max="40" value="30" data-a="pcr-ciclos"></div>' +
      '<div class="salida"><div class="et">Copias a partir de una molécula</div><div class="v" id="pcrCopias">1.07 × 10^9</div>' +
      '<div class="n2" id="pcrTxt">30 ciclos</div></div></section>';
    h += '<div class="nota">' + esc(P.cierre) + '</div>';
    h += '<section style="margin-top:15px">' + window.filaUI('#/protocolo/pcr', 'termociclador', 'azul', 'Protocolo de PCR del laboratorio', 'Mezcla maestra, programa y controles') + '</section>';
    return h;
  }
  function pcrCopias(n) {
    var e = window.$('#pcrCopias'), t = window.$('#pcrTxt'), c = window.$('#ciclosN');
    if (!e) return;
    e.textContent = U.cient(Math.pow(2, n));
    if (c) c.textContent = n;
    t.textContent = n + ' ciclos · ' + (n < 20 ? 'todavía no se ve en gel' : n < 30 ? 'ya es visible en gel' : 'la reacción empieza a saturarse');
  }

  /* Simulador de tinción de Gram */
  var GRAM_PASOS = [
    { t: 'Frotis fijado', d: 'Las células están pegadas al portaobjetos y todavía no tienen color.' },
    { t: 'Cristal violeta · 1 min', d: 'Todas las células se tiñen de morado, sin importar su pared.' },
    { t: 'Lugol · 1 min', d: 'El yodo forma un complejo grande con el cristal violeta dentro de la célula.' },
    { t: 'Alcohol-acetona · 3 a 15 s', d: 'La pared gruesa retiene el complejo; la delgada lo suelta y queda incolora. Este es el paso crítico.' },
    { t: 'Safranina · 30 s a 1 min', d: 'Las células ya decoloradas toman el rosa. Las moradas siguen moradas.' }
  ];
  var gramPaso = 0;
  function modGram() {
    var h = window.cabeceraUI('Tinción de Gram', 'Mueve el paso y mira qué le pasa a cada célula.', true);
    h += '<div class="pestanas igual" id="gramTabs">' + GRAM_PASOS.map(function (_, i) {
      return '<button class="pestana" aria-selected="' + (i === 0) + '" data-a="gram-paso" data-i="' + i + '">' + (i + 1) + '</button>';
    }).join('') + '</div>';
    h += '<div class="rejilla dos">' +
      '<div class="lamina violeta" style="margin:0;text-align:center">' + (ILU() ? ILU().celulaGramViva('pos') : '') +
      '<div style="font-size:.82rem;font-weight:700;color:#2A3230;padding-bottom:6px">Gram positiva</div></div>' +
      '<div class="lamina rosa" style="margin:0;text-align:center">' + (ILU() ? ILU().celulaGramViva('neg') : '') +
      '<div style="font-size:.82rem;font-weight:700;color:#2A3230;padding-bottom:6px">Gram negativa</div></div></div>';
    h += '<div class="card pad" style="margin-top:12px" id="gramTexto"></div>';
    h += '<div class="rejilla dos" style="margin-top:10px" id="gramBotones"></div>';
    h += '<section style="margin-top:20px"><div class="rot">' + ico('microscopio') + 'Por qué pasa esto</div>' +
      lamina(ILU() ? ILU().paredCelular() : '', 'violeta') +
      '<div class="nota">La diferencia está en el grosor del peptidoglicano. En las Gram positivas es una malla gruesa que atrapa el complejo cristal violeta-yodo; en las Gram negativas es delgada y además hay una membrana externa que el alcohol disuelve.</div></section>';
    h += '<section>' + window.filaUI('#/protocolo/gram', 'microscopio', 'verde', 'Protocolo completo de la tinción', 'Con tiempos, controles y avisos') + '</section>';
    return h;
  }
  function pintaGram() {
    var txt = window.$('#gramTexto');
    if (!txt) return;
    var p = GRAM_PASOS[gramPaso], col = ILU() ? ILU().gramColores : null;
    window.$$('#gramTabs .pestana').forEach(function (b, i) { b.setAttribute('aria-selected', i === gramPaso); });
    window.$$('.celula-gram').forEach(function (sv) {
      if (!col) return;
      var par = col[sv.getAttribute('data-tipo')][gramPaso];
      var cuerpo = sv.querySelector('.g-cuerpo'), pared = sv.querySelector('.g-pared');
      if (cuerpo) cuerpo.setAttribute('fill', par[0]);
      if (pared) pared.setAttribute('stroke', par[1]);
    });
    txt.innerHTML = '<h3>' + esc(p.t) + '</h3><p style="margin:4px 0 0;color:var(--suave);font-size:.94rem">' + esc(p.d) + '</p>' +
      (gramPaso === GRAM_PASOS.length - 1
        ? '<p class="cierre">Hasta aquí llega la tinción: moradas las Gram positivas, rosas las Gram negativas.</p>'
        : '');
    window.$('#gramBotones').innerHTML =
      '<button class="btn fantasma" data-a="gram-prev"' + (gramPaso === 0 ? ' disabled' : '') + '>' + ico('atras') + 'Atrás</button>' +
      (gramPaso === GRAM_PASOS.length - 1
        ? '<button class="btn" data-a="gram-reset">' + ico('reiniciar') + 'Empezar de nuevo</button>'
        : '<button class="btn" data-a="gram-next">Siguiente' + ico('ch') + '</button>');
  }

  /* Colores, microbiología mínima, química */
  function modColores() {
    var h = window.cabeceraUI('Los colores de la biotecnología', 'Cada rama tiene su color. El laboratorio trabaja sobre todo en la gris, la roja y la verde.', true);
    h += '<div class="rejilla">' + window.COLORES_BIOTEC.map(function (c) {
      return '<div class="color-bt"><span class="color-pt" style="background:' + c.hex + '1f"><i style="background:' + c.hex + '"></i></span>' +
        '<div style="min-width:0"><div class="n">' + esc(c.n) + '</div><div class="t">' + esc(c.t) + '</div>' +
        '<ul>' + c.items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul></div></div>';
    }).join('') + '</div>';
    h += '<div class="nota" style="margin-top:15px">Material de divulgación del Laboratorio de Interacción Ambiente-Microorganismo, CBG-IPN.</div>';
    return h;
  }
  var BICHO_DE = { microscopio: 'bacteria', bacteria: 'bacteria', mundo: 'alga', hoja: 'hongo', placa: 'bacteria', manos: 'virus' };
  function modMicro() {
    var M = window.MICRO_MINIMA;
    var h = window.cabeceraUI(M.titulo, M.subtitulo, true);
    h += '<div class="rejilla dos">' + M.tarjetas.map(function (t, i) {
      var dibujo = ILU() ? ILU().bicho(['microscopio', 'bacteria', 'alga', 'hongo', 'parasito', 'virus'][i] || 'bacteria') : '';
      return '<div class="flip" data-a="flip" data-i="' + i + '"><div class="flip-in">' +
        '<div class="flip-c">' + dibujo + '<div class="q">' + esc(t.p) + '</div>' +
        '<div class="pista">Tócala</div></div>' +
        '<div class="flip-c flip-b"><div class="a">' + esc(t.r) + '</div></div></div></div>';
    }).join('') + '</div>';
    h += '<section style="margin-top:18px"><div class="rot">' + ico('bacteria') + 'Los cinco tipos de microbio</div><div class="rejilla tres">' +
      [['bacteria', 'Bacterias'], ['virus', 'Virus'], ['hongo', 'Hongos'], ['alga', 'Algas'], ['parasito', 'Parásitos']].map(function (b) {
        return '<div class="lamina crema" style="margin:0;text-align:center">' + (ILU() ? ILU().bicho(b[0]) : '') +
          '<div style="font-size:.8rem;font-weight:700;color:#2A3230;padding-bottom:6px">' + b[1] + '</div></div>';
      }).join('') + '</div></section>';
    h += '<div class="nota">' + esc(M.credito) + '</div>';
    return h;
  }
  function modQuimica() {
    var h = window.cabeceraUI('Unidades y seguridad', 'Lo que hay que tener a la mano al preparar una solución.', true);
    h += '<section><div class="rot">' + ico('matraz') + 'Unidades de concentración</div><div class="rejilla">' +
      window.CONCENTRACION.map(function (c) {
        return '<div class="card pad"><div style="font-weight:700">' + esc(c.n) + '</div>' +
          '<div class="mono" style="color:var(--pri);font-size:.92rem;margin:5px 0">' + esc(c.f) + '</div>' +
          '<div style="font-size:.89rem;color:var(--suave);line-height:1.45">' + esc(c.d) + '</div></div>';
      }).join('') + '</div></section>';
    h += '<section><div class="rot">' + ico('balanza') + 'De gramos a moles</div><div class="card pad">' +
      '<div class="mono" style="line-height:2.1;font-size:.93rem">' +
      'n (mol) = masa (g) ÷ masa molar (g/mol)<br>partículas = n × 6.022 × 10²³<br>V de un gas ideal a TPE = n × 22.4 L</div></div>' +
      '<div style="margin-top:9px">' + window.filaUI('#/calc/peso-molecular', 'calculadora', 'azul', 'Calcular un peso molecular', 'Desde la fórmula química') + '</div></section>';
    h += '<section><div class="rot">' + ico('alerta') + 'Pictogramas de seguridad</div><div class="rejilla tres">' +
      window.PICTOGRAMAS.map(function (p) {
        return '<button class="pic" data-a="pic" data-id="' + p.id + '">' + rombo(p.id) + '<span class="n">' + esc(p.n) + '</span></button>';
      }).join('') + '</div><div id="picDet" class="nota" style="margin-top:11px">Toca un pictograma para ver un ejemplo del laboratorio.</div></section>';
    return h;
  }
  function rombo(id) {
    var g = {
      salud: '<path d="M24 14c4 0 6 3 6 7s-2 5-2 8 2 3 2 6-2 5-6 5-6-2-6-5 2-3 2-6-2-4-2-8 2-7 6-7z"/>',
      toxico: '<circle cx="24" cy="20" r="7"/><circle cx="21" cy="19" r="1.6" fill="currentColor"/><circle cx="27" cy="19" r="1.6" fill="currentColor"/><path d="M16 31l16 6M32 31l-16 6"/>',
      irritante: '<path d="M24 12v14M24 32v2"/>',
      corrosivo: '<path d="M12 30h10l4-8M26 30h10l-4-8"/><path d="M18 16v8M30 16v8"/>',
      comburente: '<circle cx="24" cy="30" r="7"/><path d="M24 10v10M18 14l4 6M30 14l-4 6"/>',
      inflamable: '<path d="M24 11c5 6 8 9 8 13a8 8 0 0 1-16 0c0-4 3-7 8-13z"/>',
      explosivo: '<path d="M24 12l3 7 7-3-3 7 7 3-7 3 3 7-7-3-3 7-3-7-7 3 3-7-7-3 7-3-3-7 7 3z"/>',
      gas: '<rect x="18" y="12" width="12" height="24" rx="5"/><path d="M24 8v4"/>',
      ambiente: '<path d="M12 34c6 0 10-3 12-8M24 26c2 5 6 8 12 8"/><path d="M20 14c2 4 2 8 0 12M28 14c-2 4-2 8 0 12"/>'
    }[id] || '';
    return '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="4.5" y="24" width="27.6" height="27.6" rx="2.5" transform="rotate(-45 4.5 24)" fill="#fff" stroke="#C62828" stroke-width="3"/>' +
      '<g fill="none" stroke="#1b1b1b" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">' + g + '</g></svg>';
  }

  /* Quiz */
  var PREGUNTAS = [
    { p: '¿En qué medio selectivo se aísla Vibrio?', o: ['Agar MacConkey', 'Agar TCBS', 'Agar Sabouraud', 'Agar Baird-Parker'], r: 1,
      e: 'El TCBS usa pH 8.6, bilis y 1 % de NaCl para frenar a casi todo lo demás.' },
    { p: '¿Qué medio no se esteriliza en autoclave?', o: ['Mueller-Hinton', 'Agar nutritivo', 'TCBS', 'Caldo BHI'], r: 2,
      e: 'El TCBS solo se calienta hasta ebullición: el autoclave lo degrada.' },
    { p: '¿Qué disco predice la resistencia a meticilina en Staphylococcus aureus?', o: ['Oxacilina', 'Cefoxitina', 'Penicilina', 'Vancomicina'], r: 1,
      e: 'La cefoxitina es mejor inductora y es la que recomienda el CLSI.' },
    { p: 'En la tinción de Gram, ¿cuál es el paso crítico?', o: ['El cristal violeta', 'El lugol', 'La decoloración', 'La safranina'], r: 2,
      e: 'De más, las Gram positivas se ven negativas. Es cuestión de segundos.' },
    { p: 'Una A260 de 0.2 en ADN de doble cadena equivale a', o: ['2 ng/µL', '10 ng/µL', '50 ng/µL', '100 ng/µL'], r: 1,
      e: '0.2 × 50 ng/µL = 10 ng/µL. El factor 50 es solo para doble cadena.' },
    { p: 'El estándar 0.5 de McFarland equivale a', o: ['1.5 × 10⁶ UFC/mL', '1.5 × 10⁸ UFC/mL', '3 × 10⁸ UFC/mL', '1 × 10¹⁰ UFC/mL'], r: 1,
      e: 'Es el inóculo del antibiograma. Más denso achica los halos.' },
    { p: 'Si una PCR no amplifica, ¿qué se ajusta primero?', o: ['El MgCl₂ y la temperatura de alineamiento', 'El número de ciclos', 'La marca de los tubos', 'El volumen final'], r: 0,
      e: 'El magnesio y la Ta son los dos que más mueven el resultado.' },
    { p: '¿De qué color se ven las bacterias Gram negativas?', o: ['Moradas', 'Rosas', 'Verdes', 'Incoloras'], r: 1,
      e: 'Se decoloran y toman la safranina del final.' },
    { p: '¿En qué bolsa van los cultivos ya inactivados, según la NOM-087?', o: ['Amarilla', 'Roja', 'Negra', 'Transparente'], r: 1,
      e: 'Roja para cultivos y cepas. La amarilla es para tejidos y órganos.' },
    { p: '¿Cuántas colonias por caja se consideran contables?', o: ['De 1 a 10', 'De 25 a 250', 'De 300 a 500', 'Las que se puedan contar'], r: 1,
      e: 'Fuera de ese intervalo el recuento pierde confiabilidad.' }
  ];
  var quiz = { i: 0, aciertos: 0, resp: null };
  function modQuiz() {
    return window.cabeceraUI('Ponte a prueba', 'Diez preguntas con lo que se usa en el laboratorio.', true) + '<div id="quizCaja"></div>';
  }
  function pintaQuiz() {
    var caja = window.$('#quizCaja');
    if (!caja) return;
    if (quiz.i >= PREGUNTAS.length) {
      var msg = quiz.aciertos >= 9 ? 'Lista para el banco.' : quiz.aciertos >= 6 ? 'Vas bien; repasa las que fallaste.' : 'Date una vuelta por los protocolos y vuelve.';
      caja.innerHTML = '<div class="salida"><div class="et">Resultado</div><div class="v">' + quiz.aciertos + ' <small>de ' + PREGUNTAS.length + '</small></div>' +
        '<div class="n2">' + msg + '</div></div>' +
        '<button class="btn ancho" data-a="quiz-otra">' + ico('reiniciar') + 'Otra vez</button>';
      return;
    }
    var q = PREGUNTAS[quiz.i];
    caja.innerHTML = '<div class="marcador" style="margin-bottom:10px">' + ico('escudo') +
      'Pregunta ' + (quiz.i + 1) + ' de ' + PREGUNTAS.length + ' · ' + quiz.aciertos + ' aciertos</div>' +
      '<div class="card pad" style="margin-bottom:12px"><h3 style="font-size:1.1rem;line-height:1.3">' + esc(q.p) + '</h3></div>' +
      '<div class="rejilla">' + q.o.map(function (o, i) {
        var cl = quiz.resp == null ? '' : i === q.r ? ' bien' : (i === quiz.resp ? ' mal' : '');
        return '<button class="quiz-op' + cl + '" data-a="quiz-op" data-i="' + i + '"' + (quiz.resp != null ? ' disabled' : '') + '>' +
          '<span class="ficha">' + ico(quiz.resp == null ? 'ch' : i === q.r ? 'check' : (i === quiz.resp ? 'cerrar' : 'ch')) + '</span>' +
          '<span>' + esc(o) + '</span></button>';
      }).join('') + '</div>' +
      (quiz.resp != null ? '<div class="nota" style="margin-top:12px">' + esc(q.e) + '</div>' +
        '<button class="btn ancho" data-a="quiz-sig" style="margin-top:10px">' +
        (quiz.i === PREGUNTAS.length - 1 ? 'Ver resultado' : 'Siguiente') + ico('ch') + '</button>' : '');
  }


  var perfilT = 0;

  /* Antibiograma: medir el halo y decidir */
  var ANTIBIOTICOS = [
    { id: 'cip', n: 'Ciprofloxacino 5 µg', org: 'Enterobacterales', s: 26, r: 21 },
    { id: 'gen', n: 'Gentamicina 10 µg', org: 'Enterobacterales', s: 15, r: 12 },
    { id: 'fox', n: 'Cefoxitina 30 µg', org: 'Staphylococcus aureus', s: 22, r: 21,
      extra: 'Es el disco que predice resistencia a meticilina: por debajo del corte se informa como MRSA.' }
  ];
  var anti = { ab: 'cip', halo: 24, mcf: 0.5 };
  function modAntibiograma() {
    var h = window.cabeceraUI('Leer un antibiograma', 'Mueve el halo y mira cómo cambia la interpretación.', true);
    h += '<div id="abSim"></div>';
    h += '<section style="margin-top:22px"><div class="rot">' + ico('tubo') + 'Antes del halo: el inóculo</div>' +
      '<div id="mcfSim"></div></section>';
    h += '<section>' + window.filaUI('#/protocolo/kirby-bauer', 'placa', 'violeta', 'Protocolo completo del antibiograma', 'Inóculo, siembra, discos y control de calidad') + '</section>';
    return h;
  }
  function pintaAnti() {
    var caja = window.$('#abSim');
    if (!caja) return;
    var ab = ANTIBIOTICOS.filter(function (x) { return x.id === anti.ab; })[0];
    var cat = anti.halo >= ab.s ? 's' : anti.halo <= ab.r ? 'r' : 'i';
    var txt = { s: ['S', 'Sensible', 'El antibiótico inhibe el crecimiento a la dosis habitual.'],
      i: ['I', 'Intermedio', 'Zona gris: depende del sitio de infección y de la dosis.'],
      r: ['R', 'Resistente', 'No se espera respuesta clínica con este antibiótico.'] }[cat];
    caja.innerHTML =
      '<div class="pestanas">' + ANTIBIOTICOS.map(function (x) {
        return '<button class="pestana" aria-selected="' + (x.id === anti.ab) + '" data-a="ab-sel" data-id="' + x.id + '">' + esc(x.n.split(' ')[0]) + '</button>';
      }).join('') + '</div>' +
      '<div class="lamina crema sim-env">' + (ILU() ? ILU().placaHalo(anti.halo) : '') + '</div>' +
      '<div class="campo"><label for="haloR">Diámetro del halo: <strong>' + anti.halo + ' mm</strong></label>' +
      '<input id="haloR" type="range" min="6" max="40" value="' + anti.halo + '" data-a="ab-halo"></div>' +
      '<div class="veredicto ' + cat + '"><span class="let">' + txt[0] + '</span><span>' + txt[1] +
      '<br><span class="d">' + txt[2] + '</span></span></div>' +
      '<div class="nota" style="margin-top:12px"><strong>' + esc(ab.n) + '</strong> frente a <em>' + esc(ab.org) + '</em>: ' +
      'S ≥ ' + ab.s + ' mm' + (ab.s - ab.r > 1 ? ', I de ' + (ab.r + 1) + ' a ' + (ab.s - 1) + ' mm' : '') + ', R ≤ ' + ab.r + ' mm. ' +
      (ab.extra ? esc(ab.extra) + ' ' : '') +
      'Puntos de corte del CLSI M100; cambian cada año, así que confirma siempre con la edición vigente.</div>';
    var m = window.$('#mcfSim');
    if (m) {
      var ufc = anti.mcf * 3;
      m.innerHTML = '<div class="lamina crema sim-env">' + (ILU() ? ILU().tuboTurbidez(anti.mcf) : '') + '</div>' +
        '<div class="campo"><label for="mcfR">Turbidez del inóculo: <strong>' + anti.mcf.toFixed(1) + ' McFarland</strong></label>' +
        '<input id="mcfR" type="range" min="0.1" max="4" step="0.1" value="' + anti.mcf + '" data-a="ab-mcf"></div>' +
        '<div class="nota">Equivale a unas ' + U.cient(ufc * 1e8) + ' UFC/mL. ' +
        (Math.abs(anti.mcf - 0.5) < 0.08 ? 'Es la turbidez correcta para el antibiograma.' :
          anti.mcf > 0.5 ? 'Demasiado denso: los halos salen más chicos y una cepa sensible puede informarse como resistente.' :
            'Muy claro: los halos salen más grandes y una cepa resistente puede informarse como sensible.') + '</div>';
    }
  }

  /* Qué micropipeta usar */
  var pip = { m: 'p200', v: 150 };
  function modPipeta() {
    var h = window.cabeceraUI('Elegir la micropipeta', 'El error más común al empezar: usar la pipeta equivocada.', true);
    h += '<div id="pipSim"></div>';
    h += '<section style="margin-top:20px"><div class="rot">' + ico('lista') + 'Reglas que evitan errores</div><div class="rejilla">' +
      [['No bajes del 10 % del volumen nominal', 'En una P1000, medir 20 µL da un error enorme. Usa la P20.'],
       ['Nunca gires fuera del intervalo', 'Forzar el dial por arriba del máximo descalibra la pipeta.'],
       ['Moja la punta antes', 'Aspira y expulsa una vez: el líquido que queda en la pared ya no se pierde.'],
       ['Dos topes', 'El primero aspira y el segundo expulsa. Aspirar con el segundo tope mete de más.'],
       ['Vertical al aspirar, inclinada al soltar', 'Así no entra líquido al cuerpo de la pipeta.']].map(function (x) {
        return '<div class="card pad"><div style="font-weight:700;font-size:.97rem">' + esc(x[0]) + '</div>' +
          '<div style="font-size:.89rem;color:var(--suave);line-height:1.45;margin-top:3px">' + esc(x[1]) + '</div></div>';
      }).join('') + '</div></section>';
    return h;
  }
  function pintaPip() {
    var caja = window.$('#pipSim');
    if (!caja) return;
    var P = ILU() ? ILU().pipetas : { p20: { n: 'P20', min: 2, max: 20 }, p200: { n: 'P200', min: 20, max: 200 }, p1000: { n: 'P1000', min: 100, max: 1000 } };
    var m = P[pip.m], fuera = pip.v < m.min || pip.v > m.max, bajo = !fuera && pip.v < m.max * 0.1;
    var sugerida = null;
    Object.keys(P).forEach(function (k) { if (!sugerida && pip.v >= P[k].max * 0.1 && pip.v <= P[k].max) sugerida = P[k].n; });
    caja.innerHTML =
      '<div class="pestanas igual">' + Object.keys(P).map(function (k) {
        return '<button class="pestana" aria-selected="' + (k === pip.m) + '" data-a="pip-sel" data-id="' + k + '">' + P[k].n + '</button>';
      }).join('') + '</div>' +
      '<div class="lamina crema sim-env">' + (ILU() ? ILU().pipeta(pip.m, pip.v) : '') + '</div>' +
      '<div class="campo"><label for="pipR">Volumen: <strong>' + (pip.v >= 100 ? Math.round(pip.v) : pip.v.toFixed(1)) + ' µL</strong></label>' +
      '<input id="pipR" type="range" min="1" max="1000" step="1" value="' + pip.v + '" data-a="pip-vol"></div>' +
      '<div class="veredicto ' + (fuera ? 'r' : bajo ? 'i' : 's') + '"><span class="let">' + (fuera ? '✕' : bajo ? '!' : '✓') + '</span><span>' +
      (fuera ? 'Fuera del intervalo de la ' + m.n : bajo ? 'Dentro, pero en el 10 % más bajo' : 'Volumen correcto para la ' + m.n) +
      '<br><span class="d">' + (fuera ? 'Usa la ' + (sugerida || 'pipeta adecuada') + '.' :
        bajo ? 'La exactitud cae mucho aquí. Si puedes, usa la ' + (sugerida || 'más chica') + '.' :
          'Está en el intervalo donde la pipeta es exacta.') + '</span></span></div>';
  }

  /* Siembra por estría */
  var cuad = 1;
  function modSiembra() {
    var h = window.cabeceraUI('Sembrar por estría', 'Cada cuadrante diluye más, hasta que quedan colonias sueltas.', true);
    h += '<div id="siembraSim"></div>';
    h += '<section style="margin-top:20px">' +
      window.filaUI('#/protocolo/estria', 'asa', 'verde', 'Protocolo de aislamiento por estría', 'Con los tiempos y la incubación') + '</section>';
    return h;
  }
  var CUAD_TXT = [
    ['Primer cuadrante', 'Descargas el inóculo en estrías apretadas sobre la cuarta parte de la caja. Aquí va a crecer todo junto.'],
    ['Segundo cuadrante', 'Esterilizas el asa, giras la caja y arrastras tres o cuatro veces desde el borde del primero. Ya llevas menos bacterias.'],
    ['Tercer cuadrante', 'Otra vez: asa estéril y arrastre desde el anterior. Empiezan a verse colonias separadas.'],
    ['Cuarto cuadrante', 'El último arrastre deja colonias sueltas. De ahí sale el cultivo puro con el que vas a trabajar.']
  ];
  function pintaSiembra() {
    var caja = window.$('#siembraSim');
    if (!caja) return;
    var t = CUAD_TXT[cuad - 1];
    caja.innerHTML =
      '<div class="lamina ambar sim-env">' + (ILU() ? ILU().placaCuadrantes(cuad) : '') + '</div>' +
      '<div class="pestanas igual">' + [1, 2, 3, 4].map(function (i) {
        return '<button class="pestana" aria-selected="' + (i === cuad) + '" data-a="cuad-sel" data-i="' + i + '">' + i + '</button>';
      }).join('') + '</div>' +
      '<div class="card pad"><h3>' + esc(t[0]) + '</h3><p style="margin:4px 0 0;color:var(--suave);font-size:.94rem">' + esc(t[1]) + '</p></div>' +
      (cuad === 4
        ? '<button class="btn ancho" style="margin-top:10px" data-a="cuad-reset">' + ico('reiniciar') + 'Empezar de nuevo</button>'
        : '<div class="rejilla dos" style="margin-top:10px">' +
          '<button class="btn fantasma" data-a="cuad-reset">' + ico('reiniciar') + 'Empezar de nuevo</button>' +
          '<button class="btn" data-a="cuad-mas">' + ico('asa') + 'Estriar</button></div>') +
      (cuad === 4 ? '<div class="nota" style="margin-top:11px">Si no te salen colonias separadas en el cuarto cuadrante, el inóculo era muy abundante o el asa no se esterilizó bien entre pasos.</div>' : '');
  }

  /* ── Acerca de ──────────────────────────────────────────────── */
  V.acerca = function () {
    var L = window.LAB;
    var h = window.cabeceraUI('Acerca de', L.nombre, true);
    h += '<section><div class="card pad"><div style="display:flex;gap:13px;align-items:center">' +
      '<img src="assets/liam-logo.png" alt="" width="62" height="62">' +
      '<div><div style="font-weight:700;font-size:1.05rem">' + esc(L.siglas) + '</div>' +
      '<div style="font-size:.86rem;color:var(--tenue)">' + esc(L.centro) + '<br>' + esc(L.institucion) + ' · ' + esc(L.sede) + '</div></div></div></div></section>';
    h += '<section><div class="rot">' + ico('microscopio') + 'Equipo</div><div class="rejilla">' + L.equipo.map(function (p) {
      return '<div class="card pad"><div style="font-weight:700">' + esc(p.nombre) + '</div>' +
        '<div style="font-size:.86rem;color:var(--tenue)">' + esc(p.cargo) + '</div>' +
        '<div class="mono" style="font-size:.84rem;margin-top:5px"><a href="mailto:' + esc(p.correo) + '">' + esc(p.correo) + '</a> · ext. ' + esc(p.ext) + '</div></div>';
    }).join('') + '</div></section>';
    h += '<section><div class="rot">' + ico('lista') + 'Servicios</div><div class="card pad"><ul style="margin:0;padding-left:19px;line-height:1.65">' +
      L.servicios.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></div></section>';
    h += '<section><div class="rot">' + ico('libro') + 'Cursos</div><div class="marcas">' +
      L.cursos.map(function (c) { return '<span class="marca-t guinda">' + esc(c) + '</span>'; }).join('') + '</div></section>';
    h += '<section><div class="rot">' + ico('ajustes') + 'Ajustes</div><div class="rejilla">' +
      '<button class="fila" data-a="guantes"><span class="ficha ambar">' + ico('guantes') + '</span>' +
      '<span class="txt"><span class="n">Modo guantes</span><span class="d">Texto y botones más grandes</span></span></button>' +
      '<button class="fila" data-a="borrar"><span class="ficha">' + ico('residuos') + '</span>' +
      '<span class="txt"><span class="n">Borrar datos guardados</span><span class="d">Temporizadores, mezclas y preferencias</span></span></button>' +
      '</div></section>';
    h += '<section><div class="rot">' + ico('info') + 'Sobre esta app</div><div class="card pad" style="font-size:.9rem;line-height:1.6">' +
      '<p>Funciona sin conexión y no manda nada a ningún servidor: lo que escribes se queda en tu teléfono.</p>' +
      '<p>Los protocolos son guías de trabajo. Antes de usarlos, compáralos con la ficha técnica vigente del fabricante y con el manual del laboratorio.</p>' +
      '<p style="margin:0">Versión 2.0 · diciembre de 2026</p></div></section>';
    h += '<section>' + window.filaUI(esc(L.url), 'enlace', '', 'Página del laboratorio', 'cbg.ipn.mx') + '</section>';
    return h;
  };

  /* ── Montaje ────────────────────────────────────────────────── */
  V.montar = function () {
    var hash = window.APP.ruta || location.hash;
    if (hash.indexOf('#/calc/mastermix') === 0) {
      mmPinta();
      var f = window.$('#formMM');
      if (f) f.addEventListener('input', function () {
        var e = mmEstado();
        e.n = +f.elements.mm_n.value; e.vol = +f.elements.mm_vol.value; e.extra = +f.elements.mm_extra.value;
        window.guardar('mm', e); mmCalcula();
      });
    }
    if (hash.indexOf('#/calc/igualador') === 0) {
      igPinta();
      var g = window.$('#formIG');
      if (g) g.addEventListener('input', function () {
        var e = igEstado();
        e.obj = +g.elements.ig_obj.value; e.vf = +g.elements.ig_vf.value;
        window.guardar('ig', e); igCalcula();
      });
    }
  };

  V.montarVista = function (hash) {
    if (hash === '#/ciencia/codigo') {
      traducir();
      ['#seqIn', '#marco', '#desdeAug'].forEach(function (s) {
        var n = window.$(s);
        if (n) { n.addEventListener('input', traducir); n.addEventListener('change', traducir); }
      });
      var sv = window.$('.rueda');
      if (sv) sv.addEventListener('click', function (ev) {
        var t = ev.target.closest('[data-cod],[data-aa]');
        if (!t) return;
        var d = window.$('#codDetalle');
        var ant = sv.querySelector('.sel');
        if (ant) ant.classList.remove('sel');
        t.classList.add('sel');
        d.classList.remove('late');
        void d.offsetWidth;
        d.classList.add('late');
        if (t.hasAttribute('data-cod')) {
          var cod = t.getAttribute('data-cod'), aa = window.CODONES[cod], inf = window.AMINOACIDOS[aa];
          d.style.borderLeftColor = COLAA[inf.clase] || 'var(--pri-3)';
          d.innerHTML = '<strong class="mono">' + cod + '</strong> → ' + esc(inf.nombre) + ' (' + esc(inf.abr) + ', ' + aa + ') · ' + esc(inf.clase) +
            (window.CODONES_INICIO.indexOf(cod) >= 0 ? ' · codón de inicio' : '');
        } else {
          var a = t.getAttribute('data-aa'), i2 = window.AMINOACIDOS[a];
          var cods = Object.keys(window.CODONES).filter(function (c) { return window.CODONES[c] === a; });
          d.style.borderLeftColor = COLAA[i2.clase] || 'var(--pri-3)';
          d.innerHTML = '<strong>' + esc(i2.nombre) + '</strong> (' + esc(i2.abr) + ') · ' + cods.length + (cods.length === 1 ? ' codón: ' : ' codones: ') + '<span class="mono">' + cods.join(' ') + '</span>';
        }
      });
    }
    if (hash === '#/ciencia/pcr') pcrCopias(30);
    if (hash === '#/ciencia/gram') { gramPaso = 0; pintaGram(); }
    if (hash === '#/ciencia/quiz') { quiz = { i: 0, aciertos: 0, resp: null }; pintaQuiz(); }
    if (hash === '#/ciencia/antibiograma') pintaAnti();
    if (hash === '#/ciencia/pipeta') pintaPip();
    if (hash === '#/ciencia/siembra') { cuad = 1; pintaSiembra(); }
  };

  var animPCR = null;
  function sinMovimiento() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  /* Un ciclo completo: separar, alinear, extender y volver a empezar. */
  function correrCiclo() {
    var sv = window.$('.pcr-anim');
    if (!sv) return;
    animPCR && animPCR.forEach(clearTimeout);
    animPCR = [];
    function marca(k) { window.$$('.etapa').forEach(function (n, j) { n.classList.toggle('on', j === k); }); }
    if (sinMovimiento()) { sv.setAttribute('data-fase', '3'); marca(2); return; }
    var guion = [[1, 0, 0], [2, 1, 1500], [3, 2, 3000], [1, 0, 5600], [2, 1, 7100], [3, 2, 8600], [0, -1, 11400]];
    guion.forEach(function (g) {
      animPCR.push(setTimeout(function () { sv.setAttribute('data-fase', g[0]); marca(g[1]); }, g[2]));
    });
  }
  V.click = function (a, b) {
    if (a === 'el') { pintaElemento(b.getAttribute('data-z')); return true; }
    if (a === 'f-tesis') { filtroTesis = b.getAttribute('data-f'); window.$('#vista').innerHTML = V.tesis(); return true; }
    if (a === 'flip') { b.classList.toggle('v'); return true; }
    if (a === 'pic') {
      var p = window.PICTOGRAMAS.filter(function (x) { return x.id === b.getAttribute('data-id'); })[0];
      window.$('#picDet').innerHTML = '<strong>' + esc(p.n) + '</strong> · ' + esc(p.d);
      return true;
    }
    if (a === 'gram-paso') { gramPaso = +b.getAttribute('data-i'); pintaGram(); return true; }
    if (a === 'gram-next') { gramPaso = Math.min(GRAM_PASOS.length - 1, gramPaso + 1); pintaGram(); return true; }
    if (a === 'gram-prev') { gramPaso = Math.max(0, gramPaso - 1); pintaGram(); return true; }
    if (a === 'quiz-op') {
      if (quiz.resp == null) {
        quiz.resp = +b.getAttribute('data-i');
        if (quiz.resp === PREGUNTAS[quiz.i].r) { quiz.aciertos++; if (navigator.vibrate) navigator.vibrate(20); }
        pintaQuiz();
      }
      return true;
    }
    if (a === 'quiz-sig') { quiz.i++; quiz.resp = null; pintaQuiz(); return true; }
    if (a === 'quiz-otra') { quiz = { i: 0, aciertos: 0, resp: null }; pintaQuiz(); return true; }
    if (a === 'mm-add') { var e = mmEstado(); e.filas.push({ n: 'Componente', s: 10, f: 1, u: '×' }); window.guardar('mm', e); mmPinta(); return true; }
    if (a === 'mm-del') { var e2 = mmEstado(); e2.filas.splice(+b.getAttribute('data-i'), 1); window.guardar('mm', e2); mmPinta(); return true; }
    if (a === 'mm-reset') {
      window.guardar('mm', null);
      window.$('#vista').innerHTML = V.mastermix(window.CALCS.filter(function (c) { return c.id === 'mastermix'; })[0]);
      V.montar(); return true;
    }
    if (a === 'ig-add') { var e3 = igEstado(); e3.m.push({ n: 'Muestra ' + (e3.m.length + 1), c: 100 }); window.guardar('ig', e3); igPinta(); return true; }
    if (a === 'ig-del') { var e4 = igEstado(); e4.m.splice(+b.getAttribute('data-i'), 1); window.guardar('ig', e4); igPinta(); return true; }
    if (a === 'ig-min') {
      var e5 = igEstado(), mn = Math.min.apply(null, e5.m.map(function (m) { return m.c > 0 ? m.c : Infinity; }));
      if (isFinite(mn)) { e5.obj = mn; window.guardar('ig', e5); window.$('#ig_obj').value = mn; igCalcula(); }
      return true;
    }
    if (a === 'pcr-anim') { correrCiclo(); return true; }
    if (a === 'perfil-anim') {
      var mv = document.getElementById('perfilMov'), sv = window.$('.perfil-pcr');
      if (mv && mv.beginElement && sv && !sinMovimiento()) {
        sv.classList.add('corriendo');
        try { mv.beginElement(); } catch (e) {}
        clearTimeout(perfilT);
        perfilT = setTimeout(function () { sv.classList.remove('corriendo'); }, 18200);
      }
      return true;
    }
    if (a === 'ab-sel') { anti.ab = b.getAttribute('data-id'); pintaAnti(); return true; }
    if (a === 'pip-sel') { pip.m = b.getAttribute('data-id'); pintaPip(); return true; }
    if (a === 'gram-reset') { gramPaso = 0; pintaGram(); return true; }
    if (a === 'cuad-sel') { cuad = +b.getAttribute('data-i'); pintaSiembra(); return true; }
    if (a === 'cuad-mas') { cuad = Math.min(4, cuad + 1); pintaSiembra(); return true; }
    if (a === 'cuad-reset') { cuad = 1; pintaSiembra(); return true; }
    if (a === 'borrar') {
      if (confirm('¿Borrar los datos guardados en este dispositivo?')) {
        Object.keys(localStorage).forEach(function (k) { if (k.indexOf('liam.') === 0) localStorage.removeItem(k); });
        location.hash = '#/'; location.reload();
      }
      return true;
    }
    return false;
  };

  document.addEventListener('change', function (ev) {
    if (window.LABT && window.LABT.entrada) window.LABT.entrada(ev.target);
  });

  document.addEventListener('input', function (ev) {
    var t = ev.target;
    if (window.LABT && window.LABT.entrada && window.LABT.entrada(t)) return;
    if (t.hasAttribute && t.hasAttribute('data-mm')) {
      var e = mmEstado(), i = +t.getAttribute('data-i'), k = t.getAttribute('data-mm');
      e.filas[i][k] = k === 'n' ? t.value : parseFloat(t.value);
      window.guardar('mm', e); mmCalcula();
    }
    if (t.hasAttribute && t.hasAttribute('data-ig')) {
      var e2 = igEstado(), i2 = +t.getAttribute('data-i'), k2 = t.getAttribute('data-ig');
      e2.m[i2][k2] = k2 === 'n' ? t.value : parseFloat(t.value);
      window.guardar('ig', e2); igCalcula();
    }
    if (t.getAttribute && t.getAttribute('data-a') === 'pcr-ciclos') pcrCopias(+t.value);
    if (t.getAttribute && t.getAttribute('data-a') === 'ab-halo') { anti.halo = +t.value; pintaAnti(); }
    if (t.getAttribute && t.getAttribute('data-a') === 'ab-mcf') { anti.mcf = +t.value; pintaAnti(); }
    if (t.getAttribute && t.getAttribute('data-a') === 'pip-vol') { pip.v = +t.value; pintaPip(); }
  });
})();
