/* Medios de cultivo. Los gramos por litro cambian entre marcas:
   la etiqueta del frasco manda siempre sobre esta tabla. */

window.MEDIOS = [
  { n: 'Agar nutritivo',            gL: 23,  ph: '6.8 ± 0.2', auto: true,  tipo: 'general',
    uso: 'Cultivo de bacterias poco exigentes y conservación de trabajo.' },
  { n: 'Caldo nutritivo',           gL: 8,   ph: '6.9 ± 0.2', auto: true,  tipo: 'general',
    uso: 'Crecimiento en medio líquido e inóculos.' },
  { n: 'Agar soya tripticaseína (TSA)', gL: 40, ph: '7.3 ± 0.2', auto: true, tipo: 'general',
    uso: 'Medio de uso general y recuento en placa; base para agar sangre.' },
  { n: 'Caldo soya tripticaseína (TSB)', gL: 30, ph: '7.3 ± 0.2', auto: true, tipo: 'general',
    uso: 'Enriquecimiento y preparación de inóculos.' },
  { n: 'Caldo LB (Miller)',         gL: 25,  ph: '7.0 ± 0.2', auto: true,  tipo: 'general',
    uso: 'E. coli de trabajo molecular. Para agar, agrega 15 g/L de agar.' },
  { n: 'Caldo infusión cerebro-corazón (BHI)', gL: 37, ph: '7.4 ± 0.2', auto: true, tipo: 'enriquecido',
    uso: 'Microorganismos exigentes; hemocultivos. En agar, 52 g/L.' },
  { n: 'Agar Mueller-Hinton',       gL: 38,  ph: '7.3 ± 0.1', auto: true,  tipo: 'prueba',
    uso: 'Antibiograma por difusión en disco. Vaciar a 4 mm exactos de profundidad.' },
  { n: 'Caldo Mueller-Hinton',      gL: 21,  ph: '7.3 ± 0.1', auto: true,  tipo: 'prueba',
    uso: 'Concentración mínima inhibitoria por microdilución.' },
  { n: 'Agar MacConkey',            gL: 50,  ph: '7.1 ± 0.2', auto: true,  tipo: 'selectivo',
    uso: 'Enterobacterias. Diferencia fermentadoras de lactosa, que se ven rosas.' },
  { n: 'Agar EMB (Levine)',         gL: 36,  ph: '7.1 ± 0.2', auto: true,  tipo: 'selectivo',
    uso: 'E. coli muestra brillo verde metálico.' },
  { n: 'Agar TCBS',                 gL: 89,  ph: '8.6 ± 0.2', auto: false, tipo: 'selectivo',
    uso: 'Vibrio. V. cholerae fermenta sacarosa y da colonias amarillas; V. parahaemolyticus y V. vulnificus quedan verdes.',
    aviso: 'No se esteriliza en autoclave: sólo se calienta hasta ebullición y se vacía.' },
  { n: 'Agua peptonada alcalina',   gL: 20,  ph: '8.5 ± 0.2', auto: true,  tipo: 'enriquecido',
    uso: 'Enriquecimiento de Vibrio a partir de agua y productos del mar. Incubar 6–8 h y resembrar en TCBS.' },
  { n: 'Agar sal y manitol',        gL: 111, ph: '7.4 ± 0.2', auto: true,  tipo: 'selectivo',
    uso: 'Staphylococcus. S. aureus fermenta manitol y vira el medio a amarillo.' },
  { n: 'Agar Baird-Parker',         gL: 60,  ph: '7.0 ± 0.2', auto: true,  tipo: 'selectivo',
    uso: 'Recuento de S. aureus. Agregar 50 mL/L de emulsión de yema de huevo con telurito a 45–50 °C.' },
  { n: 'Agar XLD',                  gL: 55,  ph: '7.4 ± 0.2', auto: false, tipo: 'selectivo',
    uso: 'Salmonella y Shigella.',
    aviso: 'No se esteriliza en autoclave ni se sobrecalienta.' },
  { n: 'Agar cetrimida',            gL: 46.7, ph: '7.2 ± 0.2', auto: true, tipo: 'selectivo',
    uso: 'Pseudomonas aeruginosa. Agregar 10 mL/L de glicerol antes de esterilizar.' },
  { n: 'Agar Sabouraud dextrosa',   gL: 65,  ph: '5.6 ± 0.2', auto: true,  tipo: 'hongos',
    uso: 'Levaduras y hongos filamentosos; el pH ácido frena a las bacterias.' },
  { n: 'Agar papa dextrosa (PDA)',  gL: 39,  ph: '5.6 ± 0.2', auto: true,  tipo: 'hongos',
    uso: 'Hongos ambientales: Aspergillus, Penicillium, Trichoderma.' },
  { n: 'Agar base sangre',          gL: 40,  ph: '7.3 ± 0.2', auto: true,  tipo: 'enriquecido',
    uso: 'Agregar 5 % de sangre desfibrinada a 45–50 °C. Permite leer patrones de hemólisis.' }
];

window.TABLA_RPBI = {
  titulo: 'Clasificación de residuos (NOM-087-ECOL-SSA1-2002)',
  columnas: ['Residuo', 'Recipiente', 'Color'],
  filas: [
    ['Cultivos y cepas de agentes infecciosos', 'Bolsa de polietileno', 'Roja'],
    ['Material con sangre o líquidos corporales', 'Bolsa de polietileno', 'Roja'],
    ['Sangre líquida y derivados', 'Recipiente hermético', 'Rojo'],
    ['Tejidos, órganos y partes del cuerpo', 'Bolsa de polietileno', 'Amarilla'],
    ['Líquidos patológicos', 'Recipiente hermético', 'Amarillo'],
    ['Objetos punzocortantes', 'Recipiente rígido de polipropileno', 'Rojo']
  ],
  nota: 'Los cultivos se inactivan en autoclave antes de entregarse. Los residuos químicos, incluido el bromuro de etidio, siguen otra ruta.'
};
