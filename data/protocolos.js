/* Protocolos del Laboratorio de Interacción Ambiente-Microorganismo (LIAM), CBG-IPN.
   Cada paso puede llevar: seg = temporizador en segundos, aviso = nota de seguridad,
   v = variante a la que pertenece (null = común a todas).
   Edita este archivo para agregar o corregir protocolos: no hace falta programar nada más. */

window.PROTOCOLOS = [

/* ───────────────────────────── BIOLOGÍA MOLECULAR ───────────────────────────── */
{
  id: 'adn-wizard',
  titulo: 'Extracción de ADN genómico con Wizard',
  subtitulo: 'Promega A1120 · bacterias Gram positivas y Gram negativas',
  area: 'molecular', icono: 'tubo', duracion: '2 h', nivel: 'NBS-2',
  resumen: 'Lisis con Nuclei Lysis Solution, digestión con RNasa, precipitación salina de proteínas y precipitación del ADN con isopropanol. Rinde ADN de alto peso molecular apto para PCR y secuenciación.',
  variantes: [
    { id: 'gramneg', nombre: 'Gram negativas', nota: 'E. coli, Klebsiella, Pseudomonas, Vibrio, Acinetobacter.' },
    { id: 'grampos', nombre: 'Gram positivas', nota: 'Staphylococcus, Bacillus, Enterococcus. Requiere lisozima o lisostafina.' }
  ],
  materiales: [
    'Cultivo de 18–24 h en caldo (1 mL)',
    'Kit Wizard: Nuclei Lysis Solution, Protein Precipitation Solution, DNA Rehydration Solution, RNasa A',
    'Isopropanol y etanol al 70 %, a temperatura ambiente',
    'Tubos de microcentrífuga de 1.5 mL, puntas con filtro',
    'Baños a 37 °C, 65 °C y 80 °C; microcentrífuga; vórtex; hielo',
    'Sólo Gram positivas: EDTA 50 mM pH 8.0, lisozima 10 mg/mL, lisostafina 10 mg/mL'
  ],
  seguridad: [
    'Trabaja el cultivo dentro de la campana de bioseguridad.',
    'El isopropanol y el etanol son inflamables: lejos del mechero.',
    'Descarta puntas y tubos con cultivo en la bolsa roja de RPBI, previa inactivación.'
  ],
  pasos: [
    { t: 'Sembrar el cultivo', d: 'Pasa 1 mL de cultivo de toda la noche a un tubo de 1.5 mL.', icono: 'tubo' },
    { t: 'Sedimentar las células', d: 'Centrifuga 2 min a 13 000–16 000 × g y descarta el sobrenadante.', seg: 120, icono: 'centrifuga' },
    { t: 'Resuspender en EDTA', d: 'Resuspende el botón en 480 µL de EDTA 50 mM.', icono: 'gota', v: 'grampos' },
    { t: 'Agregar enzimas líticas', d: 'Añade lisozima o lisostafina hasta 120 µL totales y mezcla con suavidad. Para algunas cepas de Staphylococcus: 60 µL de cada una.', icono: 'gota', v: 'grampos' },
    { t: 'Incubar y sedimentar', d: 'Incuba 30–60 min a 37 °C. Centrifuga 2 min a 13 000–16 000 × g y retira el sobrenadante.', seg: 1800, icono: 'incubadora', v: 'grampos' },
    { t: 'Lisar las células', d: 'Agrega 600 µL de Nuclei Lysis Solution y resuspende pipeteando con suavidad, sin hacer espuma.', icono: 'gota' },
    { t: 'Choque térmico', d: 'Incuba 5 min a 80 °C y deja enfriar a temperatura ambiente.', seg: 300, icono: 'calor' },
    { t: 'Digerir el ARN', d: 'Añade 3 µL de solución de RNasa e invierte el tubo de 2 a 5 veces.', icono: 'gota' },
    { t: 'Incubar con RNasa', d: 'Incuba 15–60 min a 37 °C y deja enfriar a temperatura ambiente antes de seguir.', seg: 900, icono: 'incubadora' },
    { t: 'Precipitar las proteínas', d: 'Agrega 200 µL de Protein Precipitation Solution y agita en vórtex a velocidad alta durante 20 s.', seg: 20, icono: 'vortex' },
    { t: 'Enfriar en hielo', d: 'Mantén el tubo 5 min en hielo.', seg: 300, icono: 'hielo' },
    { t: 'Separar las proteínas', d: 'Centrifuga 3 min a 13 000–16 000 × g. Debe quedar un botón blanco compacto de proteína.', seg: 180, icono: 'centrifuga' },
    { t: 'Recuperar el ADN', d: 'Pasa el sobrenadante a un tubo limpio con 600 µL de isopropanol. No arrastres el botón de proteína.', icono: 'pipeta', aviso: 'Si arrastras proteína, la relación 260/280 baja y la PCR puede inhibirse.' },
    { t: 'Precipitar el ADN', d: 'Mezcla por inversión hasta ver las hebras de ADN como hilos blancos.', icono: 'adn' },
    { t: 'Sedimentar el ADN', d: 'Centrifuga 2 min a 13 000–16 000 × g.', seg: 120, icono: 'centrifuga' },
    { t: 'Lavar con etanol', d: 'Decanta, escurre el tubo sobre papel absorbente, añade 600 µL de etanol al 70 % e invierte varias veces.', icono: 'gota' },
    { t: 'Retirar el etanol', d: 'Centrifuga 2 min a 13 000–16 000 × g y aspira todo el etanol con puntas finas.', seg: 120, icono: 'centrifuga' },
    { t: 'Secar el botón', d: 'Escurre el tubo y deja secar al aire de 10 a 15 min.', seg: 900, icono: 'reloj', aviso: 'Si el botón se seca de más cuesta rehidratarlo.' },
    { t: 'Rehidratar', d: 'Agrega 100 µL de DNA Rehydration Solution e incuba 1 h a 65 °C mezclando de vez en cuando, o toda la noche a 4 °C.', seg: 3600, icono: 'calor' },
    { t: 'Guardar', d: 'Conserva el ADN a 2–8 °C. Para guardarlo por meses, a −20 °C en alícuotas.', icono: 'frio' }
  ],
  notas: [
    'Rendimiento típico: 20 µg desde 1 mL de cultivo de E. coli; 6–13 µg en Staphylococcus.',
    'Verifica la calidad en gel al 0.8 % y por espectrofotometría antes de usar el ADN en secuenciación.'
  ],
  fuente: { texto: 'Promega, Wizard Genomic DNA Purification Kit, Manual técnico TM050', url: 'https://www.promega.com/resources/protocols/technical-manuals/0/wizard-genomic-dna-purification-kit-protocol/' }
},

{
  id: 'adn-hervido',
  titulo: 'Extracción rápida de ADN por choque térmico',
  subtitulo: 'Lisis por ebullición para tamizaje por PCR',
  area: 'molecular', icono: 'calor', duracion: '25 min', nivel: 'NBS-2',
  resumen: 'Método económico para obtener molde de PCR cuando hay que procesar muchas colonias. No sirve para secuenciación ni para almacenar ADN.',
  materiales: ['Colonias aisladas de 18–24 h', 'Agua libre de nucleasas', 'Bloque seco o baño a 95–100 °C', 'Microcentrífuga', 'Hielo'],
  seguridad: ['Usa tapas con seguro o gradilla con tapa: los tubos pueden abrirse al calentarse.'],
  pasos: [
    { t: 'Suspender las colonias', d: 'Toma 3–5 colonias frescas y suspéndelas en 200–500 µL de agua libre de nucleasas.', icono: 'asa' },
    { t: 'Homogeneizar', d: 'Agita en vórtex 15 s hasta tener una suspensión turbia sin grumos.', seg: 15, icono: 'vortex' },
    { t: 'Hervir', d: 'Calienta 10 min a 95–100 °C.', seg: 600, icono: 'calor' },
    { t: 'Choque de frío', d: 'Pasa el tubo a hielo 5 min.', seg: 300, icono: 'hielo' },
    { t: 'Clarificar', d: 'Centrifuga 5 min a 13 000 × g.', seg: 300, icono: 'centrifuga' },
    { t: 'Recuperar el molde', d: 'Toma el sobrenadante sin tocar el sedimento. Usa 1–2 µL por reacción de PCR.', icono: 'pipeta', aviso: 'Guárdalo a −20 °C y úsalo pronto: el ADN se degrada.' }
  ],
  notas: ['Si la PCR falla, diluye el molde 1:10: los restos celulares inhiben a la polimerasa.'],
  fuente: { texto: 'Método de lisis térmica de uso común en microbiología diagnóstica', url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC88998/' }
},

{
  id: 'cuantificacion',
  titulo: 'Cuantificación de ácidos nucleicos',
  subtitulo: 'Espectrofotometría A260/A280 (NanoDrop o equivalente)',
  area: 'molecular', icono: 'espectro', duracion: '10 min', nivel: 'NBS-1',
  resumen: 'Mide concentración y pureza. Una unidad de absorbancia a 260 nm con paso de 1 cm equivale a 50 ng/µL de ADN de doble cadena.',
  materiales: ['Espectrofotómetro de microvolumen', 'El mismo amortiguador usado para eluir, como blanco', 'Puntas y papel suave sin pelusa'],
  seguridad: ['Si el ADN se tiñó con bromuro de etidio, maneja todo con guantes y descártalo como residuo químico.'],
  pasos: [
    { t: 'Limpiar los pedestales', d: 'Limpia con agua destilada y papel suave antes de empezar.', icono: 'gota' },
    { t: 'Hacer el blanco', d: 'Usa 1–2 µL del mismo amortiguador de elución, nunca agua si eluiste en Tris o TE.', icono: 'pipeta', aviso: 'Un blanco distinto al diluyente falsea la relación 260/230.' },
    { t: 'Homogeneizar la muestra', d: 'Mezcla con suavidad por pipeteo o con golpecitos; no uses vórtex con ADN genómico largo.', icono: 'tubo' },
    { t: 'Medir', d: 'Carga 1–2 µL y lee. Repite la lectura de la misma muestra para confirmar.', icono: 'espectro' },
    { t: 'Interpretar', d: 'ADN puro: 260/280 ≈ 1.8 y 260/230 entre 2.0 y 2.2. ARN puro: 260/280 ≈ 2.0.', icono: 'lista' },
    { t: 'Registrar', d: 'Anota concentración, relaciones, fecha y clave de la cepa en la bitácora.', icono: 'bitacora' }
  ],
  notas: [
    'Factores: 50 ng/µL por A260 en ADN de doble cadena, 40 ng/µL en ARN, 33 ng/µL en ADN de cadena sencilla y oligos.',
    '260/280 baja indica proteína o fenol. 260/230 baja indica sales, EDTA o carbohidratos.',
    'El espectrofotómetro no distingue ADN íntegro de ADN degradado: confírmalo en gel.'
  ],
  calculadora: 'acidos',
  fuente: { texto: 'Thermo Fisher, T042 Technical Bulletin: 260/280 y 260/230', url: 'https://www.nanodrop.com/wp-content/uploads/2024/09/T042-NanoDrop-Spectrophotometers-Nucleic-Acid-Purity-Ratios.pdf' }
},

{
  id: 'pcr',
  titulo: 'PCR de punto final',
  subtitulo: 'Mezcla maestra, programa y controles',
  area: 'molecular', icono: 'termociclador', duracion: '2–3 h', nivel: 'NBS-1',
  resumen: 'Amplificación de un blanco con cebadores específicos. Las concentraciones son un punto de partida: cada par de cebadores se estandariza.',
  materiales: [
    'Taq ADN polimerasa con su amortiguador 10× y MgCl₂',
    'dNTPs 10 mM, cebadores 10 µM, agua libre de nucleasas',
    'ADN molde, control positivo y control negativo',
    'Puntas con filtro, tubos o tiras de 0.2 mL, gradilla fría'
  ],
  seguridad: [
    'Prepara la mezcla en el área limpia, antes de tocar cualquier ADN molde.',
    'Nunca abras un tubo ya amplificado en el área de preparación: el amplicón contamina el laboratorio por años.'
  ],
  pasos: [
    { t: 'Preparar el área', d: 'Limpia la campana de PCR con hipoclorito al 10 % y alcohol al 70 %; enciende la luz UV 15 min si tu equipo la tiene.', seg: 900, icono: 'campana' },
    { t: 'Descongelar en hielo', d: 'Descongela amortiguador, MgCl₂, dNTPs y cebadores en hielo. La Taq se queda siempre en la gradilla fría.', icono: 'hielo' },
    { t: 'Calcular la mezcla maestra', d: 'Multiplica cada componente por el número de reacciones más 10 % de excedente, contando los controles.', icono: 'calculadora', calc: 'mastermix' },
    { t: 'Armar la mezcla', d: 'Agrega en este orden: agua, amortiguador 1×, MgCl₂ 1.5–2.5 mM, dNTPs 200 µM de cada uno, cebadores 0.2–0.5 µM y 0.5–1.25 U de Taq por reacción.', icono: 'pipeta' },
    { t: 'Repartir', d: 'Mezcla con suavidad, centrifuga unos segundos y reparte el volumen en cada tubo.', icono: 'tubo' },
    { t: 'Agregar el molde', d: 'Fuera del área limpia, añade 1–5 µL de ADN (10–100 ng). Al control negativo ponle agua en lugar de molde.', icono: 'adn', aviso: 'Sin control negativo el resultado no es interpretable.' },
    { t: 'Programar el termociclador', d: 'Desnaturalización inicial 95 °C 3–5 min; 30–35 ciclos de 95 °C 30 s, alineamiento 30 s y 72 °C 1 min por cada kb; extensión final 72 °C 5–10 min; conservación 4 °C.', icono: 'termociclador' },
    { t: 'Elegir la temperatura de alineamiento', d: 'Empieza 5 °C por debajo de la Tm más baja del par de cebadores. Si hay bandas inespecíficas, súbela; si no amplifica, bájala.', icono: 'termometro', calc: 'tm' },
    { t: 'Verificar', d: 'Corre 5 µL del producto en gel de agarosa junto con el marcador de peso molecular.', icono: 'gel' }
  ],
  notas: [
    'Orden de solución de problemas: MgCl₂, temperatura de alineamiento, cantidad de molde, cebadores nuevos.',
    'Un barrido en el carril suele ser exceso de molde o de ciclos.'
  ],
  calculadora: 'mastermix',
  fuente: { texto: 'Promega, PCR Amplification: guía de protocolos', url: 'https://www.promega.com/resources/guides/nucleic-acid-analysis/pcr-amplification/' }
},

{
  id: 'electroforesis',
  titulo: 'Electroforesis en gel de agarosa',
  subtitulo: 'Separación y visualización de productos de PCR',
  area: 'molecular', icono: 'gel', duracion: '1 h', nivel: 'NBS-1',
  resumen: 'El ADN migra hacia el ánodo y se separa por tamaño. El porcentaje de agarosa define el intervalo que se resuelve.',
  materiales: ['Agarosa grado biología molecular', 'Amortiguador TAE o TBE 1×', 'Colorante de carga y marcador de peso molecular', 'Colorante de ADN', 'Cámara, peine y fuente de poder', 'Transiluminador o fotodocumentador'],
  seguridad: [
    'El bromuro de etidio es mutagénico: guantes, área delimitada y residuos separados. Si puedes, usa un colorante de nueva generación.',
    'La luz UV daña ojos y piel: usa la pantalla protectora.',
    'La agarosa fundida hierve de golpe en el microondas: calienta en intervalos cortos y agita.'
  ],
  pasos: [
    { t: 'Elegir el porcentaje', d: 'Fragmentos grandes, gel bajo; fragmentos chicos, gel alto. 1 % resuelve bien de 0.5 a 7 kb.', icono: 'lista', calc: 'gel' },
    { t: 'Pesar y disolver', d: 'Pesa la agarosa y disuélvela en TAE o TBE 1×. Nunca uses agua sola.', icono: 'balanza' },
    { t: 'Fundir', d: 'Calienta en intervalos de 20–30 s agitando entre cada uno, hasta que no queden partículas sin disolver.', icono: 'calor' },
    { t: 'Templar y teñir', d: 'Deja enfriar a unos 55 °C y agrega el colorante de ADN si lo usas en el gel.', seg: 300, icono: 'gota' },
    { t: 'Vaciar el gel', d: 'Vacía en la charola nivelada, coloca el peine y retira las burbujas. Deja solidificar 20–30 min.', seg: 1500, icono: 'placa' },
    { t: 'Cargar', d: 'Cubre el gel con amortiguador 1×, retira el peine y carga el marcador y las muestras con colorante de carga.', icono: 'pipeta' },
    { t: 'Correr', d: 'Aplica 5–8 V por cm entre electrodos. Detén la corrida cuando el frente de azul de bromofenol llegue a dos tercios del gel.', seg: 2400, icono: 'rayo' },
    { t: 'Documentar', d: 'Fotografía el gel con la regla del marcador visible y guarda el archivo con la clave del experimento.', icono: 'camara' }
  ],
  notas: [
    'TBE resuelve mejor fragmentos pequeños; TAE conviene si vas a purificar el ADN del gel.',
    'Si las bandas salen torcidas, revisa que el gel esté nivelado y que el amortiguador no esté agotado.'
  ],
  calculadora: 'gel',
  fuente: { texto: 'Addgene, Protocolo de electroforesis en gel de agarosa', url: 'https://www.addgene.org/protocols/gel-electrophoresis/' }
},

{
  id: 'identificacion-16s',
  titulo: 'Identificación bacteriana por el gen 16S rRNA',
  subtitulo: 'Amplificación, secuenciación Sanger y comparación en bases de datos',
  area: 'molecular', icono: 'adn', duracion: 'Varios días', nivel: 'NBS-2',
  resumen: 'El gen que codifica el ARN ribosomal 16S tiene regiones conservadas para unir cebadores universales y regiones variables que permiten identificar el aislado.',
  materiales: ['ADN genómico puro', 'Cebadores universales 27F y 1492R', 'Reactivos de PCR y de purificación de producto', 'Servicio de secuenciación Sanger'],
  seguridad: ['Maneja los aislados clínicos y ambientales según su nivel de riesgo.'],
  pasos: [
    { t: 'Partir de ADN limpio', d: 'Usa ADN con 260/280 cercano a 1.8. El ADN sucio da electroferogramas ilegibles.', icono: 'espectro' },
    { t: 'Amplificar', d: 'PCR con los cebadores universales 27F (AGAGTTTGATCMTGGCTCAG) y 1492R (TACGGYTACCTTGTTACGACTT). El amplicón mide alrededor de 1500 pb.', icono: 'termociclador', aviso: 'Confirma la secuencia de los cebadores con la referencia antes de mandarlos a sintetizar.' },
    { t: 'Verificar en gel', d: 'Confirma una sola banda cerca de 1500 pb. Varias bandas significan cultivo mixto o condiciones mal ajustadas.', icono: 'gel' },
    { t: 'Purificar', d: 'Limpia el producto con columna o con enzimas antes de secuenciar.', icono: 'tubo' },
    { t: 'Secuenciar', d: 'Manda a secuenciar en ambos sentidos para poder armar una secuencia consenso confiable.', icono: 'adn' },
    { t: 'Editar', d: 'Revisa el electroferograma, recorta los extremos de baja calidad y arma el consenso.', icono: 'computadora' },
    { t: 'Comparar', d: 'Haz BLASTn contra la base de 16S rRNA del NCBI y contrasta con EzBioCloud.', icono: 'lupa' },
    { t: 'Concluir', d: 'Por arriba de 98.7 % de identidad se puede proponer especie; por debajo, reporta sólo el género y apóyate en pruebas bioquímicas.', icono: 'lista' }
  ],
  notas: [
    'El 16S no separa bien especies muy cercanas, como dentro del grupo de Escherichia y Shigella o entre Vibrio emparentados.',
    'Para esos casos usa genes de mantenimiento adicionales o secuenciación del genoma completo.'
  ],
  fuente: { texto: 'NCBI BLAST, base de datos 16S ribosomal RNA', url: 'https://blast.ncbi.nlm.nih.gov/Blast.cgi' }
},

/* ───────────────────────────── MICROBIOLOGÍA ───────────────────────────── */
{
  id: 'medios',
  titulo: 'Preparación de medios de cultivo',
  subtitulo: 'Agares y caldos deshidratados',
  area: 'micro', icono: 'matraz', duracion: '1.5 h', nivel: 'NBS-1',
  resumen: 'El procedimiento es el mismo para casi todos los medios deshidratados; lo que cambia son los gramos por litro, el pH y si el medio se esteriliza o no.',
  materiales: ['Medio deshidratado', 'Agua destilada o desionizada', 'Matraz Erlenmeyer del doble del volumen a preparar', 'Balanza, espátula y probeta', 'Autoclave, cinta testigo', 'Cajas Petri estériles'],
  seguridad: [
    'Los polvos de medios selectivos son irritantes: pésalos con cubrebocas y lejos de corrientes de aire.',
    'No abras la autoclave hasta que la presión baje a cero.',
    'El medio fundido a 90 °C quema: usa guantes de carnaza.'
  ],
  pasos: [
    { t: 'Calcular la cantidad', d: 'Multiplica los gramos por litro de la etiqueta por el volumen que vas a preparar.', icono: 'calculadora', calc: 'medios' },
    { t: 'Pesar', d: 'Pesa el medio sobre papel encerado o en un vaso de precipitados y limpia de inmediato cualquier derrame.', icono: 'balanza' },
    { t: 'Disolver', d: 'Agrega el polvo a unas tres cuartas partes del agua, agita y luego afora al volumen final.', icono: 'matraz' },
    { t: 'Fundir el agar', d: 'Calienta agitando con frecuencia hasta que hierva un minuto y la solución quede clara, sin grumos.', seg: 60, icono: 'calor', aviso: 'Si quedan grumos el agar no gelifica parejo.' },
    { t: 'Ajustar el pH', d: 'Comprueba el pH si la ficha lo indica y ajústalo con NaOH o HCl 1 N antes de esterilizar.', icono: 'ph' },
    { t: 'Esterilizar', d: 'Tapa, marca con cinta testigo y esteriliza 15 min a 121 °C.', seg: 900, icono: 'autoclave', aviso: 'TCBS y XLD no se esterilizan en autoclave: sólo se calientan hasta ebullición.' },
    { t: 'Templar', d: 'Deja enfriar a 45–50 °C. A esa temperatura puedes sostener el matraz contra el antebrazo.', icono: 'termometro' },
    { t: 'Agregar suplementos', d: 'Añade a 45–50 °C lo que no resiste el calor: antibióticos, sangre, yema de huevo o telurito.', icono: 'gota' },
    { t: 'Vaciar', d: 'Vacía 20–25 mL por caja de 90 mm junto al mechero o en la campana. Para antibiograma, 4 mm de profundidad exactos.', icono: 'placa' },
    { t: 'Secar', d: 'Deja solidificar, seca las cajas entreabiertas 15 min y voltéalas.', seg: 900, icono: 'reloj' },
    { t: 'Controlar la calidad', d: 'Incuba una o dos cajas sin sembrar durante 24 h a 35 °C: no debe crecer nada. Guarda el resto a 2–8 °C en bolsa cerrada.', icono: 'incubadora' }
  ],
  notas: [
    'Rotula cada lote con el medio, la fecha y tus iniciales.',
    'Los gramos por litro cambian entre marcas: manda siempre la etiqueta del frasco.'
  ],
  calculadora: 'medios',
  tabla: 'medios',
  fuente: { texto: 'Fichas técnicas Merck Millipore de medios de cultivo', url: 'https://www.merckmillipore.com/microbiology' }
},

{
  id: 'estria',
  titulo: 'Aislamiento por estría cruzada',
  subtitulo: 'Obtención de colonias aisladas',
  area: 'micro', icono: 'asa', duracion: '15 min + incubación', nivel: 'NBS-2',
  resumen: 'Diluir el inóculo sobre la superficie del agar en cuatro cuadrantes hasta obtener colonias separadas, que son la base de cualquier identificación.',
  materiales: ['Caja con el medio adecuado, a temperatura ambiente', 'Asa bacteriológica o asa desechable', 'Mechero o campana', 'Incubadora'],
  seguridad: ['Flamear el asa con cultivo genera aerosoles: deja que enfríe y evita tronar el asa húmeda.'],
  pasos: [
    { t: 'Rotular', d: 'Marca el fondo de la caja con la clave de la muestra, el medio y la fecha. Nunca la tapa.', icono: 'bitacora' },
    { t: 'Esterilizar el asa', d: 'Flaméala al rojo vivo y deja que enfríe de 10 a 15 s, o toca una zona del agar sin inóculo.', icono: 'mechero' },
    { t: 'Primer cuadrante', d: 'Toma la muestra y haz estrías apretadas sobre la cuarta parte de la caja.', icono: 'placa' },
    { t: 'Segundo cuadrante', d: 'Esteriliza el asa, gira la caja un cuarto de vuelta y arrastra tres o cuatro veces desde el borde del primer cuadrante.', icono: 'placa' },
    { t: 'Tercero y cuarto', d: 'Repite el paso anterior dos veces más, esterilizando el asa cada vez.', icono: 'placa' },
    { t: 'Incubar', d: 'Incuba invertida a 35 ± 2 °C de 18 a 24 h, salvo que el microorganismo pida otra cosa.', icono: 'incubadora' },
    { t: 'Leer', d: 'Describe forma, borde, elevación, color y tamaño de las colonias en el último cuadrante.', icono: 'lupa' }
  ],
  notas: ['Si no hay colonias aisladas en el cuarto cuadrante, el inóculo era muy abundante o no esterilizaste bien el asa.'],
  fuente: { texto: 'ASM, Técnica de estría para aislamiento', url: 'https://asm.org/protocols/streak-plate-protocols' }
},

{
  id: 'ufc',
  titulo: 'Diluciones seriadas y recuento en placa',
  subtitulo: 'Unidades formadoras de colonia por mililitro o por gramo',
  area: 'micro', icono: 'tubos', duracion: '1 h + incubación', nivel: 'NBS-2',
  resumen: 'Diluir diez veces en cada paso hasta llegar a una densidad contable, sembrar y multiplicar por el inverso de la dilución.',
  materiales: ['Tubos con 9 mL de diluyente estéril', 'Muestra homogeneizada', 'Micropipeta y puntas estériles', 'Cajas con medio, asa de Drigalski'],
  seguridad: ['Homogeneiza con la tapa puesta y espera unos segundos antes de abrir para que bajen los aerosoles.'],
  pasos: [
    { t: 'Homogeneizar', d: 'Agita la muestra 25 veces en arco de 30 cm o pásala por el homogeneizador de paletas.', icono: 'matraz' },
    { t: 'Primera dilución', d: 'Pasa 1 mL de muestra a 9 mL de diluyente: eso es 10⁻¹. Cambia la punta en cada paso.', icono: 'pipeta' },
    { t: 'Seguir diluyendo', d: 'Repite hasta la dilución que esperes contable. En agua residual suele irse hasta 10⁻⁶.', icono: 'tubos' },
    { t: 'Sembrar', d: 'Por extensión, 0.1 mL en la superficie. Por vertido, 1 mL en la caja y encima el agar templado.', icono: 'placa' },
    { t: 'Incubar', d: 'Invertida, a la temperatura y el tiempo que pida el método.', icono: 'incubadora' },
    { t: 'Contar', d: 'Cuenta sólo las cajas con 25 a 250 colonias. Fuera de ese rango el dato no es confiable.', icono: 'lupa', calc: 'ufc' },
    { t: 'Calcular', d: 'UFC por mL = colonias contadas ÷ (volumen sembrado × dilución). Reporta dos cifras significativas.', icono: 'calculadora', calc: 'ufc' }
  ],
  notas: ['Siembra por duplicado cada dilución y promedia antes de multiplicar por el factor.'],
  calculadora: 'ufc',
  fuente: { texto: 'FDA, Bacteriological Analytical Manual, capítulo 3', url: 'https://www.fda.gov/food/laboratory-methods-food/bam-chapter-3-aerobic-plate-count' }
},

{
  id: 'gram',
  titulo: 'Tinción de Gram',
  subtitulo: 'Diferenciación por la pared celular',
  area: 'micro', icono: 'microscopio', duracion: '15 min', nivel: 'NBS-2',
  resumen: 'La pared gruesa de peptidoglicano retiene el complejo cristal violeta-yodo y se ve morada; la pared delgada se decolora y toma la safranina, y se ve rosa.',
  materiales: ['Portaobjetos limpios', 'Cultivo de 18–24 h', 'Cristal violeta, lugol, alcohol-acetona y safranina', 'Microscopio con objetivo de inmersión', 'Cepas control: S. aureus y E. coli'],
  seguridad: ['Los colorantes manchan la ropa y la piel.', 'Fija el frotis sin quemar la muestra y descarta los portaobjetos en el recipiente de punzocortantes.'],
  pasos: [
    { t: 'Hacer el frotis', d: 'Si partes de colonia, pon una gota de solución salina; extiende una capa delgada y deja secar al aire.', icono: 'asa' },
    { t: 'Fijar', d: 'Pasa el portaobjetos tres veces por la flama, con el frotis hacia arriba. Debe quedar tibio, no caliente.', icono: 'mechero' },
    { t: 'Cristal violeta', d: 'Cubre el frotis y deja actuar 1 min. Enjuaga con agua suavemente.', seg: 60, icono: 'gota' },
    { t: 'Lugol', d: 'Cubre 1 min. Es el mordente que fija el colorante dentro de la célula. Enjuaga.', seg: 60, icono: 'gota' },
    { t: 'Decolorar', d: 'Deja caer alcohol-acetona gota a gota de 3 a 15 s, hasta que el escurrido salga casi transparente. Enjuaga de inmediato.', seg: 10, icono: 'reloj', aviso: 'Este es el paso crítico: de más, las Gram positivas se ven negativas.' },
    { t: 'Safranina', d: 'Cubre de 30 s a 1 min y enjuaga.', seg: 45, icono: 'gota' },
    { t: 'Secar y observar', d: 'Seca al aire o con papel absorbente sin tallar. Observa con aceite de inmersión a 100×.', icono: 'microscopio' },
    { t: 'Interpretar', d: 'Moradas, Gram positivas. Rosas, Gram negativas. Describe también la forma y el agrupamiento.', icono: 'lista' }
  ],
  notas: [
    'Cultivos viejos dan falsos negativos: usa colonias de 18 a 24 h.',
    'Corre siempre un control positivo y uno negativo en el mismo portaobjetos cuando entrenes la técnica.'
  ],
  fuente: { texto: 'ASM, Gram Stain Protocol', url: 'https://asm.org/protocols/gram-stain-protocols' }
},

{
  id: 'ziehl',
  titulo: 'Tinción de Ziehl-Neelsen',
  subtitulo: 'Bacilos ácido-alcohol resistentes',
  area: 'micro', icono: 'microscopio', duracion: '20 min', nivel: 'NBS-3',
  resumen: 'Los ácidos micólicos de la pared de Mycobacterium retienen la fucsina aun frente al alcohol ácido. Los bacilos se ven rojos sobre fondo azul.',
  materiales: ['Fucsina fenicada, alcohol ácido al 3 %, azul de metileno', 'Puente de tinción y mechero', 'Microscopio con objetivo de inmersión'],
  seguridad: [
    'Las muestras con sospecha de Mycobacterium tuberculosis se manejan en campana de bioseguridad y con respirador N95.',
    'Prepara el frotis dentro de la campana y no generes aerosoles.',
    'El fenol de la fucsina es tóxico: trabaja con ventilación.'
  ],
  pasos: [
    { t: 'Preparar el frotis', d: 'Extiende la muestra en un óvalo de unos 2 cm, deja secar al aire dentro de la campana.', icono: 'asa' },
    { t: 'Fijar', d: 'Fija al calor pasando el portaobjetos por la flama, o a 65–75 °C en placa durante 2 h si el protocolo lo exige.', icono: 'mechero' },
    { t: 'Fucsina y calor', d: 'Cubre con fucsina fenicada y calienta hasta que emita vapores, sin dejar hervir ni secar, durante 5 min.', seg: 300, icono: 'calor', aviso: 'Si el colorante hierve, el frotis se arruina.' },
    { t: 'Enjuagar', d: 'Lava con agua a chorro suave hasta que no salga color.', icono: 'gota' },
    { t: 'Decolorar', d: 'Cubre con alcohol ácido al 3 % hasta que el frotis quede rosa pálido, de 1 a 3 min. Enjuaga.', seg: 120, icono: 'reloj' },
    { t: 'Contrastar', d: 'Cubre con azul de metileno 1 min y enjuaga.', seg: 60, icono: 'gota' },
    { t: 'Observar', d: 'Seca al aire y revisa con inmersión a 100×, recorriendo al menos 100 campos antes de informar como negativo.', icono: 'microscopio' },
    { t: 'Informar', d: 'Reporta la carga de bacilos según la escala que use tu laboratorio.', icono: 'lista' }
  ],
  notas: ['La tinción no distingue entre micobacterias tuberculosas y ambientales: la especie se confirma por cultivo o por métodos moleculares.'],
  fuente: { texto: 'OMS, Laboratory services in tuberculosis control, parte II', url: 'https://www.who.int/publications/i/item/WHO-TB-98.258' }
},

{
  id: 'glicerol',
  titulo: 'Conservación de cepas en glicerol',
  subtitulo: 'Criopreservación a −70 °C',
  area: 'micro', icono: 'frio', duracion: '30 min', nivel: 'NBS-2',
  resumen: 'El glicerol evita que se formen cristales de hielo que rompen la célula. Es la forma estándar de guardar el cepario del laboratorio.',
  materiales: ['Cultivo fresco de 18–24 h en caldo', 'Glicerol al 50 % estéril', 'Crioviales rotulados', 'Congelador de −70 °C'],
  seguridad: ['Rotula con tinta resistente al frío y registra cada vial en el inventario del cepario.'],
  pasos: [
    { t: 'Confirmar la pureza', d: 'Verifica en placa y por tinción que el cultivo esté puro antes de congelarlo.', icono: 'placa' },
    { t: 'Crecer el cultivo', d: 'Incuba en caldo de 18 a 24 h hasta fase estacionaria temprana.', icono: 'incubadora' },
    { t: 'Mezclar', d: 'Mezcla 500 µL de cultivo con 500 µL de glicerol al 50 %: queda alrededor del 25 % final.', icono: 'pipeta' },
    { t: 'Homogeneizar', d: 'Agita en vórtex unos segundos para repartir el glicerol.', seg: 10, icono: 'vortex' },
    { t: 'Rotular', d: 'Anota clave de cepa, origen, medio, fecha y nombre de quien congela.', icono: 'bitacora' },
    { t: 'Congelar', d: 'Lleva a −70 °C. Prepara al menos dos viales de cada cepa y guárdalos en cajas distintas.', icono: 'frio' },
    { t: 'Verificar', d: 'A las 48 h descongela un vial de respaldo y siémbralo para confirmar que la cepa es viable.', icono: 'placa' }
  ],
  notas: ['Para recuperar una cepa, raspa la superficie congelada con un asa estéril y siembra. No descongeles el vial completo.'],
  fuente: { texto: 'ATCC, Bacterial Culture Guide', url: 'https://www.atcc.org/resources/culture-guides/bacteriology-culture-guide' }
},

/* ───────────────────────────── RESISTENCIA ───────────────────────────── */
{
  id: 'kirby-bauer',
  titulo: 'Antibiograma por difusión en disco',
  subtitulo: 'Método de Kirby-Bauer, criterios CLSI',
  area: 'resistencia', icono: 'placa', duracion: '30 min + 18 h', nivel: 'NBS-2',
  resumen: 'El antibiótico difunde desde el disco y forma un halo de inhibición cuyo diámetro se interpreta con los puntos de corte del documento CLSI M100 vigente.',
  materiales: [
    'Agar Mueller-Hinton con 4 mm de profundidad',
    'Discos de antibiótico guardados a −20 °C y atemperados antes de abrir',
    'Estándar 0.5 de McFarland o densitómetro',
    'Hisopos estériles, pinzas, regla o calibrador',
    'Cepas control: E. coli ATCC 25922, S. aureus ATCC 25923, P. aeruginosa ATCC 27853'
  ],
  seguridad: ['Maneja aislados multirresistentes dentro de la campana y descártalos como RPBI.'],
  pasos: [
    { t: 'Preparar el inóculo', d: 'Toma 3 a 5 colonias bien aisladas de 18 a 24 h y suspéndelas en solución salina.', icono: 'asa' },
    { t: 'Ajustar la turbidez', d: 'Ajusta a 0.5 de McFarland, que equivale a unas 1.5 × 10⁸ UFC por mL. Compara contra fondo blanco con líneas negras.', icono: 'tubo', aviso: 'Un inóculo denso achica los halos y hace parecer resistente a una cepa sensible.' },
    { t: 'Sembrar dentro de 15 min', d: 'Sumerge el hisopo, escúrrelo contra la pared y siembra en tres direcciones girando la caja 60°, pasando al final por el borde.', seg: 900, icono: 'placa' },
    { t: 'Dejar secar', d: 'Espera de 3 a 5 min con la caja tapada, sin pasar de 15 min.', seg: 240, icono: 'reloj' },
    { t: 'Colocar los discos', d: 'Presiona cada disco con pinzas estériles. Deja al menos 24 mm de centro a centro: hasta 12 discos en caja de 150 mm y 5 en caja de 90 mm.', icono: 'pinzas' },
    { t: 'Incubar', d: 'Invertida, a 35 ± 2 °C en aire, de 16 a 18 h para enterobacterias, estafilococos y Pseudomonas.', seg: 3600, icono: 'incubadora' },
    { t: 'Medir', d: 'Mide el diámetro completo del halo, incluido el disco, por el reverso de la caja y contra fondo oscuro.', icono: 'regla' },
    { t: 'Interpretar', d: 'Compara con las tablas del CLSI M100 del año en curso y clasifica como sensible, intermedio o resistente.', icono: 'lista', aviso: 'Los puntos de corte cambian cada año: usa siempre la edición vigente.' },
    { t: 'Controlar la calidad', d: 'Corre las cepas ATCC en el mismo lote de medio y discos. Si su halo queda fuera de rango, el resultado del día no se informa.', icono: 'escudo' }
  ],
  notas: [
    'Para Staphylococcus aureus, la cefoxitina es el disco que predice resistencia a meticilina.',
    'Swarming de Proteus: mide el borde del halo donde se suprime el crecimiento, no el velo.'
  ],
  fuente: { texto: 'CLSI M02 y M100, estándares de susceptibilidad antimicrobiana', url: 'https://clsi.org/standards/products/microbiology/documents/m100/' }
},

{
  id: 'blee',
  titulo: 'Tamizaje y confirmación de BLEE',
  subtitulo: 'β-lactamasas de espectro extendido en enterobacterias',
  area: 'resistencia', icono: 'escudo', duracion: '20 min + 18 h', nivel: 'NBS-2',
  resumen: 'Las BLEE hidrolizan cefalosporinas de espectro extendido y las inhibe el ácido clavulánico. Esa inhibición es la base de la prueba confirmatoria.',
  materiales: ['Agar Mueller-Hinton', 'Discos de cefotaxima 30 µg y ceftazidima 30 µg, solos y con ácido clavulánico 10 µg', 'Inóculo 0.5 de McFarland', 'Control positivo K. pneumoniae ATCC 700603 y negativo E. coli ATCC 25922'],
  seguridad: ['Los aislados productores de BLEE requieren precauciones de contacto si provienen de muestra clínica.'],
  pasos: [
    { t: 'Sembrar como en Kirby-Bauer', d: 'Mismo inóculo, mismo medio y misma técnica de siembra en tres direcciones.', icono: 'placa' },
    { t: 'Tamizar', d: 'Coloca los discos de cefotaxima y ceftazidima e incuba 16–18 h a 35 ± 2 °C.', icono: 'incubadora' },
    { t: 'Leer el tamizaje', d: 'Halos reducidos frente a cefalosporinas de espectro extendido hacen sospechar BLEE y obligan a confirmar.', icono: 'regla' },
    { t: 'Confirmar con discos combinados', d: 'Compara cada cefalosporina sola contra la misma con ácido clavulánico, en la misma caja.', icono: 'pinzas' },
    { t: 'Interpretar', d: 'Un aumento de 5 mm o más en el halo con clavulanato confirma producción de BLEE.', icono: 'lista' },
    { t: 'Alternativa de doble disco', d: 'Con el disco de amoxicilina con clavulanato al centro y las cefalosporinas a 20 mm de distancia, la deformación del halo en forma de huevo indica sinergia.', icono: 'placa' },
    { t: 'Registrar', d: 'Anota el resultado y guarda el aislado en el cepario para la caracterización molecular de los genes bla.', icono: 'bitacora' }
  ],
  notas: [
    'Los detalles de los discos, distancias y puntos de corte vienen en el CLSI M100 del año en curso.',
    'La confirmación fenotípica no identifica el gen: para eso se amplifican blaTEM, blaSHV y blaCTX-M.'
  ],
  fuente: { texto: 'CLSI M100, pruebas suplementarias para BLEE', url: 'https://clsi.org/standards/products/microbiology/documents/m100/' }
},

/* ───────────────────────────── BIOSEGURIDAD ───────────────────────────── */
{
  id: 'campana',
  titulo: 'Trabajo en campana de bioseguridad',
  subtitulo: 'Clase II, flujo laminar',
  area: 'bioseguridad', icono: 'campana', duracion: '20 min', nivel: 'NBS-2',
  resumen: 'La campana protege a la persona, a la muestra y al ambiente sólo si el flujo de aire no se interrumpe. La mayoría de las fallas vienen de obstruir las rejillas o de moverse de más.',
  materiales: ['Bata cerrada, guantes y lentes de seguridad', 'Alcohol al 70 %', 'Todo el material necesario, antes de empezar', 'Contenedor de residuos dentro de la campana'],
  seguridad: [
    'La luz UV sólo se enciende con la campana cerrada y sin nadie en la sala.',
    'La campana de bioseguridad no es una campana de extracción química: no la uses con solventes volátiles.'
  ],
  pasos: [
    { t: 'Encender y esperar', d: 'Enciende el flujo al menos 15 min antes de trabajar para purgar el aire.', seg: 900, icono: 'campana' },
    { t: 'Desinfectar', d: 'Limpia la superficie y las paredes internas con alcohol al 70 %, de atrás hacia adelante.', icono: 'gota' },
    { t: 'Acomodar el material', d: 'Entra todo desinfectado y acomódalo de limpio a sucio, sin tapar las rejillas delantera ni trasera.', icono: 'lista', aviso: 'Nada de material a menos de 10 cm del borde frontal.' },
    { t: 'Trabajar', d: 'Mueve las manos en paralelo a la superficie y con movimientos lentos; evita entrar y salir seguido.', icono: 'guantes' },
    { t: 'Descartar dentro', d: 'Deja caer puntas y tubos usados en el contenedor que está dentro de la campana, nunca fuera.', icono: 'residuos' },
    { t: 'Limpiar al terminar', d: 'Saca el material, desinfecta de nuevo y deja el flujo encendido 10 min más.', seg: 600, icono: 'gota' },
    { t: 'Registrar', d: 'Anota el uso en la bitácora del equipo. Revisa que la certificación esté vigente.', icono: 'bitacora' }
  ],
  notas: ['No uses mechero dentro de la campana: la flama altera el flujo laminar y daña los filtros HEPA.'],
  fuente: { texto: 'OMS, Manual de bioseguridad en el laboratorio, 4.ª edición', url: 'https://www.who.int/publications/i/item/9789240011311' }
},

{
  id: 'residuos',
  titulo: 'Esterilización y manejo de residuos',
  subtitulo: 'Autoclave y RPBI según la NOM-087',
  area: 'bioseguridad', icono: 'autoclave', duracion: 'Variable', nivel: 'NBS-2',
  resumen: 'Todo cultivo se inactiva antes de salir del laboratorio. La norma mexicana define en qué recipiente va cada residuo y de qué color.',
  materiales: ['Autoclave con cinta testigo', 'Bolsas rojas y amarillas marcadas con el símbolo universal de riesgo biológico', 'Recipientes rígidos rojos para punzocortantes', 'Bitácora de esterilización'],
  seguridad: [
    'Nunca llenes las bolsas más del 80 %.',
    'Los punzocortantes nunca se reencapuchan ni se doblan.',
    'Abre la autoclave sólo con presión en cero y con guantes térmicos.'
  ],
  pasos: [
    { t: 'Separar en el punto de origen', d: 'Cultivos y cepas, bolsa roja. Tejidos y órganos, bolsa amarilla. Punzocortantes, recipiente rígido rojo.', icono: 'residuos' },
    { t: 'Cerrar y rotular', d: 'Cierra la bolsa, márcala con el área, la fecha y el símbolo de riesgo biológico.', icono: 'bitacora' },
    { t: 'Cargar la autoclave', d: 'Deja espacio entre los paquetes para que el vapor circule y afloja las tapas de los frascos.', icono: 'autoclave' },
    { t: 'Esterilizar', d: '121 °C a 15 psi: 15–20 min para medios y líquidos, y más tiempo para cargas de residuos sólidos.', seg: 1200, icono: 'calor' },
    { t: 'Verificar', d: 'Revisa que la cinta testigo haya virado. Corre un indicador biológico con Geobacillus stearothermophilus según el programa del laboratorio.', icono: 'escudo' },
    { t: 'Descargar', d: 'Espera a que la presión baje a cero, abre con la cara lejos de la puerta y deja salir el vapor.', icono: 'reloj' },
    { t: 'Entregar', d: 'Almacena temporalmente en el área señalada y entrega a la empresa autorizada con la bitácora firmada.', icono: 'bitacora' }
  ],
  notas: ['Los residuos químicos y el bromuro de etidio no van en la bolsa roja: tienen su propia ruta de disposición.'],
  tabla: 'rpbi',
  fuente: { texto: 'NOM-087-ECOL-SSA1-2002, residuos peligrosos biológico-infecciosos', url: 'https://www.gob.mx/cms/uploads/attachment/file/117507/NOM-087-ECOL-SSA1-2002.pdf' }
}

];

window.AREAS = {
  molecular:    { nombre: 'Biología molecular', color: 'azul' },
  micro:        { nombre: 'Microbiología',      color: 'verde' },
  resistencia:  { nombre: 'Resistencia antimicrobiana', color: 'violeta' },
  bioseguridad: { nombre: 'Bioseguridad',       color: 'ambar' }
};
