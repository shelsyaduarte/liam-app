/* Contenido de divulgación. Los textos de "Colores de la biotecnología" y
   "Microbiología mínima" vienen de los materiales del propio laboratorio. */

window.COLORES_BIOTEC = [
  { c: 'verde',   n: 'Verde',   t: 'Agricultura y vegetales', hex: '#2F7A3E',
    items: ['Cultivos genéticamente modificados', 'Biofertilizantes', 'Fitomejoramiento y fitorremediación', 'Control biológico de plagas'] },
  { c: 'blanca',  n: 'Blanca',  t: 'Industria', hex: '#8A8F8C',
    items: ['Bioplásticos', 'Enzimas industriales', 'Biocombustibles', 'Procesos limpios y sostenibles'] },
  { c: 'gris',    n: 'Gris',    t: 'Medio ambiente y residuos', hex: '#5C6670',
    items: ['Biorremediación de suelos y agua contaminada', 'Gestión de residuos industriales', 'Tratamiento de agua residual'] },
  { c: 'azul',    n: 'Azul',    t: 'Recursos marinos y acuáticos', hex: '#1F6FA8',
    items: ['Bioprospección en organismos marinos', 'Acuicultura', 'Producción de compuestos bioactivos'] },
  { c: 'roja',    n: 'Roja',    t: 'Medicina y salud humana', hex: '#B32033',
    items: ['Vacunas y antibióticos', 'Terapia génica', 'Células madre', 'Diagnóstico molecular'] },
  { c: 'amarilla',n: 'Amarilla',t: 'Alimentación y nutrición', hex: '#C9A227',
    items: ['Fermentación: yogur, pan, cerveza', 'Biomoléculas', 'Enzimas alimentarias'] },
  { c: 'marron',  n: 'Marrón',  t: 'Veterinaria', hex: '#7A4A2B',
    items: ['Vacunas para animales', 'Terapia génica', 'Mejora genética del ganado', 'Reproducción asistida'] },
  { c: 'dorada',  n: 'Dorada',  t: 'Bioinformática y nanotecnología', hex: '#C08A1E',
    items: ['Inteligencia artificial aplicada a la biología', 'Genómica y transcriptómica', 'Nanomedicina y biosensores'] },
  { c: 'purpura', n: 'Púrpura', t: 'Bioética y legislación', hex: '#6B3FA0',
    items: ['Regulación legal de organismos transgénicos', 'Ética en edición genética y clonación', 'Derechos de acceso a tecnologías biológicas'] },
  { c: 'negra',   n: 'Negra',   t: 'Bioseguridad y bioterrorismo', hex: '#33383D',
    items: ['Control de armas biológicas', 'Seguridad frente a agentes patógenos', 'Contención de organismos peligrosos'] }
];

window.MICRO_MINIMA = {
  titulo: 'Microbiología mínima',
  subtitulo: 'Material de divulgación del laboratorio, para ferias de ciencia y visitas escolares',
  credito: 'Dr. Virgilio Bocanegra García · Laboratorio Interacción Ambiente-Microorganismo',
  tarjetas: [
    { p: '¿Qué es la microbiología?',
      r: 'Es la rama de la biología que estudia a los seres vivos que no se pueden ver a simple vista: los microbios.', icono: 'microscopio' },
    { p: '¿Qué son los microbios?',
      r: 'Seres vivos invisibles sin la ayuda de instrumentos como el microscopio. Pueden ser bacterias, virus, hongos, algas o parásitos.', icono: 'bacteria' },
    { p: '¿Dónde viven?',
      r: 'En todos los ecosistemas de la Tierra: en el agua, en el aire y en el suelo.', icono: 'mundo' },
    { p: '¿Qué hacen?',
      r: 'Son importantes para el balance de oxígeno, la fotosíntesis y el reciclado de la materia orgánica. Algunos causan enfermedades y se llaman microbios patógenos.', icono: 'hoja' },
    { p: '¿Cómo se estudian?',
      r: 'Se aíslan del ambiente, se cultivan en el laboratorio y se observan al microscopio. En este laboratorio estudiamos cómo se distribuyen en nuestro ambiente.', icono: 'placa' },
    { p: '¿Cómo me cuido de los patógenos?',
      r: 'Lavándote las manos antes de comer y después de ir al baño, no comiendo en la calle y no manipulando material sucio como agua estancada, tierra o basura.', icono: 'manos' }
  ]
};

window.PCR_EXPLICA = {
  titulo: '¿Qué es la PCR?',
  entrada: 'Con cada ciclo de PCR la cantidad de ADN se duplica. Por eso se pueden detectar microorganismos, virus y alteraciones genéticas aun cuando están en cantidades muy pequeñas.',
  ingredientes: [
    { n: 'ADN molde', d: 'El fragmento que se quiere copiar. Basta con unas cuantas moléculas.', color: '#1F6FA8' },
    { n: 'Cebadores', d: 'Dos secuencias cortas que marcan dónde empieza y dónde termina la copia.', color: '#6B3FA0' },
    { n: 'dNTPs', d: 'Las piezas sueltas (A, T, G y C) con las que se construye la cadena nueva.', color: '#C9A227' },
    { n: 'Taq polimerasa', d: 'La enzima que copia. Viene de una bacteria de aguas termales, por eso aguanta el calor.', color: '#D1711F' },
    { n: 'Amortiguador y MgCl₂', d: 'Dan el pH y el magnesio que la enzima necesita para trabajar.', color: '#1E7A5A' }
  ],
  etapas: [
    { n: 'Desnaturalización', t: '94–95 °C', d: 'El calor separa la doble hélice en dos cadenas sencillas.' },
    { n: 'Alineamiento', t: '50–65 °C', d: 'Al bajar la temperatura, los cebadores se pegan a su secuencia complementaria.' },
    { n: 'Extensión', t: '72 °C', d: 'La Taq polimerasa agrega nucleótidos y completa la cadena nueva.' }
  ],
  cierre: 'Treinta ciclos a partir de una sola molécula dan más de mil millones de copias. Eso es lo que hace visible lo que antes no se podía detectar.'
};

window.CONCENTRACION = [
  { n: 'Molaridad (M)', f: 'M = n soluto / L solución', d: 'Moles de soluto por litro de disolución. Desde 1997 la IUPAC prefiere llamarla concentración de cantidad de sustancia.' },
  { n: 'Molalidad (m)', f: 'm = n soluto / kg disolvente', d: 'No cambia con la temperatura, porque no depende del volumen.' },
  { n: 'Normalidad (N)', f: 'N = equivalentes / L solución', d: 'Equivalentes químicos por litro. Se usa en titulaciones.' },
  { n: 'Porcentaje masa (% m/m)', f: '% = (m soluto / m solución) × 100', d: 'Gramos de soluto por cada 100 g de disolución.' },
  { n: 'Porcentaje masa-volumen (% m/v)', f: '% = (g soluto / mL solución) × 100', d: 'Es la forma común de expresar agar al 1 % o NaCl al 0.85 %.' },
  { n: 'Porcentaje volumen (% v/v)', f: '% = (V soluto / V solución) × 100', d: 'Alcohol al 70 %, glicerol al 50 %.' },
  { n: 'Fracción molar (X)', f: 'X = n soluto / n totales', d: 'Proporción de moles respecto al total de la mezcla.' },
  { n: 'Partes por millón (ppm)', f: 'ppm = mg soluto / L solución', d: 'Equivale a mg/kg. Se usa para trazas en agua y suelo.' }
];

window.PICTOGRAMAS = [
  { id: 'salud',     n: 'Peligro para la salud', d: 'Carcinógenos, mutágenos, tóxicos para la reproducción. Ejemplo: bromuro de etidio.' },
  { id: 'toxico',    n: 'Toxicidad aguda',       d: 'Mortal o tóxico por ingestión, contacto o inhalación. Ejemplo: azida de sodio.' },
  { id: 'irritante', n: 'Irritante',             d: 'Irrita piel, ojos o vías respiratorias. Ejemplo: polvos de medios selectivos.' },
  { id: 'corrosivo', n: 'Corrosión',             d: 'Quema piel y metales. Ejemplo: NaOH y HCl concentrados.' },
  { id: 'comburente',n: 'Comburente',            d: 'Aviva el fuego. Ejemplo: persulfato de amonio.' },
  { id: 'inflamable',n: 'Inflamable',            d: 'Arde con facilidad. Ejemplo: etanol, isopropanol, metanol.' },
  { id: 'explosivo', n: 'Explosivo',             d: 'Riesgo de explosión por choque o calor.' },
  { id: 'gas',       n: 'Gas a presión',         d: 'Cilindros: sujétalos siempre con cadena.' },
  { id: 'ambiente',  n: 'Peligro ambiental',     d: 'Tóxico para organismos acuáticos. No va al drenaje.' }
];

window.SABIAS_QUE = [
  'Una sola molécula de ADN copiada 30 veces en PCR se convierte en más de mil millones.',
  'El agar que sostiene a las bacterias sale de un alga roja, y casi ningún microorganismo puede degradarlo.',
  'La Taq polimerasa viene de Thermus aquaticus, una bacteria aislada de las aguas termales de Yellowstone.',
  'El 0.5 de McFarland equivale a unas 150 millones de bacterias por mililitro, y aun así apenas se ve turbio.',
  'En el agar TCBS, Vibrio cholerae fermenta sacarosa y sale amarillo; V. vulnificus no la fermenta y queda verde.',
  'La tinción de Gram es de 1884 y sigue siendo la primera prueba que se hace a una bacteria desconocida.',
  'El cuerpo humano tiene aproximadamente tantas células bacterianas como células propias.',
  'El gen 16S rRNA se usa para identificar bacterias porque combina regiones que nunca cambian con regiones que cambian mucho.'
];
