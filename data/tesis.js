/* Tesis del Laboratorio de Interacción Ambiente-Microorganismo.
   Las tesis de maestría concluidas están tomadas de la página oficial del laboratorio
   en el CBG-IPN (consultada el 21 de diciembre de 2026).
   Para agregar una tesis nueva, copia un bloque y cámbialo. estado: 'curso' o 'concluida'. */

window.LAB = {
  nombre: 'Laboratorio de Interacción Ambiente-Microorganismo',
  siglas: 'LIAM',
  centro: 'Centro de Biotecnología Genómica',
  institucion: 'Instituto Politécnico Nacional',
  sede: 'Reynosa, Tamaulipas',
  responsable: 'Dr. Virgilio Bocanegra García',
  url: 'https://www.cbg.ipn.mx/conocemos/laboratorios/interacci%C3%B3n-ambiente-microorganismo.html',
  equipo: [
    { nombre: 'Dr. Virgilio Bocanegra García', cargo: 'Profesor titular · SNII III', correo: 'vbocanegra@ipn.mx', ext: '87755' },
    { nombre: 'Dra. María Antonia Cruz Hernández', cargo: 'Profesora asociada', correo: 'macruzh@ipn.mx', ext: '87717' },
    { nombre: 'M.S.A. Silvia Susana Fernández Dávila', cargo: 'Técnica investigadora', correo: 'sfernandezd@ipn.mx', ext: '87741' }
  ],
  lineas: [
    'Biotecnología ambiental y manejo sustentable de recursos',
    'Biotecnología médica y farmacéutica',
    'Biotecnología estructural y computacional'
  ],
  temas: [
    'Microbiología médica diagnóstica',
    'Diagnóstico molecular',
    'Detección de resistencia a antimicrobianos',
    'Biorremediación',
    'Nichos microbianos: suelos, aguas y alimentos',
    'Genómica microbiana funcional'
  ],
  organismos: ['Mycobacterium tuberculosis', 'Bacterias ESKAPE', 'Escherichia coli', 'Vibrio sp.', 'Pseudomonas', 'Burkholderia', 'Stenotrophomonas', 'Acinetobacter', 'Bacillus', 'Azospirillum', 'Microbacterium', 'Sphingobium', 'Amibas de vida libre', 'Cryptococcus', 'Dermatofitos', 'Aspergillus, Penicillium y Trichoderma'],
  servicios: [
    'Detección de organismos genéticamente modificados en vegetales y alimentos',
    'Perfil de poblaciones microbianas en suelos agrícolas, agua, lixiviados y biofertilizantes',
    'Diagnóstico molecular de agentes infecciosos',
    'Cultivo y antibiograma de bacterias y hongos de interés clínico y veterinario',
    'Análisis fisicoquímico de suelos y aguas'
  ],
  cursos: [
    'Técnicas esenciales de Biología Molecular',
    'Detección molecular de GMOs en alimentos',
    'Introducción a la microbiología diagnóstica'
  ],
  estancias: {
    texto: 'El laboratorio recibe tesis de licenciatura, veranos de investigación, servicio social, prácticas profesionales y estancias cortas de 3 a 4 semanas. No se necesita experiencia previa.',
    url: 'https://forms.gle/PnEGGXuL36Z9yFy86'
  }
};

window.TESIS = [
  { titulo: 'Rastreo molecular y genómico de genes crípticos relacionados a resistencia extrema a antibióticos en cepas ESKAPE de origen hospitalario',
    autor: 'Q.F.B. Eleazar López Pecina', grado: 'Maestría', anio: 2024, estado: 'concluida',
    tema: ['ESKAPE', 'Resistencia antimicrobiana', 'Genómica'] },

  { titulo: 'Análisis molecular y caracterización de la multirresistencia de bacterias del grupo ESKAPE aisladas a partir de muestras clínicas',
    autor: 'I.B.T. Luis Daniel Rodríguez Sosa', grado: 'Maestría', anio: 2023, estado: 'concluida',
    tema: ['ESKAPE', 'Resistencia antimicrobiana', 'Clínica'] },

  { titulo: 'Análisis molecular y caracterización bioinformática del resistoma de bacterias del grupo ESKAPE aisladas a partir de descargas de aguas residuales de zonas hospitalarias',
    autor: 'I.B.T. Gloria Dhení Guaní Sánchez', grado: 'Maestría', anio: 2022, estado: 'concluida',
    tema: ['ESKAPE', 'Agua residual', 'Bioinformática'] },

  { titulo: 'Caracterización molecular de la virulencia y resistencia a antimicrobianos de un biobanco de cepas de Klebsiella sp. del noreste de Tamaulipas',
    autor: 'Biól. Iván Guadalupe Aguirre Colunga', grado: 'Maestría', anio: 2022, estado: 'concluida',
    tema: ['Klebsiella', 'Resistencia antimicrobiana', 'Virulencia'] },

  { titulo: 'Detección molecular del SARS-CoV-2 en aguas de ecosistemas superficiales y residuales mediante análisis molecular',
    autor: 'Q.F.B. Irving Jecsan Olivares Martínez', grado: 'Maestría', anio: 2022, estado: 'concluida',
    tema: ['Agua residual', 'Diagnóstico molecular', 'Vigilancia'] },

  { titulo: 'Metagenómica comparativa para la detección de genes funcionales asociados a patogenicidad y virulencia en infecciones bacterianas de pie diabético',
    autor: 'Q.F.B. Myriam Elizabeth Ramírez Martínez', grado: 'Maestría', anio: 2021, estado: 'concluida',
    tema: ['Metagenómica', 'Pie diabético', 'Virulencia'] },

  { titulo: 'Cuantificación de metabolitos secundarios y análisis de la expresión del gen PAL en Iostephane heterophylla de dos regiones de México',
    autor: 'Q.F.B. Diana Victoria Navarrete Carriola', grado: 'Maestría', anio: 2021, estado: 'concluida',
    tema: ['Expresión génica', 'Productos naturales'] },

  { titulo: 'Detección de secuencias genéticas residuales de vegetales transgénicos en el ambiente y su efecto sobre las poblaciones microbianas nativas',
    autor: 'Q.F.B. Rubí Nohemí Neira Partida', grado: 'Maestría', anio: 2021, estado: 'concluida',
    tema: ['GMO', 'Suelo', 'Ecología microbiana'] },

  { titulo: 'Identificación y caracterización del sistema CRISPR-Cas en Staphylococcus aureus y su asociación a elementos genéticos móviles relacionados a patogenicidad',
    autor: 'Q.B.P. Erick Adrián Cruz López', grado: 'Maestría', anio: 2020, estado: 'concluida',
    tema: ['Staphylococcus aureus', 'CRISPR-Cas', 'Genómica'] },

  { titulo: 'Detección molecular y prevalencia de bacterias de alto riesgo en infecciones de pie diabético',
    autor: 'Q.B.P. David Dorantes Palma', grado: 'Maestría', anio: 2019, estado: 'concluida',
    tema: ['Pie diabético', 'Diagnóstico molecular'] },

  { titulo: 'Determinación de la frecuencia de especies del género Mycobacterium en muestras ambientales del noreste de Tamaulipas',
    autor: 'Biól. Ana Carolina Anzures Mendoza', grado: 'Maestría', anio: 2019, estado: 'concluida',
    tema: ['Mycobacterium', 'Muestras ambientales'] }
];

window.PROTOCOLOS_POR_TEMA = {
  'Vibrio': ['medios', 'estria', 'gram', 'adn-wizard', 'pcr'],
  'ESKAPE': ['kirby-bauer', 'blee', 'adn-wizard', 'pcr', 'identificacion-16s'],
  'Resistencia antimicrobiana': ['kirby-bauer', 'blee', 'pcr'],
  'Agua residual': ['ufc', 'medios', 'adn-wizard', 'pcr'],
  'Genómica': ['adn-wizard', 'cuantificacion', 'identificacion-16s'],
  'Metagenómica': ['adn-wizard', 'cuantificacion'],
  'Diagnóstico molecular': ['adn-hervido', 'pcr', 'electroforesis'],
  'Mycobacterium': ['ziehl', 'campana', 'adn-wizard'],
  'Staphylococcus aureus': ['gram', 'kirby-bauer', 'adn-wizard'],
  'Klebsiella': ['kirby-bauer', 'blee', 'adn-wizard'],
  'Pie diabético': ['medios', 'gram', 'adn-wizard', 'pcr'],
  'Inocuidad alimentaria': ['medios', 'ufc', 'estria'],
  'Suelo': ['ufc', 'medios', 'adn-wizard'],
  'Ecología microbiana': ['ufc', 'identificacion-16s'],
  'GMO': ['pcr', 'electroforesis'],
  'Bioinformática': ['identificacion-16s'],
  'Virulencia': ['pcr', 'electroforesis'],
  'Clínica': ['gram', 'kirby-bauer'],
  'Vigilancia': ['ufc', 'pcr'],
  'CRISPR-Cas': ['adn-wizard', 'pcr'],
  'Expresión génica': ['cuantificacion', 'pcr'],
  'Productos naturales': ['kirby-bauer'],
  'Muestras ambientales': ['ufc', 'medios', 'ziehl']
};
