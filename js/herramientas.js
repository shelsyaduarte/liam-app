/* Motor de las herramientas científicas: digestión in silico, análisis de
   oligonucleótidos y ajuste de tamaños en gel. Todo se resuelve aquí, sin red.
   Parámetros termodinámicos: SantaLucia (1998), vecino más cercano unificado. */
(function () {
  'use strict';

  var NN = {
    AA: [-7.9, -22.2], AT: [-7.2, -20.4], TA: [-7.2, -21.3], CA: [-8.5, -22.7],
    GT: [-8.4, -22.4], CT: [-7.8, -21.0], GA: [-8.2, -22.2], CG: [-10.6, -27.2],
    GC: [-9.8, -24.4], GG: [-8.0, -19.9]
  };
  var EQ = { TT: 'AA', TG: 'CA', AC: 'GT', AG: 'CT', TC: 'GA', CC: 'GG' };
  var T37 = 310.15;

  function comp(b) { return { A: 'T', T: 'A', G: 'C', C: 'G' }[b] || 'N'; }
  function revcomp(s) { return s.split('').reverse().map(comp).join(''); }
  function limpiar(s) {
    return (s || '').toUpperCase().replace(/U/g, 'T').replace(/[^ACGTRYSWKMBDHVN]/g, '');
  }

  /* ΔG°37 de una hélice continua, con los términos de inicio en cada extremo. */
  function dgHelice(top) {
    if (top.length < 2) return 0;
    var dH = 0, dS = 0, i, d;
    for (i = 0; i < top.length - 1; i++) {
      d = top.substr(i, 2);
      d = NN[d] ? d : EQ[d];
      if (!NN[d]) return null;
      dH += NN[d][0]; dS += NN[d][1];
    }
    [top[0], top[top.length - 1]].forEach(function (b) {
      if (b === 'G' || b === 'C') { dH += 0.1; dS += -2.8; } else { dH += 2.3; dS += 4.1; }
    });
    return dH - T37 * dS / 1000;
  }

  /* ── Digestión in silico ──────────────────────────────────────── */
  /* Sitios verificados contra NEB y las listas de referencia. ^ = corte en la
     hebra superior. Códigos IUPAC admitidos en el sitio (p. ej. HinfI G^ANTC). */
  var ENZIMAS = [
    { n: 'AluI', s: 'AG^CT' }, { n: 'ApaI', s: 'GGGCC^C' }, { n: 'BamHI', s: 'G^GATCC' },
    { n: 'BglII', s: 'A^GATCT' }, { n: 'DraI', s: 'TTT^AAA' }, { n: 'EcoRI', s: 'G^AATTC' },
    { n: 'EcoRV', s: 'GAT^ATC' }, { n: 'HaeIII', s: 'GG^CC' }, { n: 'HindIII', s: 'A^AGCTT' },
    { n: 'HinfI', s: 'G^ANTC' }, { n: 'KpnI', s: 'GGTAC^C' }, { n: 'MspI', s: 'C^CGG' },
    { n: 'NcoI', s: 'C^CATGG' }, { n: 'NdeI', s: 'CA^TATG' }, { n: 'NotI', s: 'GC^GGCCGC' },
    { n: 'PstI', s: 'CTGCA^G' }, { n: 'PvuII', s: 'CAG^CTG' }, { n: 'RsaI', s: 'GT^AC' },
    { n: 'SacI', s: 'GAGCT^C' }, { n: 'SalI', s: 'G^TCGAC' }, { n: 'Sau3AI', s: '^GATC' },
    { n: 'SmaI', s: 'CCC^GGG' }, { n: 'SphI', s: 'GCATG^C' }, { n: 'SspI', s: 'AAT^ATT' },
    { n: 'TaqI', s: 'T^CGA' }, { n: 'XbaI', s: 'T^CTAGA' }, { n: 'XhoI', s: 'C^TCGAG' }
  ];
  var IUPAC = {
    A: 'A', C: 'C', G: 'G', T: 'T', R: 'AG', Y: 'CT', S: 'CG', W: 'AT',
    K: 'GT', M: 'AC', B: 'CGT', D: 'AGT', H: 'ACT', V: 'ACG', N: 'ACGT'
  };
  function aRegex(sitio) {
    return new RegExp(sitio.split('').map(function (c) {
      var set = IUPAC[c] || c;
      return set.length > 1 ? '[' + set + ']' : set;
    }).join(''), 'g');
  }

  /* Devuelve los fragmentos y los sitios. Para un plásmido (circular) el corte
     se calcula sobre la secuencia duplicada y se envuelve el último fragmento. */
  function digerir(seqCruda, nombres, circular) {
    var seq = limpiar(seqCruda), L = seq.length;
    if (L < 4) return null;
    var sitios = [], elegidas = ENZIMAS.filter(function (e) { return nombres.indexOf(e.n) >= 0; });
    var busqueda = circular ? seq + seq.slice(0, 20) : seq;
    elegidas.forEach(function (e) {
      var patron = e.s.replace('^', ''), desfase = e.s.indexOf('^');
      var rx = aRegex(patron), m;
      while ((m = rx.exec(busqueda)) !== null) {
        var corte = m.index + desfase;
        if (corte < L && (circular || (corte > 0 && corte < L))) {
          if (!sitios.some(function (s) { return s.pos === corte && s.enz === e.n; }))
            sitios.push({ pos: corte, enz: e.n, inicio: m.index });
        }
        rx.lastIndex = m.index + 1;
      }
    });
    sitios.sort(function (a, b) { return a.pos - b.pos; });

    var frags = [];
    if (!sitios.length) {
      frags.push({ pb: L, de: circular ? 'sin cortar (circular)' : 'sin cortar' });
    } else if (circular) {
      for (var i = 0; i < sitios.length; i++) {
        var sig = sitios[(i + 1) % sitios.length];
        var pb = i === sitios.length - 1 ? L - sitios[i].pos + sitios[0].pos : sig.pos - sitios[i].pos;
        frags.push({ pb: pb, de: sitios[i].enz + ' – ' + sig.enz });
      }
    } else {
      frags.push({ pb: sitios[0].pos, de: 'extremo – ' + sitios[0].enz });
      for (var j = 0; j < sitios.length - 1; j++)
        frags.push({ pb: sitios[j + 1].pos - sitios[j].pos, de: sitios[j].enz + ' – ' + sitios[j + 1].enz });
      frags.push({ pb: L - sitios[sitios.length - 1].pos, de: sitios[sitios.length - 1].enz + ' – extremo' });
    }
    frags = frags.filter(function (f) { return f.pb > 0; });
    frags.sort(function (a, b) { return b.pb - a.pb; });
    return { largo: L, circular: !!circular, sitios: sitios, fragmentos: frags };
  }

  /* ── Análisis de oligonucleótidos ─────────────────────────────── */
  function tmNN(seq, oligoM, naM) {
    var dH = 0, dS = 0, i, d;
    for (i = 0; i < seq.length - 1; i++) {
      d = seq.substr(i, 2); d = NN[d] ? d : EQ[d];
      if (!NN[d]) return null;
      dH += NN[d][0]; dS += NN[d][1];
    }
    [seq[0], seq[seq.length - 1]].forEach(function (b) {
      if (b === 'G' || b === 'C') { dH += 0.1; dS += -2.8; } else { dH += 2.3; dS += 4.1; }
    });
    dS += 0.368 * (seq.length - 1) * Math.log(naM);
    return (dH * 1000) / (dS + 1.987 * Math.log(oligoM / 4)) - 273.15;
  }

  /* Mejor apareamiento entre dos oligos. b se lee invertido porque las hebras
     son antiparalelas. Devuelve la hélice contigua más estable. */
  function dimero(a, b) {
    var br = b.split('').reverse().join(''), mejor = null;
    for (var s = -(br.length - 1); s < a.length; s++) {
      var run = '', ini = -1;
      for (var i = Math.max(0, s); i < a.length; i++) {
        var j = i - s;
        if (j < 0 || j >= br.length) { run = ''; ini = -1; continue; }
        if (comp(a[i]) === br[j]) {
          if (!run) ini = i;
          run += a[i];
          var dg = dgHelice(run);
          if (run.length >= 3 && dg !== null && (!mejor || dg < mejor.dg)) {
            mejor = {
              dg: dg, largo: run.length, desde: ini, hasta: i, hebra: run, s: s,
              /* el extremo 3' es el que la polimerasa extiende: ahí un dímero duele */
              tres: i === a.length - 1 || (i - s) === br.length - 1
            };
          }
        } else { run = ''; ini = -1; }
      }
    }
    return mejor;
  }

  /* Horquilla: un tallo que se aparea consigo mismo con un asa de 3 nt o más. */
  function horquilla(seq) {
    var mejor = null;
    for (var i = 0; i < seq.length - 6; i++) {
      for (var L = 3; L <= Math.floor((seq.length - i - 3) / 2); L++) {
        var tallo = seq.substr(i, L), diana = revcomp(tallo);
        for (var j = i + L + 3; j + L <= seq.length; j++) {
          if (seq.substr(j, L) !== diana) continue;
          var dg = dgHelice(tallo);
          if (dg !== null && (!mejor || dg < mejor.dg))
            mejor = { dg: dg, tallo: L, asa: j - (i + L), desde: i, hasta: j + L - 1,
              tres: j + L === seq.length };
        }
      }
    }
    return mejor;
  }

  function analizaPrimer(cruda, opc) {
    var s = limpiar(cruda).replace(/[^ACGT]/g, '');
    if (s.length < 8) return null;
    var o = opc || {};
    var gc = (s.match(/[GC]/g) || []).length;
    var cola = s.slice(-5), gcCola = (cola.match(/[GC]/g) || []).length;
    var corrida = (s.match(/(.)\1{3,}/g) || []).sort(function (a, b) { return b.length - a.length; })[0] || '';
    var avisos = [];
    var tm = tmNN(s, (o.oligo || 0.25) * 1e-6, (o.na || 50) * 1e-3);
    var pgc = gc / s.length * 100;
    if (s.length < 18) avisos.push('Es corto: por debajo de 18 nt pierde especificidad.');
    if (s.length > 30) avisos.push('Es largo: arriba de 30 nt rara vez hace falta y encarece la síntesis.');
    if (pgc < 40) avisos.push('GC por debajo del 40 %: la unión va a ser débil.');
    if (pgc > 60) avisos.push('GC por arriba del 60 %: puede pegarse donde no debe.');
    if (gcCola === 0) avisos.push('El extremo 3\u2032 no tiene G ni C: le falta ancla.');
    if (gcCola >= 4) avisos.push('El extremo 3\u2032 tiene ' + gcCola + ' G/C de 5: ancla de más, favorece uniones inespecíficas.');
    if (corrida) avisos.push('Hay una corrida de ' + corrida.length + ' ' + corrida[0] + ' seguidas.');
    var hq = horquilla(s), dm = dimero(s, s);
    if (hq && hq.dg < -3) avisos.push('Puede formar horquilla (ΔG del tallo ' + hq.dg.toFixed(1) + ' kcal/mol).');
    if (dm && dm.dg < -9) avisos.push('Se aparea consigo mismo con fuerza (ΔG ' + dm.dg.toFixed(1) + ' kcal/mol).');
    if (dm && dm.tres && dm.largo >= 3) avisos.push('El apareamiento consigo mismo toca el extremo 3\u2032: es el que más estorba.');
    return {
      seq: s, largo: s.length, gc: pgc, tm: tm, gcCola: gcCola, corrida: corrida,
      horquilla: hq, autodimero: dm, avisos: avisos
    };
  }

  /* ── Ajuste del gel: log10(pb) contra distancia recorrida ─────── */
  function ajusteGel(puntos) {
    var n = puntos.length;
    if (n < 2) return null;
    var sx = 0, sy = 0, sxy = 0, sxx = 0, syy = 0;
    puntos.forEach(function (p) {
      var x = p.d, y = Math.log10(p.pb);
      sx += x; sy += y; sxy += x * y; sxx += x * x; syy += y * y;
    });
    var den = n * sxx - sx * sx;
    if (Math.abs(den) < 1e-9) return null;
    var m = (n * sxy - sx * sy) / den, b = (sy - m * sx) / n;
    var num = n * sxy - sx * sy;
    var r2 = n < 3 ? 1 : (num * num) / (den * (n * syy - sy * sy));
    return {
      m: m, b: b, r2: Math.max(0, Math.min(1, r2)),
      predecir: function (d) { return Math.pow(10, m * d + b); },
      rango: [Math.min.apply(null, puntos.map(function (p) { return p.d; })),
        Math.max.apply(null, puntos.map(function (p) { return p.d; }))]
    };
  }

  /* Escaleras de referencia. Son genéricas: el usuario puede editar cada valor
     porque la composición cambia según el proveedor y el lote. */
  var ESCALERAS = {
    '1 kb': [10000, 8000, 6000, 5000, 4000, 3000, 2000, 1500, 1000, 500],
    '100 pb': [1500, 1000, 900, 800, 700, 600, 500, 400, 300, 200, 100],
    '50 pb': [1000, 900, 800, 700, 600, 500, 400, 350, 300, 250, 200, 150, 100, 50]
  };

  /* Puntos de corte de ejemplo, CLSI M100. Cambian cada año: la app lo dice
     en pantalla y manda a confirmar con la edición vigente. */
  var CORTES = [
    { id: 'cip', n: 'Ciprofloxacino 5 µg', org: 'Enterobacterales', s: 26, r: 21 },
    { id: 'gen', n: 'Gentamicina 10 µg', org: 'Enterobacterales', s: 15, r: 12 },
    { id: 'fox', n: 'Cefoxitina 30 µg', org: 'Staphylococcus aureus', s: 22, r: 21,
      extra: 'Es el disco que predice resistencia a meticilina: por debajo del corte se informa como MRSA.' },
    { id: 'otro', n: 'Otro antibiótico', org: 'sin interpretación', s: null, r: null }
  ];
  function interpretar(mm, ab) {
    if (!ab || ab.s === null) return null;
    return mm >= ab.s ? 's' : mm <= ab.r ? 'r' : 'i';
  }

  /* Dibuja el apareamiento como lo vería alguien en papel. */
  function alinear(a, b, res) {
    if (!res) return null;
    var br = b.split('').reverse().join(''), s = res.s;
    var ini = Math.min(0, s), fin = Math.max(a.length, br.length + s);
    var l1 = '', l2 = '', l3 = '';
    for (var i = ini; i < fin; i++) {
      var ca = i >= 0 && i < a.length ? a[i] : ' ';
      var j = i - s, cb = j >= 0 && j < br.length ? br[j] : ' ';
      l1 += ca; l3 += cb;
      l2 += (ca !== ' ' && cb !== ' ' && comp(ca) === cb) ? '|' : ' ';
    }
    return { arriba: "5'-" + l1 + "-3'", medio: '   ' + l2, abajo: "3'-" + l3 + "-5'" };
  }

  window.HERR = {
    CORTES: CORTES, interpretar: interpretar, alinear: alinear,
    ENZIMAS: ENZIMAS, ESCALERAS: ESCALERAS,
    digerir: digerir, analizaPrimer: analizaPrimer, dimero: dimero,
    horquilla: horquilla, ajusteGel: ajusteGel, revcomp: revcomp,
    limpiar: limpiar, dgHelice: dgHelice, tmNN: tmNN
  };
})();
