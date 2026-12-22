/* Calculadoras de banco. Todas las fórmulas están a la vista en el campo "nota". */

(function () {
  'use strict';

  /* ── Unidades ───────────────────────────────────────────────── */
  var VOL = [['µL', 1e-6], ['mL', 1e-3], ['L', 1]];                 // base: litro
  var MASA = [['ng', 1e-9], ['µg', 1e-6], ['mg', 1e-3], ['g', 1]];  // base: gramo
  var CONC = [                                                       // base por familia
    ['M', 1, 'mol'], ['mM', 1e-3, 'mol'], ['µM', 1e-6, 'mol'], ['nM', 1e-9, 'mol'],
    ['mg/mL', 1, 'masa'], ['g/L', 1, 'masa'], ['µg/mL', 1e-3, 'masa'], ['ng/µL', 1e-3, 'masa'], ['ng/mL', 1e-6, 'masa'],
    ['% m/v', 10, 'masa'], ['X', 1, 'x'], ['U/µL', 1, 'act'], ['U/mL', 1e-3, 'act']
  ];
  function fam(u) { for (var i = 0; i < CONC.length; i++) if (CONC[i][0] === u) return CONC[i][2]; return '?'; }

  /* ── Formato ────────────────────────────────────────────────── */
  function sig(x, n) {
    if (!isFinite(x)) return '—';
    if (x === 0) return '0';
    var a = Math.abs(x);
    if (a >= 1e6 || a < 1e-4) return x.toExponential(n ? n - 1 : 2).replace('e', ' × 10^').replace('+', '');
    var d = Math.max(0, (n || 4) - 1 - Math.floor(Math.log10(a)));
    return (+x.toFixed(Math.min(d, 8))).toLocaleString('es-MX', { maximumFractionDigits: Math.min(d, 8) });
  }
  function cient(x, dec) {
    if (!isFinite(x) || x === 0) return '0';
    var e = Math.floor(Math.log10(Math.abs(x)));
    var m = x / Math.pow(10, e);
    return (+m.toFixed(dec === undefined ? 2 : dec)) + ' × 10^' + e;
  }
  /* Elige una unidad legible a partir de un valor en la unidad base. */
  function auto(valBase, tabla) {
    var mejor = tabla[0], i;
    for (i = 0; i < tabla.length; i++) {
      var v = valBase / tabla[i][1];
      if (v >= 1 && v < 1000) { mejor = tabla[i]; break; }
      if (Math.abs(valBase / tabla[i][1]) >= 1) mejor = tabla[i];
    }
    return { v: valBase / mejor[1], u: mejor[0] };
  }

  /* ── Masas atómicas ─────────────────────────────────────────── */
  var MAT = null;
  function masaAt(s) {
    if (!MAT) { MAT = {}; (window.ELEMENTOS || []).forEach(function (e) { MAT[e.s] = e.m; }); }
    return MAT[s];
  }
  function parseGrupo(t) {
    var pila = [{}], i = 0;
    while (i < t.length) {
      var c = t[i];
      if (c === '(' || c === '[') { pila.push({}); i++; continue; }
      if (c === ')' || c === ']') {
        var g = pila.pop(); if (!pila.length) return null;
        i++; var num = '';
        while (i < t.length && /\d/.test(t[i])) num += t[i++];
        var n = num ? +num : 1, top = pila[pila.length - 1];
        for (var k in g) top[k] = (top[k] || 0) + g[k] * n;
        continue;
      }
      var m = /^([A-Z][a-z]?)(\d*)/.exec(t.slice(i));
      if (!m) return null;
      i += m[0].length;
      var top2 = pila[pila.length - 1];
      top2[m[1]] = (top2[m[1]] || 0) + (m[2] ? +m[2] : 1);
    }
    return pila.length === 1 ? pila[0] : null;
  }
  function masaFormula(f) {
    var s = String(f || '').replace(/[·•*∙⋅×]/g, '.').replace(/\s/g, '');
    if (!s) return null;
    var partes = s.split('.'), cnt = {};
    for (var p = 0; p < partes.length; p++) {
      var t = partes[p]; if (!t) continue;
      var mm = t.match(/^(\d+)/), mu = 1;
      if (mm) { mu = +mm[1]; t = t.slice(mm[1].length); }
      var r = parseGrupo(t); if (!r) return null;
      for (var k in r) cnt[k] = (cnt[k] || 0) + r[k] * mu;
    }
    var total = 0, det = [];
    for (var el in cnt) {
      var ma = masaAt(el);
      if (ma == null) return { error: el };
      total += ma * cnt[el];
      det.push({ el: el, n: cnt[el], m: ma, sub: ma * cnt[el] });
    }
    det.sort(function (a, b) { return b.sub - a.sub; });
    return { pm: total, det: det };
  }
  window.masaFormula = masaFormula;

  /* ── Temperatura de fusión de oligos ────────────────────────── */
  var NN = { AA: [-7.9, -22.2], AT: [-7.2, -20.4], TA: [-7.2, -21.3], CA: [-8.5, -22.7], GT: [-8.4, -22.4], CT: [-7.8, -21.0], GA: [-8.2, -22.2], CG: [-10.6, -27.2], GC: [-9.8, -24.4], GG: [-8.0, -19.9] };
  var EQ = { TT: 'AA', TG: 'CA', AC: 'GT', AG: 'CT', TC: 'GA', CC: 'GG' };
  function tmNN(seq, oligoM, naM) {
    var dH = 0, dS = 0, i;
    for (i = 0; i < seq.length - 1; i++) {
      var d = seq.substr(i, 2); d = NN[d] ? d : EQ[d];
      if (!NN[d]) return null;
      dH += NN[d][0]; dS += NN[d][1];
    }
    [seq[0], seq[seq.length - 1]].forEach(function (b) {
      if (b === 'G' || b === 'C') { dH += 0.1; dS += -2.8; } else { dH += 2.3; dS += 4.1; }
    });
    dS += 0.368 * (seq.length - 1) * Math.log(naM);
    var R = 1.9872;
    return (dH * 1000) / (dS + R * Math.log(oligoM / 4)) - 273.15;
  }

  /* ── Catálogo ───────────────────────────────────────────────── */
  var C = [];

  C.push({
    id: 'dilucion', nombre: 'Dilución', icono: 'gota', grupo: 'Soluciones',
    desc: 'C₁V₁ = C₂V₂. Cuánto stock y cuánto diluyente.',
    campos: [
      { k: 'c1', l: 'Concentración inicial (C₁)', u: CONC, def: 10, du: 'M' },
      { k: 'c2', l: 'Concentración final (C₂)', u: CONC, def: 1, du: 'M' },
      { k: 'v2', l: 'Volumen final (V₂)', u: VOL, def: 100, du: 'mL' }
    ],
    calcular: function (g) {
      var c1 = g.v('c1'), c2 = g.v('c2'), v2 = g.v('v2');
      if (fam(g.u('c1')) !== fam(g.u('c2'))) return { err: 'Las dos concentraciones deben estar en el mismo tipo de unidad.' };
      if (!(c1 > 0) || !(c2 > 0) || !(v2 > 0)) return { err: 'Completa los tres datos con valores mayores que cero.' };
      if (c2 > c1) return { err: 'La concentración final no puede superar a la del stock. Necesitas un stock más concentrado.' };
      var v1 = c2 * v2 / c1, dil = v2 - v1, a1 = auto(v1, VOL), a2 = auto(dil, VOL);
      return {
        p: { et: 'Toma de stock', v: sig(a1.v), u: a1.u },
        extra: [
          { et: 'Diluyente', v: sig(a2.v) + ' ' + a2.u },
          { et: 'Factor', v: '1 : ' + sig(c1 / c2, 3) }
        ],
        nota: 'V₁ = C₂ × V₂ ÷ C₁. Agrega el stock sobre el diluyente, no al revés.'
      };
    }
  });

  C.push({
    id: 'masa-molaridad', nombre: 'Masa y molaridad', icono: 'balanza', grupo: 'Soluciones',
    desc: 'Cuánto pesar para una concentración molar.',
    campos: [
      { k: 'pm', l: 'Peso molecular (g/mol)', def: 58.44, paso: 0.01 },
      { k: 'c', l: 'Concentración', u: CONC.slice(0, 4), def: 1, du: 'M' },
      { k: 'v', l: 'Volumen', u: VOL, def: 500, du: 'mL' }
    ],
    calcular: function (g) {
      var pm = g.n('pm'), c = g.v('c'), v = g.v('v');
      if (!(pm > 0)) return { err: 'Escribe el peso molecular. Puedes obtenerlo en la calculadora de peso molecular.' };
      if (!(c > 0) || !(v > 0)) return { err: 'Completa concentración y volumen.' };
      var moles = c * v, gramos = moles * pm, a = auto(gramos, MASA);
      return {
        p: { et: 'Masa a pesar', v: sig(a.v), u: a.u },
        extra: [
          { et: 'Cantidad de sustancia', v: sig(moles * 1000, 4) + ' mmol' },
          { et: 'Equivale a', v: sig(gramos / (v * 1000) * 1000, 4) + ' mg/mL' }
        ],
        nota: 'masa = concentración × volumen × peso molecular. Disuelve en menos agua de la final y afora al terminar.'
      };
    }
  });

  C.push({
    id: 'peso-molecular', nombre: 'Peso molecular', icono: 'calculadora', grupo: 'Soluciones',
    desc: 'Desde la fórmula química, con hidratos y paréntesis.',
    campos: [{ k: 'f', l: 'Fórmula', tipo: 'texto', def: 'CuSO4·5H2O', ph: 'NaCl, Tris, C6H12O6, MgSO4·7H2O' }],
    calcular: function (g) {
      var r = masaFormula(g.s('f'));
      if (!r) return { err: 'No se pudo leer la fórmula. Respeta mayúsculas y minúsculas: NaCl, no NACL.' };
      if (r.error) return { err: 'No existe el elemento «' + r.error + '».' };
      return {
        p: { et: 'Peso molecular', v: sig(r.pm, 6), u: 'g/mol' },
        tabla: {
          columnas: ['Elemento', 'Átomos', 'Masa atómica', 'Aporte'],
          filas: r.det.map(function (d) { return [d.el, String(d.n), sig(d.m, 5), sig(d.sub, 5) + ' g/mol']; })
        },
        nota: 'Usa · o * para los hidratos: CuSO4·5H2O. Los paréntesis se respetan: Ca(OH)2.'
      };
    }
  });

  C.push({
    id: 'porcentaje', nombre: 'Soluciones porcentuales', icono: 'matraz', grupo: 'Soluciones',
    desc: 'Masa-volumen, volumen-volumen y partes por millón.',
    campos: [
      { k: 'tipo', l: 'Tipo', tipo: 'sel', opciones: [['% m/v (g por 100 mL)', 'mv'], ['% v/v (mL por 100 mL)', 'vv'], ['ppm (mg por L)', 'ppm']], def: 'mv' },
      { k: 'p', l: 'Valor', def: 0.85, paso: 0.01 },
      { k: 'v', l: 'Volumen a preparar', u: VOL, def: 1, du: 'L' }
    ],
    calcular: function (g) {
      var t = g.s('tipo'), p = g.n('p'), v = g.v('v');
      if (!(p > 0) || !(v > 0)) return { err: 'Completa el valor y el volumen.' };
      if (t === 'mv') {
        var gr = p * 10 * v, a = auto(gr, MASA);
        return { p: { et: 'Soluto a pesar', v: sig(a.v), u: a.u },
          extra: [{ et: 'Equivale a', v: sig(p * 10, 4) + ' g/L' }],
          nota: 'Al ' + sig(p, 3) + ' % m/v hay ' + sig(p, 3) + ' g por cada 100 mL. Solución salina fisiológica: 0.85 %.' };
      }
      if (t === 'vv') {
        var ml = p / 100 * v, b = auto(ml, VOL);
        return { p: { et: 'Soluto líquido', v: sig(b.v), u: b.u },
          extra: [{ et: 'Diluyente', v: sig(auto(v - ml, VOL).v) + ' ' + auto(v - ml, VOL).u }],
          nota: 'Para alcohol al 70 % desde alcohol al 96 %, usa la calculadora de dilución con unidades X.' };
      }
      var mg = p * v, c = auto(mg / 1000, MASA);
      return { p: { et: 'Soluto a pesar', v: sig(c.v), u: c.u },
        extra: [{ et: 'Equivale a', v: sig(p, 4) + ' mg/L' }, { et: 'También', v: sig(p / 1000, 4) + ' mg/mL' }],
        nota: '1 ppm = 1 mg/L = 1 mg/kg en soluciones acuosas diluidas.' };
    }
  });

  C.push({
    id: 'rcf', nombre: 'RPM y fuerza g', icono: 'centrifuga', grupo: 'Equipos',
    desc: 'Convierte entre revoluciones y fuerza centrífuga relativa.',
    campos: [
      { k: 'modo', l: 'Convertir', tipo: 'sel', opciones: [['RPM → × g', 'a'], ['× g → RPM', 'b']], def: 'a' },
      { k: 'r', l: 'Radio del rotor (cm)', def: 8.5, paso: 0.1 },
      { k: 'x', l: 'Valor', def: 13000 }
    ],
    calcular: function (g) {
      var r = g.n('r'), x = g.n('x');
      if (!(r > 0) || !(x > 0)) return { err: 'Necesitas el radio del rotor y el valor a convertir. El radio viene en el manual de la centrífuga.' };
      if (g.s('modo') === 'a') {
        var rcf = 1.118e-5 * r * x * x;
        return { p: { et: 'Fuerza centrífuga', v: sig(rcf, 5), u: '× g' },
          nota: 'RCF = 1.118 × 10⁻⁵ × r(cm) × RPM². Los protocolos en × g son comparables entre centrífugas; los de RPM no.' };
      }
      var rpm = Math.sqrt(x / (1.118e-5 * r));
      return { p: { et: 'Velocidad', v: sig(rpm, 5), u: 'RPM' },
        nota: 'RPM = √(RCF ÷ (1.118 × 10⁻⁵ × r)). Usa el radio máximo del rotor si el protocolo no dice otra cosa.' };
    }
  });

  C.push({
    id: 'mastermix', nombre: 'Mezcla maestra de PCR', icono: 'termociclador', grupo: 'Biología molecular',
    desc: 'Volúmenes por reacción y totales, con excedente.',
    tipoUI: 'mastermix',
    nota: 'Volumen = volumen de reacción × (concentración final ÷ concentración del stock). El agua completa el volumen.'
  });

  C.push({
    id: 'igualador', nombre: 'Igualador de concentraciones', icono: 'tubos', grupo: 'Biología molecular',
    desc: 'Lleva varias muestras a la misma concentración.',
    tipoUI: 'igualador',
    nota: 'Para cada muestra: volumen = concentración objetivo × volumen final ÷ concentración de la muestra.'
  });

  C.push({
    id: 'acidos', nombre: 'Ácidos nucleicos', icono: 'adn', grupo: 'Biología molecular',
    desc: 'A260 a ng/µL, y de ng a pmol y a número de copias.',
    campos: [
      { k: 'modo', l: 'Cálculo', tipo: 'sel', opciones: [['Absorbancia → concentración', 'abs'], ['ng → pmol y copias', 'mol']], def: 'abs' },
      { k: 'tipo', l: 'Tipo de muestra', tipo: 'sel', opciones: [['ADN de doble cadena', 'ds'], ['ADN de cadena sencilla', 'ss'], ['ARN', 'rna']], def: 'ds' },
      { k: 'a', l: 'A260 (sólo modo absorbancia)', def: 0.2, paso: 0.001 },
      { k: 'dil', l: 'Factor de dilución', def: 1 },
      { k: 'conc', l: 'Concentración (ng/µL, sólo modo molar)', def: 50 },
      { k: 'bp', l: 'Tamaño (pb o nt, sólo modo molar)', def: 1500 }
    ],
    calcular: function (g) {
      var t = g.s('tipo'), f = t === 'ds' ? 50 : t === 'rna' ? 40 : 33;
      if (g.s('modo') === 'abs') {
        var a = g.n('a'), d = g.n('dil') || 1;
        if (!(a > 0)) return { err: 'Escribe la lectura de A260.' };
        if (a > 2) return { err: 'A260 por arriba de 2 queda fuera del intervalo lineal: diluye la muestra y vuelve a medir.' };
        var ng = a * f * d;
        return { p: { et: 'Concentración', v: sig(ng, 4), u: 'ng/µL' },
          extra: [{ et: 'En 1 µL hay', v: sig(ng, 4) + ' ng' }, { et: 'Factor usado', v: f + ' ng/µL por A260' }],
          nota: 'Factores: 50 para ADN de doble cadena, 40 para ARN, 33 para cadena sencilla y oligos. Pureza: 260/280 ≈ 1.8 en ADN y ≈ 2.0 en ARN.' };
      }
      var c = g.n('conc'), bp = g.n('bp'), pmMasa = t === 'ds' ? 660 : t === 'rna' ? 340 : 330;
      if (!(c > 0) || !(bp > 0)) return { err: 'Completa la concentración y el tamaño del fragmento.' };
      var pm = bp * pmMasa, pmol = 1000 * c / pm, copias = (c * 1e-9 * 6.022e23) / pm;
      return { p: { et: 'Cantidad molar', v: sig(pmol, 4), u: 'pmol/µL' },
        extra: [
          { et: 'Copias por µL', v: cient(copias) },
          { et: 'Peso molecular', v: sig(pm, 5) + ' g/mol' },
          { et: 'Para 50 ng', v: sig(1000 * 50 / pm, 3) + ' pmol' }
        ],
        nota: 'Peso molecular aproximado: ' + pmMasa + ' g/mol por cada ' + (t === 'ds' ? 'par de bases' : 'nucleótido') + '.' };
    }
  });

  C.push({
    id: 'tm', nombre: 'Tm de oligonucleótidos', icono: 'termometro', grupo: 'Biología molecular',
    desc: 'Temperatura de fusión y alineamiento sugerido.',
    campos: [
      { k: 'seq', l: 'Secuencia del cebador (5′ → 3′)', tipo: 'texto', def: 'AGAGTTTGATCMTGGCTCAG', ph: 'Sólo A, T, G y C' },
      { k: 'oligo', l: 'Concentración del oligo (µM)', def: 0.25, paso: 0.05 },
      { k: 'na', l: 'Sodio equivalente (mM)', def: 50 }
    ],
    calcular: function (g) {
      var s = String(g.s('seq') || '').toUpperCase().replace(/[^A-Z]/g, '');
      if (s.length < 6) return { err: 'Escribe al menos 6 bases.' };
      var limpio = s.replace(/[^ATGC]/g, '');
      var degenerado = limpio.length !== s.length;
      var gc = (limpio.match(/[GC]/g) || []).length, n = limpio.length;
      var pgc = gc / n * 100;
      var wallace = 2 * (n - gc) + 4 * gc;
      var tmGC = 64.9 + 41 * (gc - 16.4) / n;
      var nn = tmNN(limpio, (g.n('oligo') || 0.25) * 1e-6, (g.n('na') || 50) * 1e-3);
      var ref = nn || tmGC;
      return {
        p: { et: 'Tm (vecino más cercano)', v: nn ? sig(nn, 4) : '—', u: '°C' },
        extra: [
          { et: 'Alineamiento sugerido', v: sig(ref - 5, 4) + ' °C' },
          { et: 'Contenido GC', v: sig(pgc, 3) + ' %' },
          { et: 'Longitud', v: n + ' nt' },
          { et: 'Regla GC', v: sig(tmGC, 4) + ' °C' },
          { et: 'Regla de Wallace', v: wallace + ' °C' }
        ],
        nota: (degenerado ? 'La secuencia tiene bases degeneradas; se calculó sólo con A, T, G y C. ' : '') +
          'Vecino más cercano con los parámetros de SantaLucia (1998) y corrección por sal. Empieza 5 °C por debajo de la Tm más baja del par y ajusta con un gradiente.'
      };
    }
  });

  C.push({
    id: 'gel', nombre: 'Gel de agarosa', icono: 'gel', grupo: 'Biología molecular',
    desc: 'Gramos de agarosa y porcentaje según el tamaño.',
    campos: [
      { k: 'pct', l: 'Porcentaje de agarosa (%)', def: 1, paso: 0.1 },
      { k: 'pb', l: 'Tamaño de tu fragmento (pb)', def: 1500 },
      { k: 'pb2', l: 'Segundo fragmento (pb, opcional)', def: 0 },
      { k: 'v', l: 'Volumen del gel (mL)', def: 50 },
      { k: 'stock', l: 'Amortiguador concentrado (×)', def: 50 },
      { k: 'vb', l: 'Volumen de amortiguador 1× a preparar (mL)', def: 1000 }
    ],
    calcular: function (g) {
      var p = g.n('pct'), v = g.n('v'), st = g.n('stock'), vb = g.n('vb');
      if (!(p > 0) || !(v > 0)) return { err: 'Completa el porcentaje y el volumen del gel.' };
      var gr = p / 100 * v;
      var rangos = [[0.5, '1 – 30 kb'], [0.7, '0.8 – 12 kb'], [1, '0.5 – 7 kb'], [1.2, '0.4 – 6 kb'], [1.5, '0.2 – 3 kb'], [2, '0.05 – 2 kb'], [3, 'menos de 0.5 kb']];
      var r = rangos[0];
      for (var i = 0; i < rangos.length; i++) if (p >= rangos[i][0]) r = rangos[i];
      var conc = st > 0 && vb > 0 ? vb / st : 0;
      var frags = [g.n('pb'), g.n('pb2')].filter(function (x) { return x > 0; });
      return {
        visual: window.ILU ? window.ILU.gel(frags, p) : '',
        visualTema: 'ajustada',
        p: { et: 'Agarosa a pesar', v: sig(gr, 4), u: 'g' },
        extra: [
          { et: 'Separa bien', v: r[1] },
          { et: 'Amortiguador 1×', v: conc ? sig(conc, 4) + ' mL de ' + sig(st, 3) + '× + ' + sig(vb - conc, 5) + ' mL de agua' : '—' }
        ],
        tabla: {
          columnas: ['% de agarosa', 'Intervalo que resuelve'],
          filas: rangos.map(function (x) { return [sig(x[0], 2) + ' %', x[1]]; })
        },
        nota: 'El gel de arriba es una simulación: la migración real depende del voltaje, del amortiguador y del tiempo. Disuelve la agarosa en el mismo amortiguador con el que vas a correr, nunca en agua.'
      };
    }
  });

  C.push({
    id: 'ufc', nombre: 'Recuento en placa', icono: 'placa', grupo: 'Microbiología',
    desc: 'Unidades formadoras de colonia por mililitro o por gramo.',
    campos: [
      { k: 'col', l: 'Colonias contadas', def: 120 },
      { k: 'exp', l: 'Dilución sembrada (10⁻ⁿ): n =', def: 5 },
      { k: 'vol', l: 'Volumen sembrado (mL)', def: 0.1, paso: 0.01 }
    ],
    calcular: function (g) {
      var c = g.n('col'), e = g.n('exp'), v = g.n('vol');
      if (!(c > 0) || !(v > 0)) return { err: 'Completa las colonias contadas y el volumen sembrado.' };
      var ufc = c / (v * Math.pow(10, -e));
      var fuera = c < 25 || c > 250;
      return {
        visual: window.ILU ? window.ILU.diluciones(Math.max(1, Math.min(8, Math.round(e))), Math.round(e)) : '',
        visualTema: 'rosa',
        p: { et: 'Concentración', v: cient(ufc), u: 'UFC/mL' },
        extra: [
          { et: 'Factor de dilución', v: '10^' + e },
          { et: 'Recuento', v: fuera ? 'Fuera de 25–250' : 'Dentro del intervalo' }
        ],
        nota: (fuera ? 'Cuenta entre 25 y 250 colonias por caja: fuera de ese intervalo el dato pierde confiabilidad. ' : '') +
          'UFC/mL = colonias ÷ (volumen sembrado × dilución). Si partiste de 10 g en 90 mL, el resultado ya está en UFC/g.'
      };
    }
  });

  C.push({
    id: 'medios', nombre: 'Medios de cultivo', icono: 'matraz', grupo: 'Microbiología',
    desc: 'Gramos de medio deshidratado por volumen.',
    campos: [
      { k: 'medio', l: 'Medio', tipo: 'sel', opciones: 'medios', def: '0' },
      { k: 'gl', l: 'Gramos por litro (de la etiqueta)', def: 23, paso: 0.1, espejo: 'medio' },
      { k: 'v', l: 'Volumen a preparar', u: VOL, def: 500, du: 'mL' }
    ],
    calcular: function (g) {
      var gl = g.n('gl'), v = g.v('v');
      if (!(gl > 0) || !(v > 0)) return { err: 'Completa los gramos por litro y el volumen.' };
      var gr = gl * v, a = auto(gr, MASA);
      var m = (window.MEDIOS || [])[+g.s('medio')] || null;
      var cajas = Math.floor(v * 1000 / 22);
      return {
        p: { et: 'Medio a pesar', v: sig(a.v, 4), u: a.u },
        extra: [
          { et: 'Alcanza para', v: '~' + cajas + ' cajas de 90 mm' },
          m ? { et: 'pH final', v: m.ph } : null,
          m ? { et: 'Esterilización', v: m.auto ? '121 °C, 15 min' : 'Sin autoclave' } : null
        ].filter(Boolean),
        nota: m ? (m.uso + (m.aviso ? ' ' + m.aviso : '')) : 'Verifica siempre los gramos por litro en la etiqueta del frasco: cambian entre marcas.'
      };
    }
  });

  C.push({
    id: 'mcfarland', nombre: 'Turbidez y densidad celular', icono: 'tubo', grupo: 'Microbiología',
    desc: 'McFarland y densidad óptica a UFC por mililitro.',
    campos: [
      { k: 'od', l: 'DO a 600 nm', def: 0.5, paso: 0.01 },
      { k: 'f', l: 'Factor del laboratorio (UFC/mL por DO = 1)', def: 8e8 }
    ],
    calcular: function (g) {
      var od = g.n('od'), f = g.n('f');
      if (!(od > 0) || !(f > 0)) return { err: 'Completa la densidad óptica y el factor de conversión.' };
      if (od > 1) return { err: 'Por arriba de DO 1.0 la relación deja de ser lineal: diluye el cultivo y multiplica después.' };
      return {
        p: { et: 'Densidad estimada', v: cient(od * f), u: 'UFC/mL' },
        tabla: {
          columnas: ['McFarland', 'Bacterias por mL (aprox.)'],
          filas: [['0.5', '1.5 × 10⁸'], ['1', '3 × 10⁸'], ['2', '6 × 10⁸'], ['3', '9 × 10⁸'], ['4', '1.2 × 10⁹']]
        },
        nota: 'El factor cambia con la especie y con el equipo: calíbralo contra recuento en placa. El 0.5 de McFarland del antibiograma equivale a 1.5 × 10⁸ UFC/mL.'
      };
    }
  });

  C.push({
    id: 'antibioticos', nombre: 'Soluciones de antibiótico', icono: 'escudo', grupo: 'Microbiología',
    desc: 'Masa del polvo corrigiendo por potencia.',
    campos: [
      { k: 'c', l: 'Concentración del stock (mg/mL)', def: 100 },
      { k: 'v', l: 'Volumen a preparar (mL)', def: 10 },
      { k: 'pot', l: 'Potencia del polvo (µg/mg)', def: 1000 }
    ],
    calcular: function (g) {
      var c = g.n('c'), v = g.n('v'), pot = g.n('pot');
      if (!(c > 0) || !(v > 0) || !(pot > 0)) return { err: 'Completa concentración, volumen y potencia.' };
      var mg = c * v * (1000 / pot);
      return {
        p: { et: 'Polvo a pesar', v: sig(mg, 4), u: 'mg' },
        tabla: {
          columnas: ['Antibiótico', 'Stock', 'Disolvente', 'Uso típico'],
          filas: [
            ['Ampicilina', '100 mg/mL', 'Agua', '100 µg/mL'],
            ['Kanamicina', '50 mg/mL', 'Agua', '50 µg/mL'],
            ['Cloranfenicol', '34 mg/mL', 'Etanol', '34 µg/mL'],
            ['Tetraciclina', '10 mg/mL', 'Etanol 70 %', '10 µg/mL'],
            ['Gentamicina', '10 mg/mL', 'Agua', '10 µg/mL']
          ]
        },
        nota: 'La potencia viene en el certificado del lote; si no la conoces, 1000 µg/mg es el valor nominal. Esteriliza por filtración de 0.22 µm y guarda en alícuotas a −20 °C.'
      };
    }
  });

  C.push({
    id: 'conversor', nombre: 'Conversor de unidades', icono: 'reiniciar', grupo: 'Equipos',
    desc: 'Volumen, masa y concentración molar.',
    campos: [
      { k: 'tipo', l: 'Magnitud', tipo: 'sel', opciones: [['Volumen', 'vol'], ['Masa', 'masa'], ['Concentración molar', 'conc']], def: 'vol' },
      { k: 'x', l: 'Cantidad', def: 1 },
      { k: 'de', l: 'De', tipo: 'sel', opciones: 'unidades', def: 'mL' }
    ],
    calcular: function (g) {
      var t = g.s('tipo'), tabla = t === 'vol' ? VOL : t === 'masa' ? MASA : CONC.slice(0, 4);
      var de = g.s('de'), x = g.n('x'), fd = null;
      tabla.forEach(function (u) { if (u[0] === de) fd = u[1]; });
      if (fd == null) fd = tabla[0][1];
      var base = x * fd;
      return {
        p: { et: 'Equivale a', v: sig(base / tabla[tabla.length - 1][1], 5), u: tabla[tabla.length - 1][0] },
        tabla: {
          columnas: ['Unidad', 'Valor'],
          filas: tabla.map(function (u) { return [u[0], sig(base / u[1], 6)]; })
        },
        nota: ''
      };
    }
  });

  window.CALCS = C;
  window.CALC_UTIL = { VOL: VOL, MASA: MASA, CONC: CONC, fam: fam, sig: sig, cient: cient, auto: auto };
})();
