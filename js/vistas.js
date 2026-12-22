/* Vistas con interfaz propia: mezcla maestra, igualador, tesis y divulgación. */
(function () {
  'use strict';
  var ico = window.ico, U = window.CALC_UTIL;
  function esc(s) { return window.esc(s); }
  var V = {};
  window.VISTAS = V;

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
    h += '<form id="formMM" autocomplete="off"><div class="rejilla tres">' +
      campoNum('mm_n', 'Reacciones', e.n, 1) + campoNum('mm_vol', 'Volumen (µL)', e.vol, 1) + campoNum('mm_extra', 'Excedente (%)', e.extra, 1) +
      '</div></form>';
    h += '<div class="rot" style="margin-top:15px">Componentes</div><div id="mmFilas"></div>';
    h += '<button class="btn fantasma ancho" data-a="mm-add" style="margin-top:9px">' + ico('mas') + 'Agregar componente</button>';
    h += '<div id="mmSalida"></div>';
    h += '<button class="btn fantasma ancho" data-a="mm-reset" style="margin-top:11px">' + ico('reiniciar') + 'Volver a los valores de ejemplo</button>';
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
          '<span class="fijo-et">µL fijos</span></div></div>';
      }
      return cab + '<div class="rejilla dos">' +
        '<div class="ctrl"><input type="number" inputmode="decimal" step="any" value="' + f.s + '" data-mm="s" data-i="' + i + '" aria-label="Stock"></div>' +
        '<div class="ctrl"><input type="number" inputmode="decimal" step="any" value="' + f.f + '" data-mm="f" data-i="' + i + '" aria-label="Final"></div>' +
        '</div><div class="rejilla dos" style="margin-top:4px"><div class="d" style="font-size:.78rem;color:var(--tinta-3)">Stock (' + esc(f.u) + ')</div>' +
        '<div class="d" style="font-size:.78rem;color:var(--tinta-3)">Final (' + esc(f.u) + ')</div></div></div>';
    }).join('');
    mmCalcula();
  }
  function mmCalcula() {
    var e = mmEstado(), out = window.$('#mmSalida');
    if (!out) return;
    var n = e.n, vol = e.vol, k = n * (1 + e.extra / 100);
    if (!(n > 0) || !(vol > 0)) { out.innerHTML = '<div class="salida mal"><div class="et">Falta algo</div><div class="n2">Indica cuántas reacciones y de qué volumen.</div></div>'; return; }
    var filas = [], suma = 0, mal = null;
    e.filas.forEach(function (f) {
      var v;
      if (f.fijo != null) v = +f.fijo;
      else {
        if (!(f.s > 0)) { mal = f.n; return; }
        v = vol * (f.f / f.s);
        if (f.f > f.s) mal = f.n;
      }
      suma += v;
      filas.push([f.n, U.sig(v, 4), U.sig(v * k, 4)]);
    });
    var agua = vol - suma;
    if (mal) { out.innerHTML = '<div class="salida mal"><div class="et">Revisa ' + esc(mal) + '</div><div class="n2">La concentración final no puede ser mayor que la del stock, y el stock no puede ser cero.</div></div>'; return; }
    if (agua < 0) { out.innerHTML = '<div class="salida mal"><div class="et">No cabe</div><div class="n2">Los componentes suman ' + U.sig(suma, 4) + ' µL y la reacción es de ' + vol + ' µL. Sube el volumen de reacción o baja alguna concentración.</div></div>'; return; }
    filas.unshift(['Agua libre de nucleasas', U.sig(agua, 4), U.sig(agua * k, 4)]);
    filas.push(['Total', U.sig(vol, 4), U.sig(vol * k, 4)]);
    out.innerHTML = '<div class="salida"><div class="et">Volumen total de la mezcla</div><div class="v">' + U.sig(vol * k, 4) + '<small>µL</small></div>' +
      '<div class="n2">Para ' + n + ' reacciones con ' + e.extra + ' % de excedente. Reparte ' + U.sig(vol - (e.filas.filter(function (f) { return f.fijo != null; })[0] ? +e.filas.filter(function (f) { return f.fijo != null; })[0].fijo : 0), 4) + ' µL por tubo y agrega el molde aparte.</div></div>' +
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
    h += '<div class="rot" style="margin-top:9px">Muestras</div><div id="igFilas"></div>';
    h += '<div class="rejilla dos" style="margin-top:9px">' +
      '<button class="btn fantasma" data-a="ig-add">' + ico('mas') + 'Muestra</button>' +
      '<button class="btn fantasma" data-a="ig-min">' + ico('menos') + 'Usar la más diluida</button></div>';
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
      window.tablaHTML({ columnas: ['Muestra', 'ng/µL', 'µL de muestra', 'µL de agua'], filas: filas }) + '</div>' +
      (isFinite(minC) ? '<div class="nota" style="margin-top:11px">La muestra más diluida está en ' + U.sig(minC, 4) + ' ng/µL: por arriba de esa concentración no todas alcanzan.</div>' : '');
  }

  /* ── Tesis ──────────────────────────────────────────────────── */
  var filtroTesis = 'todas';
  V.tesis = function () {
    var L = window.LAB, T = window.TESIS;
    var temas = {};
    T.forEach(function (t) { (t.tema || []).forEach(function (x) { temas[x] = (temas[x] || 0) + 1; }); });
    var orden = Object.keys(temas).sort(function (a, b) { return temas[b] - temas[a]; }).slice(0, 10);

    var h = '<h1>Tesis del laboratorio</h1><p class="lede">Quién trabajó qué, y con qué protocolos. Toca una tesis para ver las técnicas que usa.</p>';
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
        '<div class="pie"><span class="anio mono">' + t.anio + '</span>' +
        '<span class="marca-t' + (t.estado === 'curso' ? ' guinda' : '') + '">' + (t.estado === 'curso' ? 'En curso' : t.grado) + '</span>' +
        (t.tema || []).slice(0, 3).map(function (x) { return '<span class="marca-t">' + esc(x) + '</span>'; }).join('') + '</div>' +
        (t.nota ? '<div class="d" style="font-size:.84rem;color:var(--tinta-3);margin-top:6px">' + esc(t.nota) + '</div>' : '') +
        (ids.length ? '<div class="pie" style="margin-top:10px;border-top:1px solid var(--linea);padding-top:9px">' +
          '<span style="font-size:.78rem;color:var(--tinta-3)">Protocolos:</span>' +
          ids.map(function (id) {
            var p = window.PROTOCOLOS.filter(function (x) { return x.id === id; })[0];
            return p ? '<a class="chip" href="#/protocolo/' + id + '">' + ico(p.icono) + esc(p.titulo.length > 26 ? p.titulo.slice(0, 25) + '…' : p.titulo) + '</a>' : '';
          }).join('') + '</div>' : '') +
        '</article>';
    }).join('') + '</div>';

    h += '<section style="margin-top:24px"><div class="rot">El laboratorio</div>' +
      '<div class="card pad"><p style="margin:0 0 9px">Responsable: <strong>' + esc(L.responsable) + '</strong></p>' +
      '<div class="marcas">' + L.temas.map(function (t) { return '<span class="marca-t">' + esc(t) + '</span>'; }).join('') + '</div></div></section>';
    h += '<section>' + '<div class="rot">Estancias</div><div class="card pad"><p>' + esc(L.estancias.texto) + '</p>' +
      '<a class="btn ancho" href="' + esc(L.estancias.url) + '" target="_blank" rel="noopener">' + ico('enlace') + 'Registro de estancias</a></div></section>';
    h += '<section>' + window.filaUI(esc(L.url), 'enlace', '', 'Página oficial del laboratorio', 'CBG-IPN') + '</section>';
    return h;
  };

  /* ── Divulgación ────────────────────────────────────────────── */
  V.ciencia = function () {
    var m = [
      ['codigo', 'adn', 'Código genético', 'Rueda interactiva y traductor de secuencias'],
      ['tabla', 'calculadora', 'Tabla periódica', '118 elementos, con su papel en el laboratorio'],
      ['pcr', 'termociclador', '¿Qué es la PCR?', 'Qué lleva el tubo y qué pasa en cada ciclo'],
      ['colores', 'hoja', 'Los colores de la biotecnología', 'Las diez ramas y qué hace cada una'],
      ['micro', 'bacteria', 'Microbiología mínima', 'Tarjetas para ferias y visitas escolares'],
      ['quimica', 'matraz', 'Unidades y seguridad', 'Concentración, moles y pictogramas']
    ];
    return '<h1>Divulgación</h1><p class="lede">Material del laboratorio para explicar lo que hacemos, dentro y fuera del CBG.</p>' +
      '<div class="rejilla">' + m.map(function (x) {
        return window.filaUI('#/ciencia/' + x[0], x[1], 'guinda', x[2], x[3]);
      }).join('') + '</div>';
  };

  V.cienciaMod = function (id) {
    if (id === 'codigo') return modCodigo();
    if (id === 'tabla') return modTabla();
    if (id === 'pcr') return modPCR();
    if (id === 'colores') return modColores();
    if (id === 'micro') return modMicro();
    if (id === 'quimica') return modQuimica();
    return V.ciencia();
  };

  /* Rueda del código genético */
  var BASES = ['U', 'C', 'A', 'G'];
  var COLB = { U: '#E0A33E', C: '#4E86C6', A: '#D4616B', G: '#5FA873' };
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
      s += '<path class="seg" d="' + arco(c, c, r[0], r[1], a1, a2) + '" fill="' + COLB[b1] + '" stroke="#fff" stroke-width="1.5"/>';
      s += texto(c, c, (r[0] + r[1]) / 2, a1 + 45, b1, 21, '#fff');
      BASES.forEach(function (b2, j) {
        var b1a = a1 + j * 22.5, b2a = b1a + 22.5;
        s += '<path class="seg" d="' + arco(c, c, r[1], r[2], b1a, b2a) + '" fill="' + COLB[b2] + '" fill-opacity=".82" stroke="#fff" stroke-width="1.2"/>';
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
    s += '<circle cx="' + c + '" cy="' + c + '" r="13" fill="#fff"/>' + texto(c, c, 0, 0, "5′", 12, '#1b1b1b');
    return '<svg class="rueda" viewBox="0 0 ' + S + ' ' + S + '" role="img" aria-label="Rueda del código genético">' + s + '</svg>';
  }
  function modCodigo() {
    var h = window.cabeceraUI('Código genético', 'Se lee del centro hacia afuera: primera, segunda y tercera base.', true);
    h += '<div class="rueda-env">' + ruedaSVG() + '</div>';
    h += '<div id="codDetalle" class="nota">Toca cualquier anillo para ver el codón y su aminoácido.</div>';
    h += '<section style="margin-top:20px"><div class="rot">Traductor</div>' +
      '<div class="campo"><label for="seqIn">Secuencia de ADN o ARN</label>' +
      '<textarea id="seqIn" class="txtin" rows="3" spellcheck="false">ATGGTTAGCAAAGGCGAAGAACTGTTTACCGGCTAA</textarea></div>' +
      '<div class="rejilla tres"><div class="campo"><label for="marco">Marco de lectura</label>' +
      '<select class="sel" id="marco"><option value="1">+1</option><option value="2">+2</option><option value="3">+3</option>' +
      '<option value="r1">−1</option><option value="r2">−2</option><option value="r3">−3</option></select></div>' +
      '<div class="campo"><label for="desdeAug">Empezar en</label><select class="sel" id="desdeAug">' +
      '<option value="0">El inicio</option><option value="1">El primer AUG</option></select></div>' +
      '<div class="campo"><label>&nbsp;</label><button class="btn fantasma ancho" data-a="cod-limpiar">Limpiar</button></div></div>' +
      '<div id="trad"></div></section>';
    h += '<section><div class="rot">Clases de aminoácido</div><div class="marcas">' +
      Object.keys(COLAA).map(function (k) {
        return '<span class="marca-t" style="background:' + COLAA[k] + ';color:' + (k === 'paro' ? '#fff' : '#1b1b1b') + ';border-color:transparent">' + esc(k) + '</span>';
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
      prot += aa === '*' ? '*' : aa;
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
        ';background:' + COLCAT[e.c] + '" aria-label="' + esc(e.n) + '"><span class="z">' + e.z + '</span><span class="s">' + e.s + '</span></button>';
    });
    h += '<div style="grid-row:9;grid-column:1/3"></div>';
    h += '</div></div>';
    h += '<div id="elDet" class="card pad" style="margin-top:13px"><div class="lede">Elige un elemento para ver su masa atómica y, cuando lo haya, su papel en el laboratorio.</div></div>';
    h += '<section style="margin-top:17px"><div class="rot">Familias</div><div class="marcas">' +
      Object.keys(NOMCAT).map(function (k) {
        return '<span class="marca-t" style="background:' + COLCAT[k] + ';color:#14181B;border-color:transparent">' + esc(NOMCAT[k]) + '</span>';
      }).join('') + '</div></section>';
    h += '<div class="nota" style="margin-top:13px">Masas atómicas estándar de la IUPAC. Para los elementos sin isótopos estables se indica el número de masa del isótopo más estable.</div>';
    return h;
  }
  function pintaElemento(z) {
    var e = window.ELEMENTOS.filter(function (x) { return x.z === +z; })[0], d = window.$('#elDet');
    if (!e || !d) return;
    window.$$('.el').forEach(function (b) { b.classList.toggle('sel', b.getAttribute('data-z') === String(z)); });
    d.innerHTML = '<div style="display:flex;gap:14px;align-items:flex-start">' +
      '<div style="width:68px;height:68px;border-radius:10px;display:grid;place-items:center;background:' + COLCAT[e.c] + ';color:#14181B;flex:none">' +
      '<div style="font-family:PlexCond;font-weight:700;font-size:1.7rem;line-height:1">' + e.s + '</div>' +
      '<div class="mono" style="font-size:.7rem">' + e.z + '</div></div>' +
      '<div><h3>' + esc(e.n) + '</h3><div class="mono" style="font-size:.92rem;color:var(--tinta-2)">' +
      (e.m ? U.sig(e.m, 6) + ' g/mol' : 'masa no establecida') + '</div>' +
      '<div class="marcas" style="margin-top:7px"><span class="marca-t">' + esc(NOMCAT[e.c]) + '</span>' +
      '<span class="marca-t">periodo ' + e.p + '</span>' + (e.g ? '<span class="marca-t">grupo ' + e.g + '</span>' : '') +
      (e.en ? '<span class="marca-t">χ ' + e.en + '</span>' : '') + '</div></div></div>' +
      (e.bio ? '<div class="dato" style="margin-top:12px"><div class="k">En el laboratorio</div><p>' + esc(e.bio) + '</p></div>' : '');
  }

  /* PCR */
  function modPCR() {
    var P = window.PCR_EXPLICA;
    var h = window.cabeceraUI(P.titulo, 'Reacción en cadena de la polimerasa', true);
    h += '<div class="dato"><p>' + esc(P.entrada) + '</p></div>';
    h += '<section style="margin-top:18px"><div class="rot">Qué lleva el tubo</div><div class="rejilla">' +
      P.ingredientes.map(function (i) {
        return '<div class="color-bt"><span class="color-pt" style="background:' + i.color + '"></span>' +
          '<div><div class="n">' + esc(i.n) + '</div><div style="font-size:.9rem;color:var(--tinta-2);line-height:1.45">' + esc(i.d) + '</div></div></div>';
      }).join('') + '</div></section>';
    h += '<section><div class="rot">Qué pasa en cada ciclo</div><div class="ciclo-pcr" id="cicloPCR">' +
      P.etapas.map(function (e, i) {
        return '<div class="etapa" data-et="' + i + '"><div class="temp">' + esc(e.t) + '</div>' +
          '<div><div style="font-family:PlexCond;font-weight:700;font-size:1.05rem">' + esc(e.n) + '</div>' +
          '<div style="font-size:.92rem;color:var(--tinta-2);line-height:1.45">' + esc(e.d) + '</div></div></div>';
      }).join('') + '</div>' +
      '<button class="btn ancho" data-a="pcr-anim" style="margin-top:11px">' + ico('play') + 'Ver un ciclo</button></section>';
    h += '<section><div class="rot">Cuántas copias</div><div class="campo"><label for="ciclos">Ciclos</label>' +
      '<input id="ciclos" type="range" min="1" max="40" value="30" style="width:100%" data-a="pcr-ciclos"></div>' +
      '<div class="salida"><div class="et">Copias a partir de una molécula</div><div class="v" id="pcrCopias">1.07 × 10^9</div>' +
      '<div class="n2" id="pcrTxt">30 ciclos</div></div></section>';
    h += '<div class="nota">' + esc(P.cierre) + '</div>';
    h += '<section style="margin-top:15px">' + window.filaUI('#/protocolo/pcr', 'termociclador', 'azul', 'Protocolo de PCR del laboratorio', 'Mezcla maestra, programa y controles') + '</section>';
    return h;
  }

  /* Colores, microbiología mínima, química */
  function modColores() {
    var h = window.cabeceraUI('Los colores de la biotecnología', 'Cada rama tiene su color. El laboratorio trabaja sobre todo en la gris, la roja y la verde.', true);
    h += '<div class="rejilla">' + window.COLORES_BIOTEC.map(function (c) {
      return '<div class="color-bt"><span class="color-pt" style="background:' + c.hex + '"></span>' +
        '<div style="min-width:0"><div class="n">' + esc(c.n) + '</div><div class="t">' + esc(c.t) + '</div>' +
        '<ul>' + c.items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul></div></div>';
    }).join('') + '</div>';
    h += '<div class="nota" style="margin-top:15px">Material de divulgación del Laboratorio de Interacción Ambiente-Microorganismo, CBG-IPN.</div>';
    return h;
  }
  function modMicro() {
    var M = window.MICRO_MINIMA;
    var h = window.cabeceraUI(M.titulo, M.subtitulo, true);
    h += '<div class="rejilla">' + M.tarjetas.map(function (t, i) {
      return '<div class="flip" data-a="flip" data-i="' + i + '"><div class="flip-in">' +
        '<div class="flip-c"><span class="ficha guinda">' + ico(t.icono) + '</span><div class="q">' + esc(t.p) + '</div>' +
        '<div class="pista">Toca para ver la respuesta</div></div>' +
        '<div class="flip-c flip-b"><div class="a">' + esc(t.r) + '</div></div></div></div>';
    }).join('') + '</div>';
    h += '<div class="nota" style="margin-top:15px">' + esc(M.credito) + '</div>';
    return h;
  }
  function modQuimica() {
    var h = window.cabeceraUI('Unidades y seguridad', 'Lo que hay que tener a la mano al preparar una solución.', true);
    h += '<section><div class="rot">Unidades de concentración</div><div class="rejilla">' +
      window.CONCENTRACION.map(function (c) {
        return '<div class="card pad"><div style="font-family:PlexCond;font-weight:700">' + esc(c.n) + '</div>' +
          '<div class="mono" style="color:var(--guinda);font-size:.95rem;margin:4px 0">' + esc(c.f) + '</div>' +
          '<div style="font-size:.89rem;color:var(--tinta-2);line-height:1.45">' + esc(c.d) + '</div></div>';
      }).join('') + '</div></section>';
    h += '<section><div class="rot">De gramos a moles</div><div class="card pad">' +
      '<div class="mono" style="line-height:2;font-size:.95rem">' +
      'n (mol) = masa (g) ÷ masa molar (g/mol)<br>' +
      'partículas = n × 6.022 × 10²³<br>' +
      'V de un gas ideal a TPE = n × 22.4 L</div></div>' +
      '<div style="margin-top:9px">' + window.filaUI('#/calc/peso-molecular', 'calculadora', 'azul', 'Calcular un peso molecular', 'Desde la fórmula química') + '</div></section>';
    h += '<section><div class="rot">Pictogramas de seguridad</div><div class="rejilla tres">' +
      window.PICTOGRAMAS.map(function (p) {
        return '<button class="card pic" data-a="pic" data-id="' + p.id + '">' + rombo(p.id) + '<span class="n">' + esc(p.n) + '</span></button>';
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

  /* ── Acerca de ──────────────────────────────────────────────── */
  V.acerca = function () {
    var L = window.LAB;
    var h = window.cabeceraUI('Acerca de', L.nombre, true);
    h += '<section><div class="card pad"><div style="display:flex;gap:13px;align-items:center">' +
      '<img src="assets/liam-logo.png" alt="" width="64" height="64">' +
      '<div><div style="font-family:PlexCond;font-weight:700;font-size:1.05rem">' + esc(L.siglas) + '</div>' +
      '<div style="font-size:.86rem;color:var(--tinta-3)">' + esc(L.centro) + '<br>' + esc(L.institucion) + ' · ' + esc(L.sede) + '</div></div></div></div></section>';
    h += '<section><div class="rot">Equipo</div><div class="rejilla">' + L.equipo.map(function (p) {
      return '<div class="card pad"><div style="font-family:PlexCond;font-weight:600">' + esc(p.nombre) + '</div>' +
        '<div style="font-size:.86rem;color:var(--tinta-3)">' + esc(p.cargo) + '</div>' +
        '<div class="mono" style="font-size:.84rem;margin-top:5px"><a href="mailto:' + esc(p.correo) + '">' + esc(p.correo) + '</a> · ext. ' + esc(p.ext) + '</div></div>';
    }).join('') + '</div></section>';
    h += '<section><div class="rot">Servicios</div><div class="card pad"><ul style="margin:0;padding-left:19px;line-height:1.6">' +
      L.servicios.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></div></section>';
    h += '<section><div class="rot">Cursos</div><div class="marcas">' +
      L.cursos.map(function (c) { return '<span class="marca-t guinda">' + esc(c) + '</span>'; }).join('') + '</div></section>';
    h += '<section><div class="rot">Ajustes</div><div class="rejilla">' +
      '<button class="fila" data-a="guantes"><span class="ficha ambar">' + ico('guantes') + '</span>' +
      '<span class="txt"><span class="n">Modo guantes</span><span class="d">Texto y botones más grandes</span></span></button>' +
      '<button class="fila" data-a="borrar"><span class="ficha">' + ico('residuos') + '</span>' +
      '<span class="txt"><span class="n">Borrar datos guardados</span><span class="d">Temporizadores, mezclas y preferencias</span></span></button>' +
      '</div></section>';
    h += '<section><div class="rot">Sobre esta app</div><div class="card pad" style="font-size:.9rem;line-height:1.6">' +
      '<p>Funciona sin conexión y no manda nada a ningún servidor: lo que escribes se queda en tu teléfono.</p>' +
      '<p>Los protocolos son guías de trabajo. Antes de usarlos, compáralos con la ficha técnica vigente del fabricante y con el manual del laboratorio.</p>' +
      '<p style="margin:0">Versión 1.0 · diciembre de 2026</p></div></section>';
    h += '<section>' + window.filaUI(esc(L.url), 'enlace', '', 'Página del laboratorio', 'cbg.ipn.mx') + '</section>';
    return h;
  };

  /* ── Montaje y eventos de estas vistas ──────────────────────── */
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
        var n = window.$(s); if (n) n.addEventListener('input', traducir), n.addEventListener('change', traducir);
      });
      var sv = window.$('.rueda');
      if (sv) sv.addEventListener('click', function (ev) {
        var t = ev.target.closest('[data-cod],[data-aa]');
        if (!t) return;
        var d = window.$('#codDetalle');
        if (t.hasAttribute('data-cod')) {
          var cod = t.getAttribute('data-cod'), aa = window.CODONES[cod], inf = window.AMINOACIDOS[aa];
          d.innerHTML = '<strong class="mono">' + cod + '</strong> → ' + esc(inf.nombre) + ' (' + esc(inf.abr) + ', ' + aa + ') · ' + esc(inf.clase) +
            (window.CODONES_INICIO.indexOf(cod) >= 0 ? ' · codón de inicio' : '');
        } else {
          var a = t.getAttribute('data-aa'), i2 = window.AMINOACIDOS[a];
          var cods = Object.keys(window.CODONES).filter(function (c) { return window.CODONES[c] === a; });
          d.innerHTML = '<strong>' + esc(i2.nombre) + '</strong> (' + esc(i2.abr) + ') · ' + cods.length + ' codones: <span class="mono">' + cods.join(' ') + '</span>';
        }
      });
    }
    if (hash === '#/ciencia/pcr') pcrCopias(30);
  };

  function pcrCopias(n) {
    var e = window.$('#pcrCopias'), t = window.$('#pcrTxt');
    if (!e) return;
    e.textContent = U.cient(Math.pow(2, n));
    t.textContent = n + ' ciclos · ' + (n < 20 ? 'todavía no se ve en gel' : n < 30 ? 'ya es visible en gel' : 'la reacción empieza a saturarse');
  }

  var animPCR = null;
  V.click = function (a, b, ev) {
    if (a === 'el') { pintaElemento(b.getAttribute('data-z')); return true; }
    if (a === 'f-tesis') { filtroTesis = b.getAttribute('data-f'); window.$('#vista').innerHTML = V.tesis(); return true; }
    if (a === 'flip') { b.classList.toggle('v'); return true; }
    if (a === 'pic') {
      var p = window.PICTOGRAMAS.filter(function (x) { return x.id === b.getAttribute('data-id'); })[0];
      window.$('#picDet').innerHTML = '<strong>' + esc(p.n) + '</strong> · ' + esc(p.d);
      return true;
    }
    if (a === 'cod-limpiar') { window.$('#seqIn').value = ''; traducir(); return true; }
    if (a === 'mm-add') {
      var e = mmEstado(); e.filas.push({ n: 'Componente', s: 10, f: 1, u: '×' }); window.guardar('mm', e); mmPinta(); return true;
    }
    if (a === 'mm-del') {
      var e2 = mmEstado(); e2.filas.splice(+b.getAttribute('data-i'), 1); window.guardar('mm', e2); mmPinta(); return true;
    }
    if (a === 'mm-reset') { window.guardar('mm', null); window.$('#vista').innerHTML = V.mastermix(window.CALCS.filter(function (c) { return c.id === 'mastermix'; })[0]); V.montar(); return true; }
    if (a === 'ig-add') {
      var e3 = igEstado(); e3.m.push({ n: 'Muestra ' + (e3.m.length + 1), c: 100 }); window.guardar('ig', e3); igPinta(); return true;
    }
    if (a === 'ig-del') {
      var e4 = igEstado(); e4.m.splice(+b.getAttribute('data-i'), 1); window.guardar('ig', e4); igPinta(); return true;
    }
    if (a === 'ig-min') {
      var e5 = igEstado();
      var mn = Math.min.apply(null, e5.m.map(function (m) { return m.c > 0 ? m.c : Infinity; }));
      if (isFinite(mn)) { e5.obj = mn; window.guardar('ig', e5); window.$('#ig_obj').value = mn; igCalcula(); }
      return true;
    }
    if (a === 'pcr-anim') {
      if (animPCR) { clearInterval(animPCR); animPCR = null; }
      var i = 0;
      animPCR = setInterval(function () {
        window.$$('.etapa').forEach(function (n, k) { n.classList.toggle('on', k === i % 3); });
        i++;
        if (i > 8) { clearInterval(animPCR); animPCR = null; window.$$('.etapa').forEach(function (n) { n.classList.remove('on'); }); }
      }, 950);
      return true;
    }
    if (a === 'borrar') {
      if (confirm('¿Borrar los datos guardados en este dispositivo?')) {
        Object.keys(localStorage).forEach(function (k) { if (k.indexOf('liam.') === 0) localStorage.removeItem(k); });
        location.hash = '#/'; location.reload();
      }
      return true;
    }
    return false;
  };

  /* Entradas dinámicas de las tablas editables */
  document.addEventListener('input', function (ev) {
    var t = ev.target;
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
  });
})();
