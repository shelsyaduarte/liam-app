/* LIAM · núcleo de la aplicación: estado, rutas, calculadoras, protocolos y temporizadores. */
(function () {
  'use strict';

  var U = window.CALC_UTIL, ico = window.ico;
  var app = { ruta: '', temporizadores: [], contador: 0, colonias: [], tick: null, wake: null, audio: null };
  window.APP = app;

  /* ── Utilidades ─────────────────────────────────────────────── */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  window.esc = esc;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  window.$ = $; window.$$ = $$;

  function guardar(k, v) { try { localStorage.setItem('liam.' + k, JSON.stringify(v)); } catch (e) {} }
  function leer(k, d) {
    try { var v = localStorage.getItem('liam.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; }
  }
  window.guardar = guardar; window.leer = leer;

  function hhmmss(s) {
    s = Math.max(0, Math.round(s));
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), g = s % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(g).padStart(2, '0');
  }
  function durTxt(s) {
    if (s >= 3600) return (s / 3600) + ' h';
    if (s >= 60) return (s / 60) + ' min';
    return s + ' s';
  }

  /* ── Sonido y vibración ─────────────────────────────────────── */
  function bip(veces) {
    try {
      if (!app.audio) app.audio = new (window.AudioContext || window.webkitAudioContext)();
      var ctx = app.audio;
      if (ctx.state === 'suspended') ctx.resume();
      for (var i = 0; i < (veces || 3); i++) {
        var o = ctx.createOscillator(), gn = ctx.createGain(), t = ctx.currentTime + i * 0.42;
        o.frequency.value = 880; o.type = 'sine';
        gn.gain.setValueAtTime(0.0001, t);
        gn.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
        gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.33);
        o.connect(gn); gn.connect(ctx.destination); o.start(t); o.stop(t + 0.35);
      }
    } catch (e) {}
    if (navigator.vibrate) navigator.vibrate([220, 110, 220, 110, 420]);
  }
  window.bip = bip;

  /* ── Temporizadores ─────────────────────────────────────────── */
  function cargarTemporizadores() {
    app.temporizadores = (leer('timers', []) || []).map(function (t) {
      if (t.corriendo && t.fin) {
        t.resto = Math.max(0, (t.fin - Date.now()) / 1000);
        if (t.resto <= 0) { t.corriendo = false; t.sono = true; }
      }
      return t;
    });
  }
  function guardarTemporizadores() { guardar('timers', app.temporizadores); }

  function nuevoTemporizador(seg, nombre) {
    var t = { id: 't' + Date.now() + Math.round(Math.random() * 999), n: nombre || 'Temporizador',
      total: seg, resto: seg, corriendo: true, fin: Date.now() + seg * 1000, sono: false };
    app.temporizadores.push(t);
    guardarTemporizadores(); arrancarTick(); bipSilencioso();
    return t;
  }
  function bipSilencioso() { try { if (!app.audio) app.audio = new (window.AudioContext || window.webkitAudioContext)(); if (app.audio.state === 'suspended') app.audio.resume(); } catch (e) {} }
  window.nuevoTemporizador = nuevoTemporizador;

  function alternar(t) {
    if (t.corriendo) { t.resto = Math.max(0, (t.fin - Date.now()) / 1000); t.corriendo = false; }
    else { if (t.resto <= 0) t.resto = t.total; t.fin = Date.now() + t.resto * 1000; t.corriendo = true; t.sono = false; bipSilencioso(); }
    guardarTemporizadores(); arrancarTick();
  }
  function quitar(id) {
    app.temporizadores = app.temporizadores.filter(function (t) { return t.id !== id; });
    guardarTemporizadores(); pintarTemporizadores();
  }
  function arrancarTick() {
    if (app.tick) return;
    app.tick = setInterval(function () {
      var vivo = false;
      app.temporizadores.forEach(function (t) {
        if (!t.corriendo) return;
        t.resto = Math.max(0, (t.fin - Date.now()) / 1000);
        if (t.resto <= 0) {
          t.corriendo = false;
          if (!t.sono) { t.sono = true; bip(4); guardarTemporizadores(); }
        } else vivo = true;
      });
      pintarTemporizadores();
      if (!vivo) { clearInterval(app.tick); app.tick = null; }
    }, 250);
  }
  function pintarTemporizadores() {
    $$('[data-reloj]').forEach(function (n) {
      var t = app.temporizadores.filter(function (x) { return x.id === n.getAttribute('data-reloj'); })[0];
      if (!t) return;
      n.textContent = hhmmss(t.resto);
      var cont = n.closest('.tmr, .reloj-env');
      if (cont) {
        cont.classList.toggle('sono', t.sono && t.resto <= 0);
        cont.classList.toggle('corriendo', t.corriendo);
        cont.classList.toggle('fin', t.sono && t.resto <= 0);
        var aro = cont.querySelector('.anillo circle + circle');
        if (aro && t.total) {
          var largo = 2 * Math.PI * 46;
          aro.setAttribute('stroke-dashoffset', (largo * (1 - Math.max(0, Math.min(1, t.resto / t.total)))).toFixed(1));
        }
      }
      var b = n.closest('.tmr, .runner, main');
      if (b) {
        var bt = b.querySelector('[data-a="tmr-play"][data-id="' + t.id + '"]');
        if (bt) {
          var sv = bt.querySelector('svg');
          if (sv) sv.outerHTML = ico(t.corriendo ? 'pausa' : 'play');
          if (bt.lastChild && bt.lastChild.nodeType === 3) bt.lastChild.nodeValue = t.corriendo ? 'Pausar' : 'Continuar';
        }
      }
    });
    var n2 = $('#navTmr');
    if (n2) {
      var act = app.temporizadores.filter(function (t) { return t.corriendo || (t.sono && t.resto <= 0); }).length;
      n2.textContent = act ? act : '';
      n2.hidden = !act;
    }
  }
  window.pintarTemporizadores = pintarTemporizadores;

  /* ── Componentes ────────────────────────────────────────────── */
  function fila(href, icono, color, n, d) {
    return '<a class="fila" href="' + href + '"><span class="ficha ' + color + '">' + ico(icono) + '</span>' +
      '<span class="txt"><span class="n">' + esc(n) + '</span>' + (d ? '<span class="d">' + esc(d) + '</span>' : '') + '</span>' +
      '<span class="ch">' + ico('ch') + '</span></a>';
  }
  window.filaUI = fila;

  function cabecera(titulo, sub, volver) {
    var h = '';
    if (volver) h += '<button class="volver" data-a="atras">' + ico('atras') + 'Atrás</button>';
    h += '<div class="proto-cab"><h1>' + esc(titulo) + '</h1>' + (sub ? '<div class="sub">' + esc(sub) + '</div>' : '') + '</div>';
    return h;
  }
  window.cabeceraUI = cabecera;

  function enlaceFuente(f) {
    if (!f) return '';
    return '<a class="fila" href="' + esc(f.url) + '" target="_blank" rel="noopener">' +
      '<span class="ficha">' + ico('enlace') + '</span><span class="txt"><span class="n">Consultar la fuente</span>' +
      '<span class="d">' + esc(f.texto) + '</span></span><span class="ch">' + ico('ch') + '</span></a>';
  }

  /* ── Vista: inicio ──────────────────────────────────────────── */
  function vistaInicio() {
    var L = window.LAB, s = window.SABIAS_QUE[Math.floor(Math.random() * window.SABIAS_QUE.length)];
    var accesos = [
      ['#/calc/dilucion', 'gota', 'Dilución', 'C₁V₁ = C₂V₂'],
      ['#/calc/mastermix', 'termociclador', 'Mezcla maestra', 'Volúmenes de PCR'],
      ['#/calc/medios', 'matraz', 'Medios', 'Gramos por volumen'],
      ['#/calc/rcf', 'centrifuga', 'RPM y × g', 'Centrífuga'],
      ['#/temporizadores', 'cronometro', 'Temporizadores', 'Varios a la vez'],
      ['#/contador', 'placa', 'Contador', 'Colonias'],
      ['#/calc/tm', 'termometro', 'Tm de cebadores', 'Y alineamiento'],
      ['#/calc/gel', 'gel', 'Gel de agarosa', 'Con gel simulado'],
      ['#/ciencia/codigo', 'adn', 'Código genético', 'Rueda y traductor']
    ];
    var h = '<section><div class="portada"><div class="encab"><img src="assets/liam-logo.png" alt="" width="58" height="58">' +
      '<div><h1>' + esc(L.nombre) + '</h1><div class="meta">' + esc(L.centro) + ' · ' + esc(L.sede) + '</div></div></div>' +
      '<div class="lamina verde ajustada" style="margin:0">' + (window.ILU ? window.ILU.escena('inicio') : '') + '</div></div></section>';

    var corriendo = app.temporizadores.filter(function (t) { return t.corriendo || (t.sono && t.resto <= 0); });
    if (corriendo.length) {
      h += '<section><div class="rot">En marcha</div><div class="rejilla">' +
        corriendo.map(tarjetaTemporizador).join('') + '</div></section>';
    }

    h += '<section><div class="rot">Lo de siempre</div><div class="accesos">' +
      accesos.map(function (a) {
        return '<a class="acceso" href="' + a[0] + '"><span class="ficha guinda">' + ico(a[1]) + '</span>' +
          '<span class="n">' + esc(a[2]) + '</span><span class="d">' + esc(a[3]) + '</span></a>';
      }).join('') + '</div></section>';

    h += '<section><div class="rot">Protocolos</div><div class="rejilla">' +
      ['adn-wizard', 'pcr', 'kirby-bauer'].map(function (id) {
        var p = proto(id), c = window.AREAS[p.area].color;
        return fila('#/protocolo/' + p.id, p.icono, c, p.titulo, p.subtitulo);
      }).join('') +
      fila('#/protocolos', 'lista', '', 'Ver los ' + window.PROTOCOLOS.length + ' protocolos', 'Microbiología, molecular, resistencia y bioseguridad') +
      '</div></section>';

    h += '<section><div class="rot">' + ico('mundo') + 'Divulgación</div><div class="rejilla dos">' +
      [['codigo', 'adn', 'Código genético', 'molecular'], ['tabla', 'calculadora', 'Tabla periódica', 'micro'],
       ['pcr', 'termociclador', '¿Qué es la PCR?', 'molecular'], ['micro', 'bacteria', 'Microbiología mínima', 'micro']]
      .map(function (x) {
        return '<a class="acceso" href="#/ciencia/' + x[0] + '"><span class="ficha guinda">' + ico(x[1]) + '</span>' +
          '<span class="n">' + esc(x[2]) + '</span></a>';
      }).join('') + '</div></section>';
    h += '<section><div class="dato"><span class="ficha">' + ico('info') + '</span><div><div class="k">¿Sabías que…?</div><p>' + esc(s) + '</p></div></div></section>';
    return h;
  }

  function tarjetaTemporizador(t) {
    return '<div class="tmr' + (t.corriendo ? ' corriendo' : '') + (t.sono && t.resto <= 0 ? ' sono' : '') + '">' +
      '<span class="v mono" data-reloj="' + t.id + '">' + hhmmss(t.resto) + '</span>' +
      '<span class="nm">' + esc(t.n) + '</span>' +
      '<button class="iconbtn" data-a="tmr-play" data-id="' + t.id + '" aria-label="Iniciar o pausar">' + ico(t.corriendo ? 'pausa' : 'play') + '</button>' +
      '<button class="iconbtn" data-a="tmr-del" data-id="' + t.id + '" aria-label="Quitar">' + ico('cerrar') + '</button></div>';
  }

  /* ── Vista: lista de calculadoras ───────────────────────────── */
  function vistaCalc() {
    var grupos = {};
    window.CALCS.forEach(function (c) { (grupos[c.grupo] = grupos[c.grupo] || []).push(c); });
    var nombres = Object.keys(grupos);
    var iconos = { 'Soluciones': 'gota', 'Biología molecular': 'adn', 'Microbiología': 'placa', 'Equipos': 'centrifuga' };
    var sel = leer('tabCalc', nombres[0]);
    if (nombres.indexOf(sel) < 0) sel = nombres[0];

    var h = '<h1>Herramientas</h1><p class="lede">Las cuentas se actualizan conforme escribes.</p>';
    h += '<div class="pestanas" role="tablist">' + nombres.map(function (n) {
      return '<button class="pestana" role="tab" aria-selected="' + (n === sel) + '" data-a="tab-calc" data-t="' + esc(n) + '">' +
        ico(iconos[n] || 'lista') + esc(n) + '</button>';
    }).join('') + '</div>';
    h += '<div class="rejilla">' + grupos[sel].map(function (c) {
      return fila('#/calc/' + c.id, c.icono, 'azul', c.nombre, c.desc);
    }).join('') + '</div>';
    h += '<section style="margin-top:22px"><div class="rot">' + ico('camara') + 'Medir con la cámara</div><div class="rejilla">' +
      fila('#/medir/halos', 'regla', 'violeta', 'Medir halos de inhibición', 'Fotografía la placa y mide cada halo en mm') +
      fila('#/medir/gel', 'gel', 'violeta', 'Leer el gel', 'Marca la escalera y saca el tamaño de tu banda') +
      '</div></section>';
    h += '<section style="margin-top:22px"><div class="rot">' + ico('adn') + 'Antes de ir al laboratorio</div><div class="rejilla">' +
      fila('#/molecular/primers', 'adn', 'verde', 'Revisar primers', 'Tm, horquillas y dímeros del par') +
      fila('#/molecular/digestion', 'gel', 'verde', 'Digestión in silico', 'Mira el gel antes de correrlo') +
      '</div></section>';
    h += '<section style="margin-top:22px"><div class="rot">' + ico('cronometro') + 'Utilidades</div><div class="rejilla">' +
      fila('#/temporizadores', 'cronometro', 'ambar', 'Temporizadores', 'Varios en paralelo, con alarma') +
      fila('#/contador', 'placa', 'ambar', 'Contador de colonias', 'Toca la placa para sumar') +
      fila('#/bitacora', 'bitacora', 'ambar', 'Bitácora', 'Lo que mides se guarda y se exporta') +
      '</div></section>';
    return h;
  }

  /* ── Vista: una calculadora ─────────────────────────────────── */
  function vistaUnaCalc(id) {
    var c = window.CALCS.filter(function (x) { return x.id === id; })[0];
    if (!c) return vistaCalc();
    if (c.tipoUI === 'mastermix') return window.VISTAS.mastermix(c);
    if (c.tipoUI === 'igualador') return window.VISTAS.igualador(c);

    var h = cabecera(c.nombre, c.desc, true) + '<form id="formCalc" autocomplete="off">';
    c.campos.forEach(function (f) {
      h += '<div class="campo"><label for="c_' + f.k + '">' + esc(f.l) + '</label>';
      if (f.tipo === 'sel') {
        var ops = f.opciones;
        if (ops === 'medios') ops = (window.MEDIOS || []).map(function (m, i) { return [m.n, String(i)]; });
        if (ops === 'unidades') ops = U.VOL.map(function (u) { return [u[0], u[0]]; });
        h += '<select class="sel" id="c_' + f.k + '" name="' + f.k + '">' +
          ops.map(function (o) { return '<option value="' + esc(o[1]) + '"' + (String(o[1]) === String(f.def) ? ' selected' : '') + '>' + esc(o[0]) + '</option>'; }).join('') +
          '</select>';
      } else if (f.tipo === 'texto') {
        h += '<div class="ctrl"><input id="c_' + f.k + '" name="' + f.k + '" type="text" value="' + esc(f.def) + '" placeholder="' + esc(f.ph || '') + '" spellcheck="false"></div>';
      } else {
        h += '<div class="ctrl"><input id="c_' + f.k + '" name="' + f.k + '" type="number" inputmode="decimal" step="' + (f.paso || 'any') + '" value="' + f.def + '">';
        if (f.u) h += '<select class="sel" name="' + f.k + '__u" aria-label="Unidad">' +
          f.u.map(function (u) { return '<option' + (u[0] === f.du ? ' selected' : '') + '>' + esc(u[0]) + '</option>'; }).join('') + '</select>';
        h += '</div>';
      }
      h += '</div>';
    });
    h += '</form><div id="salidaCalc"></div>';
    return h;
  }

  function recalcular() {
    var id = ((window.APP.ruta || location.hash).split('/')[2] || '');
    var c = window.CALCS.filter(function (x) { return x.id === id; })[0];
    var form = $('#formCalc'), out = $('#salidaCalc');
    if (!c || !form || !out || !c.calcular) return;

    var g = {
      n: function (k) { var e = form.elements[k]; return e ? parseFloat(String(e.value).replace(',', '.')) : NaN; },
      s: function (k) { var e = form.elements[k]; return e ? e.value : ''; },
      u: function (k) { var e = form.elements[k + '__u']; return e ? e.value : ''; },
      v: function (k) {
        var val = g.n(k), uu = g.u(k), f = 1, campo = null;
        c.campos.forEach(function (x) { if (x.k === k) campo = x; });
        if (campo && campo.u) campo.u.forEach(function (x) { if (x[0] === uu) f = x[1]; });
        return val * f;
      }
    };

    /* Espejo: al elegir un medio, copia sus gramos por litro. */
    c.campos.forEach(function (f) {
      if (!f.espejo) return;
      var sel = form.elements[f.espejo];
      if (sel && sel.getAttribute('data-sync') !== sel.value) {
        sel.setAttribute('data-sync', sel.value);
        var m = (window.MEDIOS || [])[+sel.value];
        if (m) form.elements[f.k].value = m.gL;
      }
    });

    var r;
    try { r = c.calcular(g); } catch (e) { r = { err: 'Revisa los datos.' }; }
    var h = '';
    if (r.err) h = '<div class="salida mal"><div class="et">Falta algo</div><div class="n2">' + esc(r.err) + '</div></div>';
    else {
      h = '<div class="salida"><div class="et">' + esc(r.p.et) + '</div><div class="v">' + esc(r.p.v) +
        (r.p.u ? '<small>' + esc(r.p.u) + '</small>' : '') + '</div>' + (r.p.n2 ? '<div class="n2">' + esc(r.p.n2) + '</div>' : '') + '</div>';
      if (r.extra && r.extra.length) h += '<div class="secundario">' + r.extra.map(function (e) {
        return '<div class="s"><div class="et">' + esc(e.et) + '</div><div class="v">' + esc(e.v) + '</div></div>';
      }).join('') + '</div>';
      if (r.visual) h = '<div class="lamina ' + (r.visualTema || '') + '">' + r.visual + '</div>' + h;
      if (r.tabla) h += '<div class="tabla-env" style="margin-top:13px">' + tablaHTML(r.tabla) + '</div>';
      if (r.nota) h += '<div class="nota" style="margin-top:13px">' + esc(r.nota) + '</div>';
    }
    out.innerHTML = h;
    var gel = out.querySelector('.gel');
    if (gel) requestAnimationFrame(function () { gel.classList.add('corriendo'); });
  }
  window.recalcular = recalcular;

  function tablaHTML(t) {
    return '<table><thead><tr>' + t.columnas.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') +
      '</tr></thead><tbody>' + t.filas.map(function (f) {
        return '<tr>' + f.map(function (c, i) { return '<td' + (i && /^[\d.,\s×\^+-]+$/.test(String(c)) ? ' class="num"' : '') + '>' + esc(c) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table>';
  }
  window.tablaHTML = tablaHTML;

  var MAT_ICO = [
    [/vórtex|vortex/i, 'vortex'], [/hielo/i, 'hielo'], [/autoclave|cinta testigo/i, 'autoclave'],
    [/centr[ií]fuga/i, 'centrifuga'], [/termociclador/i, 'termociclador'], [/espectrofot|nanodrop/i, 'espectro'],
    [/microscopio|portaobjetos|inmersión/i, 'microscopio'], [/mechero|flama/i, 'mechero'],
    [/asa /i, 'asa'], [/congelador|criovial|−70|-70/i, 'frio'], [/baño|bloque seco|°C/i, 'calor'],
    [/incubadora/i, 'incubadora'], [/balanza|espátula|probeta/i, 'balanza'], [/campana/i, 'campana'],
    [/bolsa|recipiente rígido|punzocortantes/i, 'residuos'], [/guantes|bata|lentes|respirador|N95/i, 'guantes'],
    [/regla|calibrador|densitómetro|McFarland/i, 'regla'], [/pinzas/i, 'pinzas'],
    [/cepas control|ATCC/i, 'escudo'], [/disco/i, 'placa'], [/caja|petri|agar|medio|placa/i, 'placa'],
    [/hisopo|puntas|pipeta|micropipeta/i, 'pipeta'], [/gel|agarosa|cámara|fuente de poder/i, 'gel'],
    [/cebador|dNTP|Taq|polimerasa|ADN|marcador/i, 'adn'], [/tubo|tiras de 0.2/i, 'tubo'],
    [/cultivo|caldo|matraz|erlenmeyer/i, 'matraz'],
    [/solución|colorante|fucsina|safranina|violeta|lugol|alcohol|etanol|isopropanol|agua|sangre|glicerol|EDTA|lisozima/i, 'gota']
  ];
  function iconoMaterial(t) {
    for (var i = 0; i < MAT_ICO.length; i++) if (MAT_ICO[i][0].test(t)) return MAT_ICO[i][1];
    return 'check';
  }

  /* ── Vista: protocolos ──────────────────────────────────────── */
  function proto(id) { return window.PROTOCOLOS.filter(function (p) { return p.id === id; })[0]; }

  function vistaProtocolos() {
    var areas = Object.keys(window.AREAS);
    var sel = leer('tabProto', 'todas');
    if (sel !== 'todas' && areas.indexOf(sel) < 0) sel = 'todas';
    var iconos = { molecular: 'adn', micro: 'placa', resistencia: 'escudo', bioseguridad: 'campana' };

    var h = '<h1>Protocolos</h1><p class="lede">Paso a paso, con temporizador en cada espera y la fuente al final.</p>';
    h += '<div class="pestanas" role="tablist">' +
      '<button class="pestana" role="tab" aria-selected="' + (sel === 'todas') + '" data-a="tab-proto" data-t="todas">' +
      ico('lista') + 'Todos</button>' +
      areas.map(function (a) {
        return '<button class="pestana" role="tab" aria-selected="' + (a === sel) + '" data-a="tab-proto" data-t="' + a + '">' +
          ico(iconos[a]) + esc(window.AREAS[a].nombre) + '</button>';
      }).join('') + '</div>';

    if (sel !== 'todas' && window.ILU) {
      h += '<div class="lamina ' + window.AREAS[sel].color + '" style="display:flex;justify-content:center">' +
        '<div style="width:120px">' + window.ILU.area(sel) + '</div></div>';
    }
    (sel === 'todas' ? areas : [sel]).forEach(function (a) {
      var lista = window.PROTOCOLOS.filter(function (p) { return p.area === a; });
      if (!lista.length) return;
      h += '<section><div class="rot">' + ico(iconos[a]) + esc(window.AREAS[a].nombre) + '</div><div class="rejilla">' +
        lista.map(function (p) { return fila('#/protocolo/' + p.id, p.icono, window.AREAS[a].color, p.titulo, p.duracion + ' · ' + p.nivel); }).join('') +
        '</div></section>';
    });
    return h;
  }

  function pasosDe(p, variante) {
    return p.pasos.filter(function (s) { return !s.v || s.v === variante; });
  }

  function vistaProtocolo(id) {
    var p = proto(id);
    if (!p) return vistaProtocolos();
    var color = window.AREAS[p.area].color;
    var variante = leer('var.' + p.id, p.variantes ? p.variantes[0].id : null);
    var pasos = pasosDe(p, variante);

    var h = '<button class="volver" data-a="atras">' + ico('atras') + 'Protocolos</button>';
    h += '<div class="proto-cab ' + color + '"><h1>' + esc(p.titulo) + '</h1><div class="sub">' + esc(p.subtitulo) + '</div></div>';
    if (window.ILU && window.ILU.tiene(p.id)) {
      h += '<div class="lamina ' + color + '">' + window.ILU.escena(p.id) + '</div>';
    }
    h += '<div class="marcas" style="margin-bottom:13px"><span class="marca-t ' + color + '">' + esc(window.AREAS[p.area].nombre) + '</span>' +
      '<span class="marca-t">' + esc(p.duracion) + '</span><span class="marca-t">' + esc(p.nivel) + '</span>' +
      '<span class="marca-t">' + pasos.length + ' pasos</span></div>';
    h += '<p>' + esc(p.resumen) + '</p>';

    if (p.variantes) {
      h += '<div class="campo"><label>Variante</label><div class="filtros">' +
        p.variantes.map(function (v) {
          return '<button class="filtro' + (v.id === variante ? ' on' : '') + '" data-a="variante" data-id="' + v.id + '">' + esc(v.nombre) + '</button>';
        }).join('') + '</div>';
      var vv = p.variantes.filter(function (v) { return v.id === variante; })[0];
      if (vv && vv.nota) h += '<div class="nota">' + esc(vv.nota) + '</div>';
      h += '</div>';
    }

    h += '<button class="btn ancho" data-a="runner" style="margin:14px 0">' + ico('play') + 'Modo paso a paso</button>';

    if (p.seguridad && p.seguridad.length) {
      h += '<section><div class="rot">Antes de empezar</div>' +
        p.seguridad.map(function (s) { return '<div class="aviso" style="margin-bottom:7px">' + ico('alerta') + '<span>' + esc(s) + '</span></div>'; }).join('') +
        '</section>';
    }
    if (p.materiales) {
      h += '<section><div class="rot">' + ico('lista') + 'Material</div><div class="rejilla">' +
        p.materiales.map(function (m) {
          return '<div class="mat"><span class="ficha ' + color + '">' + ico(iconoMaterial(m)) + '</span><span>' + esc(m) + '</span></div>';
        }).join('') + '</div></section>';
    }

    h += '<section><div class="rot">' + ico('bitacora') + 'Procedimiento</div><div class="pasos">';
    pasos.forEach(function (s, i) {
      h += '<div class="paso"><div class="paso-ic"><span class="ficha ' + color + '">' + ico(s.icono || 'check') + '</span>' +
        '<span class="paso-n">' + (i + 1) + '</span></div><div><div class="t">' + esc(s.t) + '</div>' +
        '<div class="d">' + esc(s.d) + '</div>';
      var ex = '';
      if (s.seg) ex += '<button class="chip t" data-a="tmr-nuevo" data-seg="' + s.seg + '" data-nom="' + esc(p.titulo.slice(0, 22) + ' · ' + s.t) + '">' + ico('cronometro') + durTxt(s.seg) + '</button>';
      if (s.calc) ex += '<a class="chip" href="#/calc/' + s.calc + '">' + ico('calculadora') + 'Calcular</a>';
      if (ex) h += '<div class="extras">' + ex + '</div>';
      if (s.aviso) h += '<div class="alerta-p">' + ico('alerta') + '<span>' + esc(s.aviso) + '</span></div>';
      h += '</div></div>';
    });
    h += '</div></section>';

    if (p.tabla === 'medios') {
      h += '<section><div class="rot">Medios del laboratorio</div><div class="tabla-env">' + tablaHTML({
        columnas: ['Medio', 'g/L', 'pH', 'Autoclave'],
        filas: window.MEDIOS.map(function (m) { return [m.n, String(m.gL), m.ph, m.auto ? 'Sí' : 'No']; })
      }) + '</div><div class="nota" style="margin-top:9px">Los gramos por litro cambian entre marcas: la etiqueta del frasco manda.</div></section>';
    }
    if (p.tabla === 'rpbi') {
      var T = window.TABLA_RPBI;
      h += '<section><div class="rot">' + esc(T.titulo) + '</div><div class="tabla-env">' +
        tablaHTML({ columnas: T.columnas, filas: T.filas }) + '</div><div class="nota" style="margin-top:9px">' + esc(T.nota) + '</div></section>';
    }
    if (p.notas && p.notas.length) {
      h += '<section><div class="rot">Notas</div>' + p.notas.map(function (n) {
        return '<div class="nota" style="margin-bottom:7px">' + esc(n) + '</div>'; }).join('') + '</section>';
    }
    if (p.calculadora) {
      h += '<section><div class="rot">Herramienta relacionada</div>' +
        fila('#/calc/' + p.calculadora, 'calculadora', 'azul', 'Abrir la calculadora', 'Para los cálculos de este protocolo') + '</section>';
    }
    h += '<section><div class="rot">Referencia</div>' + enlaceFuente(p.fuente) +
      '<div class="nota" style="margin-top:9px">Este resumen es una guía de trabajo. Antes de usarlo, compáralo con la ficha técnica vigente del fabricante y con el manual del laboratorio.</div></section>';
    return h;
  }

  /* ── Modo paso a paso ───────────────────────────────────────── */
  function abrirRunner(id) {
    var p = proto(id);
    if (!p) return;
    var variante = leer('var.' + p.id, p.variantes ? p.variantes[0].id : null);
    var pasos = pasosDe(p, variante), i = 0;
    var cont = document.createElement('div');
    cont.className = 'runner';
    document.body.appendChild(cont);
    pedirWakeLock();

    function pinta() {
      var s = pasos[i];
      var tmr = app.temporizadores.filter(function (t) { return t.ctx === p.id + ':' + i; })[0];
      var h = '<div class="runner-top"><button class="iconbtn" data-a="runner-cerrar" aria-label="Cerrar">' + ico('cerrar') + '</button>' +
        '<span class="t">' + esc(p.titulo) + '</span>' +
        '<button class="iconbtn" data-a="runner-luz" aria-label="Pantalla encendida" aria-pressed="' + (app.wake ? 'true' : 'false') + '">' + ico('sol') + '</button></div>';
      h += '<div class="carriles">' + pasos.map(function (_, k) {
        return '<div class="carril ' + (k < i ? 'hecho' : k === i ? 'actual' : '') + '"></div>'; }).join('') + '</div>';
      h += '<div class="runner-cuerpo">' +
        '<div class="runner-cab"><span class="ficha gr ' + window.AREAS[p.area].color + '">' + ico(s.icono || 'check') + '</span>' +
        '<span class="runner-n">' + (i + 1) + '<small>de ' + pasos.length + '</small></span></div>' +
        '<div class="runner-t">' + esc(s.t) + '</div><div class="runner-d">' + esc(s.d) + '</div>';
      if (s.aviso) h += '<div class="aviso" style="margin-top:15px">' + ico('alerta') + '<span>' + esc(s.aviso) + '</span></div>';
      if (s.seg) {
        if (tmr) h += '<div class="reloj-env' + (tmr.sono && tmr.resto <= 0 ? ' fin' : '') + '">' +
          (window.ILU ? window.ILU.anillo(tmr.total ? tmr.resto / tmr.total : 0) : '') +
          '<div class="reloj-grande"><span data-reloj="' + tmr.id + '">' + hhmmss(tmr.resto) + '</span></div></div>' +
          '<button class="btn fantasma ancho" data-a="tmr-play" data-id="' + tmr.id + '">' + ico(tmr.corriendo ? 'pausa' : 'play') + (tmr.corriendo ? 'Pausar' : 'Continuar') + '</button>';
        else h += '<button class="btn ancho" data-a="runner-tmr" data-seg="' + s.seg + '" style="margin-top:17px">' + ico('cronometro') + 'Iniciar ' + durTxt(s.seg) + '</button>';
      }
      if (s.calc) h += '<a class="btn fantasma ancho" href="#/calc/' + s.calc + '" data-a="runner-cerrar-ir" style="margin-top:9px">' + ico('calculadora') + 'Abrir la calculadora</a>';
      h += '</div>';
      h += '<div class="runner-pie">' +
        '<button class="btn fantasma" data-a="runner-prev"' + (i === 0 ? ' disabled' : '') + '>' + ico('atras') + 'Anterior</button>' +
        '<button class="btn" data-a="runner-next">' + (i === pasos.length - 1 ? 'Terminar' + ico('check') : 'Siguiente' + ico('ch')) + '</button></div>';
      cont.innerHTML = h;
      pintarTemporizadores();
    }

    cont.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-a]');
      if (!b) return;
      var a = b.getAttribute('data-a');
      if (a === 'runner-cerrar' || a === 'runner-cerrar-ir') { cerrar(); return; }
      if (a === 'runner-prev') { if (i > 0) { i--; pinta(); } return; }
      if (a === 'runner-next') { if (i < pasos.length - 1) { i++; pinta(); } else cerrar(); return; }
      if (a === 'runner-tmr') {
        var t = nuevoTemporizador(+b.getAttribute('data-seg'), p.titulo.slice(0, 22) + ' · paso ' + (i + 1));
        t.ctx = p.id + ':' + i; guardarTemporizadores(); pinta(); return;
      }
      if (a === 'tmr-play') {
        var tt = app.temporizadores.filter(function (x) { return x.id === b.getAttribute('data-id'); })[0];
        if (tt) { alternar(tt); pinta(); } return;
      }
      if (a === 'runner-luz') { app.wake ? soltarWakeLock() : pedirWakeLock(); setTimeout(pinta, 60); return; }
    });

    function cerrar() {
      soltarWakeLock();
      window.removeEventListener('hashchange', cerrar);
      cont.remove();
    }
    window.addEventListener('hashchange', cerrar);
    pinta();
  }

  function pedirWakeLock() {
    if (!('wakeLock' in navigator)) return;
    navigator.wakeLock.request('screen').then(function (w) { app.wake = w; w.addEventListener('release', function () { app.wake = null; }); }).catch(function () {});
  }
  function soltarWakeLock() { if (app.wake) { try { app.wake.release(); } catch (e) {} app.wake = null; } }

  /* ── Vista: temporizadores y contador ───────────────────────── */
  function vistaTemporizadores() {
    var pre = [[30, '30 s'], [60, '1 min'], [120, '2 min'], [300, '5 min'], [600, '10 min'], [900, '15 min'], [1800, '30 min'], [3600, '1 h']];
    var h = cabecera('Temporizadores', 'Siguen corriendo aunque cambies de pantalla o cierres la app.', true);
    h += '<div class="rejilla dos" style="margin-bottom:15px">' + pre.map(function (p) {
      return '<button class="btn fantasma" data-a="tmr-nuevo" data-seg="' + p[0] + '" data-nom="' + p[1] + '">' + p[1] + '</button>';
    }).join('') + '</div>';
    h += '<form id="formTmr" class="campo"><label for="tmrMin">Otro tiempo</label><div class="ctrl">' +
      '<input id="tmrMin" type="number" inputmode="decimal" placeholder="minutos" step="0.5">' +
      '<button class="btn" type="submit" style="flex:0 0 auto">Iniciar</button></div></form>';
    h += '<div id="listaTmr" class="rejilla"></div>';
    return h;
  }
  function pintarListaTmr() {
    var c = $('#listaTmr');
    if (!c) return;
    c.innerHTML = app.temporizadores.length
      ? app.temporizadores.map(tarjetaTemporizador).join('')
      : '<div class="nota">No hay temporizadores. Toca un tiempo para empezar.</div>';
  }
  window.pintarListaTmr = pintarListaTmr;

  function vistaContador() {
    return cabecera('Contador de colonias', 'Toca la placa donde veas una colonia. Vibra cada diez.', true) +
      '<div class="lamina crema"><div class="contador-env" id="cont" role="button" tabindex="0" aria-label="Sumar una colonia">' +
      (window.ILU ? window.ILU.placaContador(app.colonias) : '') +
      '<span class="contador-num" id="contNum">' + app.contador + '</span></div></div>' +
      '<div class="rejilla dos">' +
      '<button class="btn fantasma" data-a="cont-menos">' + ico('menos') + 'Quitar</button>' +
      '<button class="btn fantasma" data-a="cont-cero">' + ico('reiniciar') + 'Reiniciar</button></div>' +
      '<div class="nota" style="margin-top:13px">Entre 25 y 250 colonias por caja es el intervalo confiable. Para pasarlo a UFC/mL, abre el recuento en placa.</div>' +
      '<div style="margin-top:9px">' + fila('#/calc/ufc', 'calculadora', 'azul', 'Recuento en placa', 'UFC por mililitro') + '</div>';
  }

  /* ── Rutas ──────────────────────────────────────────────────── */
  var RUTAS = [
    [/^#?\/?$/, function () { return { t: 'Inicio', s: 'LIAM · CBG-IPN', h: vistaInicio() }; }],
    [/^#\/calc$/, function () { return { t: 'Herramientas', h: vistaCalc() }; }],
    [/^#\/calc\/(.+)$/, function (m) { return { t: 'Herramientas', h: vistaUnaCalc(m[1]), calc: true }; }],
    [/^#\/protocolos$/, function () { return { t: 'Protocolos', h: vistaProtocolos() }; }],
    [/^#\/protocolo\/(.+)$/, function (m) { return { t: 'Protocolos', h: vistaProtocolo(m[1]) }; }],
    [/^#\/tesis$/, function () { return { t: 'Tesis', h: window.VISTAS.tesis() }; }],
    [/^#\/ciencia$/, function () { return { t: 'Divulgación', h: window.VISTAS.ciencia() }; }],
    [/^#\/ciencia\/(.+)$/, function (m) { return { t: 'Divulgación', h: window.VISTAS.cienciaMod(m[1]) }; }],
    [/^#\/temporizadores$/, function () { return { t: 'Temporizadores', h: vistaTemporizadores() }; }],
    [/^#\/contador$/, function () { return { t: 'Contador', h: vistaContador() }; }],
    [/^#\/acerca$/, function () { return { t: 'Acerca de', h: window.VISTAS.acerca() }; }],
    [/^#\/medir\/halos$/, function () { return { t: 'Medir halos', h: window.LABT.halos() }; }],
    [/^#\/medir\/gel$/, function () { return { t: 'Leer el gel', h: window.LABT.gel() }; }],
    [/^#\/molecular\/primers$/, function () { return { t: 'Revisar primers', h: window.LABT.primers() }; }],
    [/^#\/molecular\/digestion$/, function () { return { t: 'Digestión in silico', h: window.LABT.digestion() }; }],
    [/^#\/bitacora$/, function () { return { t: 'Bitácora', h: window.LABT.bitacora() }; }]
  ];

  /* al terminar la entrada se quitan las clases animadas: en iOS una capa
     transformada puede quedarse borrosa */
  function limpiarEntrada() {
    setTimeout(function () {
      var n = document.querySelectorAll('#vista .ent-obj, #vista .ent-mesa');
      for (var i = 0; i < n.length; i++) n[i].removeAttribute('class');
    }, 1500);
  }

  window.navegar = function (r) { return navegar(r); };

  function navegar(rutaPedida) {
    var hash = rutaPedida || location.hash || app.ruta || '#/';
    if (hash.indexOf('#') !== 0) hash = '#' + hash;
    app.ruta = hash;
    var r = null, m = null;
    for (var i = 0; i < RUTAS.length; i++) { m = hash.match(RUTAS[i][0]); if (m) { r = RUTAS[i][1](m); break; } }
    if (!r) r = { t: 'Inicio', h: vistaInicio() };

    $('#tituloBarra').textContent = r.t;
    $('#subBarra').textContent = r.s || 'LIAM · CBG-IPN';
    var main = $('#vista');
    main.innerHTML = r.h;
    main.scrollTop = 0;
    window.scrollTo(0, 0);

    var base = '#/' + (hash.split('/')[1] || '');
    $$('.nav a').forEach(function (a) {
      var act = a.getAttribute('href') === base ||
        (base === '#/protocolo' && a.getAttribute('href') === '#/protocolos') ||
        (base === '#/' && a.getAttribute('href') === '#/');
      if (act) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });

    if (r.calc) {
      var f = $('#formCalc');
      if (f) { f.addEventListener('input', recalcular); f.addEventListener('change', recalcular); recalcular(); }
      if (window.VISTAS.montar) window.VISTAS.montar();
    }
    if (hash === '#/temporizadores') {
      pintarListaTmr();
      $('#formTmr').addEventListener('submit', function (e) {
        e.preventDefault();
        var v = parseFloat($('#tmrMin').value);
        if (v > 0) { nuevoTemporizador(Math.round(v * 60), v + ' min'); $('#tmrMin').value = ''; pintarListaTmr(); }
      });
    }
    if (window.VISTAS.montarVista) window.VISTAS.montarVista(hash);
    if (window.LABT && window.LABT.montar) window.LABT.montar(hash);
    limpiarEntrada();
    pintarTemporizadores();
  }

  /* ── Eventos globales ───────────────────────────────────────── */
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-a]');
    if (!b || b.closest('.runner')) return;
    var a = b.getAttribute('data-a');

    if (a === 'atras') { ev.preventDefault(); history.length > 1 ? history.back() : (location.hash = '#/'); return; }
    if (a === 'tmr-nuevo') {
      nuevoTemporizador(+b.getAttribute('data-seg'), b.getAttribute('data-nom') || 'Temporizador');
      pintarListaTmr();
      b.classList.add('on'); setTimeout(function () { b.classList.remove('on'); }, 1200);
      return;
    }
    if (a === 'tmr-play') {
      var t = app.temporizadores.filter(function (x) { return x.id === b.getAttribute('data-id'); })[0];
      if (t) alternar(t);
      return;
    }
    if (a === 'tmr-del') { quitar(b.getAttribute('data-id')); return; }
    if (a === 'variante') {
      var id = (app.ruta || location.hash).split('/')[2];
      guardar('var.' + id, b.getAttribute('data-id'));
      navegar();
      return;
    }
    if (a === 'runner') { abrirRunner((app.ruta || location.hash).split('/')[2]); return; }
    if (a === 'cont-menos') { app.contador = Math.max(0, app.contador - 1); app.colonias.pop(); pintarPlaca(); return; }
    if (a === 'cont-cero') { app.contador = 0; app.colonias = []; pintarPlaca(); return; }
    if (a === 'tab-calc') { guardar('tabCalc', b.getAttribute('data-t')); navegar(); return; }
    if (a === 'tab-proto') { guardar('tabProto', b.getAttribute('data-t')); navegar(); return; }
    if (a === 'guantes') {
      var on = document.documentElement.getAttribute('data-guantes') === '1';
      document.documentElement.setAttribute('data-guantes', on ? '0' : '1');
      b.setAttribute('aria-pressed', on ? 'false' : 'true');
      guardar('guantes', !on);
      return;
    }
    if (window.LABT && window.LABT.click && window.LABT.click(a, b, ev)) return;
    if (window.VISTAS.click && window.VISTAS.click(a, b, ev)) return;
  });

  function pintarPlaca() {
    var env = $('#cont');
    if (!env) return;
    var num = $('#contNum');
    env.innerHTML = (window.ILU ? window.ILU.placaContador(app.colonias) : '') +
      '<span class="contador-num" id="contNum">' + app.contador + '</span>';
    if (num) num.textContent = app.contador;
  }
  document.addEventListener('pointerdown', function (ev) {
    var env = ev.target.closest && ev.target.closest('#cont');
    if (!env) return;
    var sv = env.querySelector('svg'), caja = sv.getBoundingClientRect();
    var x = (ev.clientX - caja.left) / caja.width * 220, y = (ev.clientY - caja.top) / caja.height * 220;
    var d = Math.sqrt((x - 110) * (x - 110) + (y - 110) * (y - 110));
    if (d > 86) { x = 110 + (x - 110) * 86 / d; y = 110 + (y - 110) * 86 / d; }
    app.contador++;
    app.colonias.push([Math.round(x), Math.round(y)]);
    pintarPlaca();
    if (navigator.vibrate) navigator.vibrate(app.contador % 10 === 0 ? [30, 40, 30] : 12);
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.target.id === 'cont' && (ev.key === 'Enter' || ev.key === ' ')) {
      ev.preventDefault();
      var a2 = Math.random() * 6.283, r2 = Math.sqrt(Math.random()) * 82;
      app.contador++; app.colonias.push([Math.round(110 + Math.cos(a2) * r2), Math.round(110 + Math.sin(a2) * r2)]);
      pintarPlaca();
    }
  });

  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href^="#"]');
    if (!a || a.target === '_blank') return;
    var destino = a.getAttribute('href');
    setTimeout(function () {
      if (app.ruta !== destino) navegar(destino);
    }, 0);
  }, true);

  window.addEventListener('hashchange', function () { navegar(); });
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) { cargarTemporizadores(); arrancarTick(); pintarTemporizadores(); pintarListaTmr(); }
  });

  /* ── Arranque ───────────────────────────────────────────────── */
  function sinMovimiento() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function quitarIntro() {
    var n = document.getElementById('intro');
    if (!n) return;
    var yaVista = false;
    try { yaVista = sessionStorage.getItem('liam.intro') === '1'; sessionStorage.setItem('liam.intro', '1'); } catch (e) {}
    if (yaVista || sinMovimiento()) { n.parentNode.removeChild(n); return; }
    setTimeout(function () { if (n.parentNode) n.parentNode.removeChild(n); }, 3750);
  }

  function iniciar() {
    quitarIntro();
    if (leer('guantes', false)) {
      document.documentElement.setAttribute('data-guantes', '1');
      var g = $('[data-a="guantes"]'); if (g) g.setAttribute('aria-pressed', 'true');
    }
    cargarTemporizadores();
    arrancarTick();
    navegar();
    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
