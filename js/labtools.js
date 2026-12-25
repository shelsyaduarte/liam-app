/* Las cuatro herramientas nuevas: medir halos y bandas sobre una foto,
   revisar primers y digerir una secuencia. Nada sale del teléfono. */
(function () {
  'use strict';
  var L = {};
  function esc(s) { return window.esc(s); }
  function ico(n, c) { return window.ico(n, c); }
  function H() { return window.HERR; }

  function tomarFoto(id, texto) {
    return '<label class="btn ancho" for="' + id + '" style="margin-bottom:12px">' + ico('camara') + esc(texto) + '</label>' +
      '<input id="' + id + '" type="file" accept="image/*" capture="environment" class="oculto-real">';
  }
  function lienzo(id) {
    return '<div class="lienzo-env"><canvas id="' + id + '"></canvas>' +
      '<div class="lienzo-vacio">Aún no hay foto</div></div>';
  }

  /* ── 1. Medir halos de inhibición sobre la foto de la placa ───── */
  /* La referencia de escala decide la precisión: la caja abarca casi toda la
     foto, el disco apenas unos píxeles, así que un error de un píxel al marcar
     el disco se multiplica por quince en el halo. Por eso la caja va primero. */
  var REFS = [
    { id: 'caja90', n: 'Caja de Petri de 90 mm', mm: 90 },
    { id: 'caja100', n: 'Caja de Petri de 100 mm', mm: 100 },
    { id: 'disco', n: 'Disco de difusión de 6 mm', mm: 6 }
  ];
  var hal = { m: null, escala: 0, medidas: [], ab: 'cip', ref: 'caja90' };
  function refAct() { return REFS.filter(function (r) { return r.id === hal.ref; })[0] || REFS[0]; }

  L.halos = function () {
    var h = window.cabeceraUI('Medir halos con la cámara',
      'Fotografía la placa de frente y mide cada halo sobre la imagen.', true);
    h += tomarFoto('halFoto', 'Tomar o elegir la foto de la placa');
    h += '<div class="campo"><label for="halRef">Qué vas a usar como regla</label>' +
      '<select id="halRef" data-a="hal-ref">' + REFS.map(function (r) {
        return '<option value="' + r.id + '"' + (r.id === hal.ref ? ' selected' : '') + '>' + esc(r.n) + '</option>';
      }).join('') + '</select></div>';
    h += lienzo('halLienzo');
    h += '<div id="halGuia" class="panel-aa">Primero toma la foto. Luego vas a marcar el disco para darle escala a la imagen.</div>';
    h += '<div class="rejilla dos" style="margin-top:10px">' +
      '<button class="btn fantasma" data-a="hal-undo">' + ico('atras') + 'Deshacer</button>' +
      '<button class="btn fantasma" data-a="hal-reset">' + ico('reiniciar') + 'Empezar de nuevo</button></div>';
    h += '<div id="halRes"></div>';
    h += '<section style="margin-top:20px"><div class="rot">' + ico('regla') + 'Cómo medir bien</div><div class="rejilla">' +
      [['La foto, de frente y pegada', 'Si la tomas de lado el halo sale ovalado y la medida se va. Pon la cámara perpendicular a la placa.'],
       ['Fondo oscuro y sin reflejo', 'La luz del techo sobre la tapa borra el borde. Quita la tapa o inclina la lámpara, no la placa.'],
       ['Usa la caja como regla, no el disco', 'La caja abarca casi toda la foto y el disco apenas unos píxeles. Un error de un pixel marcando el disco de 6 mm se convierte en más de un milímetro en el halo; con la caja de 90 mm, ese mismo error es despreciable. Solo recurre al disco si la caja sale cortada.'],
       ['Esto no sustituye al calibrador', 'Sirve para registrar y comparar rápido. Para informar un resultado, mide con regla o calibrador sobre la placa.']]
        .map(function (x) {
          return '<div class="card pad"><div style="font-weight:700;font-size:.97rem">' + esc(x[0]) + '</div>' +
            '<div style="font-size:.89rem;color:var(--suave);line-height:1.45;margin-top:3px">' + esc(x[1]) + '</div></div>';
        }).join('') + '</div></section>';
    return h;
  };

  function halPinta() {
    var g = window.$('#halGuia'), r = window.$('#halRes');
    if (!g || !r) return;
    var n = hal.m ? hal.m.puntos.length : 0;
    if (!hal.m || !hal.m.img) {
      g.innerHTML = 'Aún no hay foto. Toca el botón de arriba.';
    } else if (!hal.escala) {
      var r = refAct();
      g.innerHTML = n % 2 === 0
        ? '<strong>Paso 1.</strong> Marca la regla: toca un borde de la <strong>' + esc(r.n.toLowerCase()) +
          '</strong> y luego el borde opuesto, pasando por el centro. Mantén el dedo apretado para que salga la lupa.'
        : '<strong>Paso 1.</strong> Ahora el borde opuesto, justo enfrente.';
    } else {
      var mmPx = 1 / hal.escala;
      g.innerHTML = (n % 2 === 0
        ? '<strong>Paso 2.</strong> Toca los dos bordes de un halo, pasando por el centro del disco.'
        : '<strong>Paso 2.</strong> Ahora el borde opuesto del halo.') +
        '<br><span style="font-size:.84rem;color:var(--tenue)">Escala: ' + hal.escala.toFixed(1) +
        ' px por mm · cada pixel vale ' + mmPx.toFixed(2) + ' mm' +
        (mmPx > 0.25 ? ' · acerca más la cámara para ganar precisión' : '') + '</span>';
    }
    var cortes = H().CORTES;
    var ab = cortes.filter(function (x) { return x.id === hal.ab; })[0];
    var html = '';
    if (hal.escala) {
      html += '<div class="campo" style="margin-top:12px"><label for="halAb">Antibiótico y microorganismo</label>' +
        '<select id="halAb" data-a="hal-ab">' + cortes.map(function (c) {
          return '<option value="' + c.id + '"' + (c.id === hal.ab ? ' selected' : '') + '>' + esc(c.n) + ' · ' + esc(c.org) + '</option>';
        }).join('') + '</select></div>';
    }
    if (hal.medidas.length) {
      html += '<div class="rejilla" style="margin-top:10px">' + hal.medidas.map(function (md, i) {
        var cat = H().interpretar(md.mm, ab);
        var t = { s: ['S', 'Sensible'], i: ['I', 'Intermedio'], r: ['R', 'Resistente'] }[cat];
        return '<div class="veredicto ' + (cat || 'n') + '"><span class="let">' + (t ? t[0] : '–') + '</span><span>' +
          'Halo ' + (i + 1) + ': <strong>' + md.mm.toFixed(1) + ' mm</strong><br>' +
          '<span class="d">' + (t ? t[1] : 'Sin puntos de corte para esta combinación') + '</span></span></div>';
      }).join('') + '</div>';
      html += '<div class="nota" style="margin-top:11px">Con esta foto, un pixel vale ' + (1 / hal.escala).toFixed(2) +
        ' mm, así que la medida trae esa incertidumbre de base. Si un halo cae justo en la frontera entre dos categorías, ' +
        'mídelo con regla o calibrador antes de informarlo.</div>';
      html += '<button class="btn ancho" data-a="hal-guardar" style="margin-top:12px">' + ico('check') +
        'Guardar en la bitácora</button>';
      if (ab && ab.s !== null) {
        html += '<div class="nota" style="margin-top:11px"><strong>' + esc(ab.n) + '</strong> frente a <em>' + esc(ab.org) + '</em>: ' +
          'S ≥ ' + ab.s + ' mm' + (ab.s - ab.r > 1 ? ', I de ' + (ab.r + 1) + ' a ' + (ab.s - 1) + ' mm' : '') + ', R ≤ ' + ab.r + ' mm. ' +
          (ab.extra ? esc(ab.extra) + ' ' : '') +
          'Puntos de corte del CLSI M100, que se revisan cada año: confirma con la edición vigente antes de informar.</div>';
      }
    }
    r.innerHTML = html;
  }

  function halCambio(pts) {
    if (pts.length % 2) { halPinta(); return; }
    var a = pts[pts.length - 2], b = pts[pts.length - 1], d = hal.m.dist(a, b);
    if (d < 6) { hal.m.deshacer(); hal.m.deshacer(); halPinta(); return; }
    if (!hal.escala) {
      var r = refAct();
      hal.escala = d / r.mm;
      hal.m.anotar(a, b, r.mm + ' mm', '#2F7A62');
    } else {
      var mm = d / hal.escala;
      hal.medidas.push({ mm: mm });
      hal.m.anotar(a, b, mm.toFixed(1) + ' mm', '#6E2740');
    }
    halPinta();
  }

  /* ── 2. Leer tamaños de banda en la foto de un gel ─────────────── */
  var gel = { m: null, escalera: '1 kb', tam: [], puestos: [], incog: [], fase: 'escalera' };

  L.gel = function () {
    gel.tam = H().ESCALERAS[gel.escalera].slice();
    var h = window.cabeceraUI('Leer el gel con la cámara',
      'Marca las bandas de la escalera y la app calcula el tamaño de la tuya.', true);
    h += tomarFoto('gelFoto', 'Tomar o elegir la foto del gel');
    h += '<div class="campo"><label for="gelEsc">Escalera de peso molecular</label>' +
      '<select id="gelEsc" data-a="gel-esc">' + Object.keys(H().ESCALERAS).map(function (k) {
        return '<option value="' + k + '"' + (k === gel.escalera ? ' selected' : '') + '>' + esc(k) + '</option>';
      }).join('') + '</select></div>';
    h += '<div class="campo"><label for="gelTam">Bandas de la escalera, en pb, de la más grande a la más chica</label>' +
      '<input id="gelTam" type="text" inputmode="numeric" data-a="gel-tam" value="' + gel.tam.join(', ') + '"></div>';
    h += lienzo('gelLienzo');
    h += '<div id="gelGuia" class="panel-aa">Toma la foto del gel y luego marca las bandas de la escalera, de arriba hacia abajo.</div>';
    h += '<div class="rejilla dos" style="margin-top:10px">' +
      '<button class="btn fantasma" data-a="gel-undo">' + ico('atras') + 'Deshacer</button>' +
      '<button class="btn" data-a="gel-fase">' + ico('check') + 'Ya marqué la escalera</button></div>';
    h += '<div id="gelRes"></div>';
    h += '<section style="margin-top:20px"><div class="rot">' + ico('gel') + 'Qué está haciendo por dentro</div>' +
      '<div class="nota">El tamaño no es proporcional a la distancia: lo que avanza de forma pareja es el <strong>logaritmo</strong> del número de pares de bases. ' +
      'La app ajusta una recta de log₁₀(pb) contra la distancia recorrida usando tus bandas de escalera, y con esa recta interpola la tuya. ' +
      'Por eso te muestra la R²: si baja de 0.98, alguna banda quedó mal marcada o el gel corrió torcido. ' +
      'Y si tu banda queda fuera del rango de la escalera, el dato es una extrapolación y no vale lo mismo.</div></section>';
    return h;
  };

  function gelPinta() {
    var g = window.$('#gelGuia'), r = window.$('#gelRes');
    if (!g || !r) return;
    if (!gel.m || !gel.m.img) { g.innerHTML = 'Aún no hay foto. Toca el botón de arriba.'; r.innerHTML = ''; return; }
    if (gel.fase === 'escalera') {
      var sig = gel.tam[gel.puestos.length];
      g.innerHTML = sig
        ? '<strong>Escalera.</strong> Toca la banda de <strong>' + sig + ' pb</strong>. ' +
          'Llevas ' + gel.puestos.length + ' de ' + gel.tam.length + '. Con tres basta si no se ven todas.'
        : '<strong>Escalera completa.</strong> Toca «Ya marqué la escalera» para pasar a tus muestras.';
    } else {
      g.innerHTML = '<strong>Tus muestras.</strong> Toca cada banda que quieras medir.';
    }
    var html = '';
    var ajuste = gel.puestos.length >= 2 ? H().ajusteGel(gel.puestos) : null;
    if (ajuste) {
      var mal = ajuste.r2 < 0.98;
      html += '<div class="nota" style="margin-top:12px">Recta ajustada con ' + gel.puestos.length + ' bandas · R² = <strong>' +
        ajuste.r2.toFixed(4) + '</strong>' + (mal ? ' · revisa las marcas, el ajuste quedó flojo' : '') + '</div>';
    }
    if (gel.incog.length && ajuste) {
      html += '<button class="btn ancho" data-a="gel-guardar" style="margin-top:12px">' + window.ico('check') +
        'Guardar en la bitácora</button>';
      html += '<div class="rejilla" style="margin-top:10px">' + gel.incog.map(function (b, i) {
        var pb = ajuste.predecir(b.d);
        var fuera = b.d < ajuste.rango[0] || b.d > ajuste.rango[1];
        return '<div class="card pad"><div style="font-weight:700">Banda ' + (i + 1) + '</div>' +
          '<div style="font-family:var(--serif);font-size:1.6rem;color:var(--pri);line-height:1.1;margin:2px 0">' +
          (pb >= 1000 ? (pb / 1000).toFixed(2) + ' kb' : Math.round(pb) + ' pb') + '</div>' +
          '<div style="font-size:.86rem;color:var(--suave)">' + Math.round(pb) + ' pares de bases' +
          (fuera ? ' · <strong style="color:var(--ambar)">fuera del rango de la escalera, es extrapolación</strong>' : '') + '</div></div>';
      }).join('') + '</div>';
    }
    r.innerHTML = html;
  }

  function gelCambio(pts) {
    if (!pts.length) return;
    var p = pts[pts.length - 1];
    if (gel.fase === 'escalera') {
      var pb = gel.tam[gel.puestos.length];
      if (!pb) { gel.m.deshacer(); gelPinta(); return; }
      gel.puestos.push({ d: p.y, pb: pb });
      gel.m.notar(p, pb + ' pb', '#2E6494');
    } else {
      gel.incog.push({ d: p.y });
      gel.m.notar(p, 'muestra ' + gel.incog.length, '#6E2740');
    }
    gelPinta();
  }

  /* ── 3. Revisar un par de primers ──────────────────────────────── */
  var pri = { f: '', r: '', oligo: 0.25, na: 50 };

  L.primers = function () {
    var h = window.cabeceraUI('Revisar primers',
      'Tm, horquillas y dímeros antes de mandarlos a sintetizar.', true);
    h += '<div class="campo"><label for="priF">Primer directo (5\u2032 → 3\u2032)</label>' +
      '<input id="priF" type="text" class="mono" autocapitalize="characters" autocomplete="off" spellcheck="false" data-a="pri" value="' + esc(pri.f) + '" placeholder="ATGGTTAGCAAAGGCGAAGA"></div>';
    h += '<div class="campo"><label for="priR">Primer reverso (5\u2032 → 3\u2032)</label>' +
      '<input id="priR" type="text" class="mono" autocapitalize="characters" autocomplete="off" spellcheck="false" data-a="pri" value="' + esc(pri.r) + '" placeholder="TTAGCCGGTAAACAGTTCTT"></div>';
    h += '<div class="rejilla dos">' +
      '<div class="campo"><label for="priOligo">Oligo (µM)</label><input id="priOligo" type="number" step="0.05" min="0.01" data-a="pri" value="' + pri.oligo + '"></div>' +
      '<div class="campo"><label for="priNa">Sal Na⁺ (mM)</label><input id="priNa" type="number" step="5" min="1" data-a="pri" value="' + pri.na + '"></div></div>';
    h += '<div id="priRes"></div>';
    return h;
  };

  function tarjetaPrimer(r, titulo) {
    if (!r) return '';
    var h = '<div class="card pad"><div class="rot" style="margin:0 0 8px">' + esc(titulo) + '</div>' +
      '<div class="cifras">' +
      cifra(r.largo + ' nt', 'largo') + cifra(r.gc.toFixed(0) + ' %', 'GC') +
      cifra(r.tm.toFixed(1) + ' °C', 'Tm') + cifra(r.gcCola + '/5', 'ancla 3\u2032') + '</div>';
    /* Un ΔG cercano a cero o positivo significa que esa estructura no se forma:
       enseñarla solo confunde. Se listan las que de verdad compiten. */
    var algo = false;
    if (r.horquilla && r.horquilla.dg < -2) {
      algo = true;
      h += '<div class="renglon-h">Horquilla: tallo de ' + r.horquilla.tallo + ' pb, asa de ' + r.horquilla.asa +
        ' nt · ΔG ' + r.horquilla.dg.toFixed(1) + ' kcal/mol</div>';
    }
    if (r.autodimero && (r.autodimero.dg < -5 || (r.autodimero.tres && r.autodimero.largo >= 4))) {
      algo = true;
      h += '<div class="renglon-h">Consigo mismo: ' + r.autodimero.largo + ' pb apareadas · ΔG ' +
        r.autodimero.dg.toFixed(1) + ' kcal/mol' + (r.autodimero.tres ? ' · <strong>toca el 3\u2032</strong>' : '') + '</div>';
    }
    if (r.avisos.length)
      h += '<ul class="avisos">' + r.avisos.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>';
    else h += '<div class="renglon-ok">' + ico('check') +
      (algo ? 'Nada que impida usarlo.' : 'Sin horquillas ni dímeros de cuidado.') + '</div>';
    return h + '</div>';
  }
  function cifra(v, et) {
    return '<div class="cifra"><span class="v">' + esc(v) + '</span><span class="e">' + esc(et) + '</span></div>';
  }

  function priPinta() {
    var caja = window.$('#priRes');
    if (!caja) return;
    var F = H().analizaPrimer(pri.f, pri), R = H().analizaPrimer(pri.r, pri);
    if (!F && !R) {
      caja.innerHTML = '<div class="nota" style="margin-top:12px">Escribe al menos un primer de 8 nt o más. ' +
        'Se revisan el largo, el %GC, la Tm, el ancla del extremo 3\u2032, las corridas de una misma base, ' +
        'las horquillas y los dímeros.</div>';
      return;
    }
    var h = '<div class="rejilla" style="margin-top:14px">';
    h += tarjetaPrimer(F, 'Primer directo');
    h += tarjetaPrimer(R, 'Primer reverso');
    h += '</div>';
    if (F && R) {
      var dt = Math.abs(F.tm - R.tm);
      var cruz = H().dimero(F.seq, R.seq), al = H().alinear(F.seq, R.seq, cruz);
      h += '<section style="margin-top:18px"><div class="rot">' + ico('adn') + 'El par en conjunto</div>';
      h += '<div class="veredicto ' + (dt <= 2 ? 's' : dt <= 5 ? 'i' : 'r') + '"><span class="let">ΔTm</span><span>' +
        dt.toFixed(1) + ' °C de diferencia<br><span class="d">' +
        (dt <= 2 ? 'Bien emparejados: una sola temperatura de alineamiento les sirve a los dos.'
          : dt <= 5 ? 'Se puede trabajar, pero conviene un gradiente para encontrar el punto.'
            : 'Demasiada diferencia: uno va a pegar mientras el otro no. Rediseña el más frío o alarga el corto.') +
        '</span></span></div>';
      if (cruz) {
        h += '<div class="card pad" style="margin-top:10px"><div style="font-weight:700">Dímero entre los dos primers</div>' +
          '<div style="font-size:.9rem;color:var(--suave);margin:3px 0 9px">' + cruz.largo + ' pares apareados · ΔG ' +
          cruz.dg.toFixed(1) + ' kcal/mol' + (cruz.tres ? ' · toca un extremo 3\u2032' : '') + '</div>' +
          '<pre class="alineacion">' + esc(al.arriba) + '\n' + esc(al.medio) + '\n' + esc(al.abajo) + '</pre>' +
          '<div style="font-size:.86rem;color:var(--suave);margin-top:8px">' +
          (cruz.dg < -9 || (cruz.tres && cruz.largo >= 4)
            ? 'Así se van a amplificar entre ellos antes que tu molde. Cambia uno de los dos.'
            : 'El apareamiento es débil: no debería competir con el molde.') + '</div></div>';
      }
      h += '</section>';
    }
    h += '<div class="nota" style="margin-top:16px">La Tm sale del método de vecino más cercano con los parámetros de SantaLucia (1998) ' +
      'y corrección por sal. Los ΔG son los de la hélice apareada a 37 °C, sin la penalización del asa, así que una horquilla real ' +
      'es algo menos estable de lo que dice el número. Las reglas de dedo que se usan: dímeros por debajo de −9 kcal/mol estorban, ' +
      'y cualquier apareamiento que toque el extremo 3\u2032 estorba aunque sea corto, porque ese extremo es el que la polimerasa extiende.</div>';
    caja.innerHTML = h;
  }

  /* ── 4. Digestión in silico con el gel que saldría ─────────────── */
  var dig = { seq: '', circular: false, enz: ['EcoRI', 'HindIII'], pct: 1 };

  L.digestion = function () {
    var h = window.cabeceraUI('Digestión in silico',
      'Pega la secuencia, elige las enzimas y mira el gel antes de correrlo.', true);
    h += '<div class="campo"><label for="digSeq">Secuencia de ADN</label>' +
      '<textarea id="digSeq" rows="4" class="mono" autocapitalize="characters" autocomplete="off" spellcheck="false" data-a="dig" placeholder="Pega aquí tu secuencia o la de tu plásmido">' + esc(dig.seq) + '</textarea></div>';
    h += '<label class="interruptor"><input type="checkbox" id="digCirc" data-a="dig"' + (dig.circular ? ' checked' : '') + '>' +
      '<span>Es circular (plásmido)</span></label>';
    h += '<div class="rot" style="margin-top:16px">' + ico('lista') + 'Enzimas</div>';
    h += '<div class="fichas">' + H().ENZIMAS.map(function (e) {
      return '<button class="ficha-enz' + (dig.enz.indexOf(e.n) >= 0 ? ' on' : '') + '" data-a="dig-enz" data-n="' + e.n + '">' +
        esc(e.n) + '<small>' + esc(e.s) + '</small></button>';
    }).join('') + '</div>';
    h += '<div class="campo" style="margin-top:14px"><label for="digPct">Agarosa del gel simulado: <strong id="digPctV">' + dig.pct + ' %</strong></label>' +
      '<input id="digPct" type="range" min="0.5" max="3" step="0.1" value="' + dig.pct + '" data-a="dig-pct"></div>';
    h += '<div id="digRes"></div>';
    return h;
  };

  function digPinta() {
    var caja = window.$('#digRes');
    if (!caja) return;
    var pv = window.$('#digPctV'); if (pv) pv.textContent = dig.pct + ' %';
    var limpia = H().limpiar(dig.seq);
    if (limpia.length < 20) {
      caja.innerHTML = '<div class="nota" style="margin-top:14px">Pega una secuencia de al menos 20 bases. ' +
        'Se admiten espacios, saltos de línea y números: se ignoran. También se admite formato FASTA.</div>';
      return;
    }
    var d = H().digerir(limpia, dig.enz, dig.circular);
    var h = '<div class="cifras" style="margin-top:16px">' +
      cifra(d.largo.toLocaleString('es-MX') + ' pb', 'secuencia') +
      cifra(String(d.sitios.length), 'cortes') +
      cifra(String(d.fragmentos.length), 'fragmentos') + '</div>';
    var pbs = d.fragmentos.map(function (f) { return f.pb; });
    if (window.ILU && window.ILU.gel) {
      h += '<div class="rot" style="margin-top:18px">' + ico('gel') + 'El gel que esperarías</div>' +
        '<div class="lamina ajustada">' + window.ILU.gel(pbs, dig.pct) + '</div>';
    }
    h += '<div class="rot" style="margin-top:16px">' + ico('lista') + 'Fragmentos</div><div class="tabla-env"><table class="tabla"><thead><tr>' +
      '<th>Tamaño</th><th>Entre</th></tr></thead><tbody>' +
      d.fragmentos.map(function (f) {
        return '<tr><td class="mono">' + f.pb.toLocaleString('es-MX') + ' pb</td><td>' + esc(f.de) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    if (d.sitios.length) {
      h += '<div class="rot" style="margin-top:16px">' + ico('regla') + 'Dónde corta cada una</div><div class="rejilla">' +
        dig.enz.map(function (n) {
          var ss = d.sitios.filter(function (s) { return s.enz === n; });
          return '<div class="mat"><span class="ficha ' + (ss.length ? 'verde' : 'rojo') + '">' + ico(ss.length ? 'check' : 'cerrar') + '</span>' +
            '<span><strong>' + esc(n) + '</strong> · ' + (ss.length
              ? ss.length + (ss.length === 1 ? ' corte en la posición ' : ' cortes en ') + ss.map(function (s) { return s.pos; }).join(', ')
              : 'no corta esta secuencia') + '</span></div>';
        }).join('') + '</div>';
    } else {
      h += '<div class="nota" style="margin-top:14px">Ninguna de las enzimas elegidas corta esta secuencia. ' +
        (dig.circular ? '' : 'Si es un plásmido, marca la casilla de circular.') + '</div>';
    }
    var chicos = d.fragmentos.filter(function (f) { return f.pb < 50; }).length;
    if (chicos) h += '<div class="nota" style="margin-top:12px">' + chicos +
      (chicos === 1 ? ' fragmento mide' : ' fragmentos miden') + ' menos de 50 pb. En un gel de agarosa corriente ' +
      'se van con el frente del colorante y no los vas a ver, aunque la digestión sí los produzca.</div>';
    h += '<div class="nota" style="margin-top:16px">Los sitios se buscan en la hebra que pegaste; como casi todas estas enzimas ' +
      'reconocen palíndromos, eso basta. El gel es una simulación de la migración, no una predicción de qué tan intensa va a salir cada banda: ' +
      'un fragmento chico lleva menos colorante y se ve más tenue de lo que aquí aparenta.</div>';
    caja.innerHTML = h;
  }


  /* ── 5. Bitácora: lo que mides se queda y se puede exportar ───── */
  function leerBit() { return window.leer ? (window.leer('bitacora', []) || []) : []; }
  function guardarBit(v) { window.guardar && window.guardar('bitacora', v); }

  function anotarBitacora(tipo, titulo, datos) {
    var v = leerBit();
    v.unshift({ t: Date.now(), tipo: tipo, titulo: titulo, datos: datos });
    if (v.length > 400) v = v.slice(0, 400);
    guardarBit(v);
    return v.length;
  }

  function fechaCorta(ms) {
    var d = new Date(ms);
    return d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short' }) + ' · ' +
      d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
  }

  L.bitacora = function () {
    var v = leerBit();
    var h = window.cabeceraUI('Bitácora',
      'Lo que mides se guarda aquí, en este teléfono. Nada se sube a ningún servidor.', true);
    if (!v.length) {
      h += '<div class="card pad" style="margin-top:4px"><h3>Todavía no hay nada anotado</h3>' +
        '<p style="margin:5px 0 0;color:var(--suave);font-size:.93rem">Cuando midas un halo o leas un gel, ' +
        'vas a ver un botón para guardarlo. Después puedes exportar todo como CSV y abrirlo en Excel.</p></div>';
      h += '<div class="rejilla dos" style="margin-top:12px">' +
        window.filaUI('#/medir/halos', 'regla', 'violeta', 'Medir halos', 'Empieza por aquí') +
        window.filaUI('#/medir/gel', 'gel', 'violeta', 'Leer un gel', 'O por aquí') + '</div>';
      return h;
    }
    h += '<div class="rejilla dos" style="margin-bottom:14px">' +
      '<button class="btn fantasma" data-a="bit-csv">' + ico('descarga') + 'Exportar CSV</button>' +
      '<button class="btn fantasma" data-a="bit-borrar">' + ico('basura') + 'Vaciar</button></div>';
    var porDia = {};
    v.forEach(function (e) {
      var d = new Date(e.t).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
      (porDia[d] = porDia[d] || []).push(e);
    });
    Object.keys(porDia).forEach(function (d) {
      h += '<div class="rot" style="margin-top:16px">' + ico('calendario') + esc(d) + '</div><div class="rejilla">';
      h += porDia[d].map(function (e) {
        return '<div class="card pad"><div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline">' +
          '<strong style="font-size:.97rem">' + esc(e.titulo) + '</strong>' +
          '<span style="font-size:.76rem;color:var(--tenue);white-space:nowrap">' + esc(fechaCorta(e.t)) + '</span></div>' +
          '<div style="font-size:.9rem;color:var(--suave);line-height:1.5;margin-top:4px">' + esc(e.datos) + '</div></div>';
      }).join('');
      h += '</div>';
    });
    h += '<div class="nota" style="margin-top:18px">Esto vive en el almacenamiento de este navegador. ' +
      'Si borras los datos del sitio o reinstalas la app, se va. Exporta el CSV de vez en cuando si te importa conservarlo.</div>';
    return h;
  };

  function bajarCSV(filas, nombre) {
    var csv = '\ufeff' + filas.map(function (f) {
      return f.map(function (c) {
        var s = String(c == null ? '' : c);
        return /[",;\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
      }).join(';');
    }).join('\r\n');
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = nombre;
    document.body.appendChild(a); a.click();
    setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(a.href); }, 400);
  }

  /* ── Montaje y clics ───────────────────────────────────────────── */
  L.montar = function (hash) {
    if (hash === '#/medir/halos') {
      hal = { m: null, escala: 0, medidas: [], ab: hal.ab || 'cip', ref: hal.ref || 'caja90' };
      var cl = window.$('#halLienzo');
      hal.m = new window.MEDIDOR(cl, halCambio);
      window.$('#halFoto').addEventListener('change', function (ev) {
        if (!ev.target.files[0]) return;
        hal.escala = 0; hal.medidas = [];
        hal.m.cargar(ev.target.files[0], function () {
          cl.parentNode.classList.add('con-foto'); halPinta();
        });
      });
      halPinta();
    }
    if (hash === '#/medir/gel') {
      gel.m = null; gel.puestos = []; gel.incog = []; gel.fase = 'escalera';
      var gc = window.$('#gelLienzo');
      gel.m = new window.MEDIDOR(gc, gelCambio);
      gel.m.modo = 'puntos';
      window.$('#gelFoto').addEventListener('change', function (ev) {
        if (!ev.target.files[0]) return;
        gel.puestos = []; gel.incog = []; gel.fase = 'escalera';
        gel.m.cargar(ev.target.files[0], function () {
          gc.parentNode.classList.add('con-foto'); gelPinta();
        });
      });
      gelPinta();
    }
    if (hash === '#/molecular/primers') priPinta();
    if (hash === '#/molecular/digestion') digPinta();
  };

  L.entrada = function (t) {
    var a = t.getAttribute && t.getAttribute('data-a');
    if (a === 'pri') {
      pri.f = window.$('#priF').value; pri.r = window.$('#priR').value;
      pri.oligo = +window.$('#priOligo').value || 0.25; pri.na = +window.$('#priNa').value || 50;
      priPinta(); return true;
    }
    if (a === 'dig') {
      dig.seq = window.$('#digSeq').value; dig.circular = window.$('#digCirc').checked;
      digPinta(); return true;
    }
    if (a === 'dig-pct') { dig.pct = +t.value; digPinta(); return true; }
    if (a === 'gel-esc') {
      gel.escalera = t.value; gel.tam = H().ESCALERAS[gel.escalera].slice();
      window.$('#gelTam').value = gel.tam.join(', ');
      gel.puestos = []; gel.incog = []; gel.fase = 'escalera';
      if (gel.m) { gel.m.limpiar(); }
      gelPinta(); return true;
    }
    if (a === 'gel-tam') {
      gel.tam = t.value.split(/[^0-9]+/).filter(Boolean).map(Number).filter(function (n) { return n > 0; });
      gel.puestos = []; gel.incog = []; gel.fase = 'escalera';
      if (gel.m) gel.m.limpiar();
      gelPinta(); return true;
    }
    if (a === 'hal-ab') { hal.ab = t.value; halPinta(); return true; }
    if (a === 'hal-ref') {
      hal.ref = t.value; hal.escala = 0; hal.medidas = [];
      if (hal.m) hal.m.limpiar();
      halPinta(); return true;
    }
    return false;
  };

  L.click = function (a, b) {
    if (a === 'hal-undo') { hal.m && hal.m.deshacer(); if (hal.m && hal.m.puntos.length % 2 === 0) { if (hal.medidas.length && hal.escala) hal.medidas.pop(); } halPinta(); return true; }
    if (a === 'hal-reset') { if (hal.m) hal.m.limpiar(); hal.escala = 0; hal.medidas = []; halPinta(); return true; }
    if (a === 'gel-undo') {
      if (!gel.m) return true;
      gel.m.deshacer();
      if (gel.fase === 'escalera') gel.puestos.pop(); else gel.incog.pop();
      gelPinta(); return true;
    }
    if (a === 'gel-fase') {
      gel.fase = gel.fase === 'escalera' ? 'muestras' : 'escalera';
      b.innerHTML = gel.fase === 'escalera'
        ? window.ico('check') + 'Ya marqué la escalera'
        : window.ico('atras') + 'Volver a la escalera';
      gelPinta(); return true;
    }
    if (a === 'hal-guardar') {
      if (!hal.medidas.length) return true;
      var ab2 = H().CORTES.filter(function (x) { return x.id === hal.ab; })[0];
      var txt = hal.medidas.map(function (md, i) {
        var c = H().interpretar(md.mm, ab2);
        return 'halo ' + (i + 1) + ': ' + md.mm.toFixed(1) + ' mm' + (c ? ' (' + c.toUpperCase() + ')' : '');
      }).join(' · ');
      anotarBitacora('halo', 'Antibiograma · ' + ab2.n, txt + ' — ' + ab2.org);
      b.innerHTML = window.ico('check') + 'Guardado';
      b.setAttribute('disabled', '');
      return true;
    }
    if (a === 'gel-guardar') {
      var aj = H().ajusteGel(gel.puestos);
      if (!aj || !gel.incog.length) return true;
      var t2 = gel.incog.map(function (x, i) {
        return 'banda ' + (i + 1) + ': ' + Math.round(aj.predecir(x.d)) + ' pb';
      }).join(' · ');
      anotarBitacora('gel', 'Lectura de gel · escalera ' + gel.escalera,
        t2 + ' — R² ' + aj.r2.toFixed(4) + ' con ' + gel.puestos.length + ' bandas');
      b.innerHTML = window.ico('check') + 'Guardado';
      b.setAttribute('disabled', '');
      return true;
    }
    if (a === 'bit-csv') {
      var v = leerBit();
      bajarCSV([['fecha', 'hora', 'tipo', 'titulo', 'datos']].concat(v.map(function (e) {
        var d = new Date(e.t);
        return [d.toLocaleDateString('es-MX'), d.toLocaleTimeString('es-MX'), e.tipo, e.titulo, e.datos];
      })), 'bitacora-liam.csv');
      return true;
    }
    if (a === 'bit-borrar') {
      if (b.getAttribute('data-seguro')) {
        guardarBit([]); window.navegar ? window.navegar('#/bitacora') : location.reload();
      } else {
        b.setAttribute('data-seguro', '1');
        b.innerHTML = window.ico('basura') + '¿Seguro? Toca otra vez';
      }
      return true;
    }
    if (a === 'dig-enz') {
      var n = b.getAttribute('data-n'), i = dig.enz.indexOf(n);
      if (i >= 0) dig.enz.splice(i, 1); else dig.enz.push(n);
      b.classList.toggle('on');
      digPinta(); return true;
    }
    return false;
  };

  window.LABT = L;
})();
