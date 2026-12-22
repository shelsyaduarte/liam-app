# LIAM · App del Laboratorio de Interacción Ambiente-Microorganismo

Aplicación web instalable (PWA) para el laboratorio del Dr. Virgilio Bocanegra García,
Centro de Biotecnología Genómica del IPN, Reynosa, Tamaulipas.

Incluye herramientas de cálculo de banco, protocolos paso a paso, el registro de tesis
del laboratorio y material de divulgación.

## Lo que trae

**Herramientas** — dilución (C₁V₁ = C₂V₂), masa y molaridad, peso molecular desde la
fórmula química, soluciones porcentuales y ppm, RPM ⇄ × g, mezcla maestra de PCR,
igualador de concentraciones, ácidos nucleicos (A260 → ng/µL, ng → pmol y copias),
Tm de oligonucleótidos por vecino más cercano, gel de agarosa, recuento en placa,
medios de cultivo, turbidez y densidad celular, soluciones de antibiótico, conversor de
unidades, temporizadores en paralelo y contador de colonias.

**Protocolos** — 16 procedimientos con material, avisos de seguridad, pasos numerados,
temporizador integrado en cada tiempo de espera y la referencia de origen:
extracción con Wizard, lisis por ebullición, cuantificación, PCR de punto final,
electroforesis, identificación por 16S rRNA, preparación de medios, estría cruzada,
recuento en placa, tinción de Gram, Ziehl-Neelsen, conservación en glicerol,
Kirby-Bauer, tamizaje de BLEE, campana de bioseguridad y manejo de residuos.

**Tesis** — las tesis concluidas y en curso, con filtros por tema y enlace directo a los
protocolos que usa cada una.

**Divulgación** — rueda interactiva del código genético con traductor de secuencias,
tabla periódica con el papel de cada elemento en el laboratorio, explicación de la PCR,
los colores de la biotecnología, Microbiología mínima y unidades de concentración con
pictogramas de seguridad.

## Cómo funciona

Son archivos estáticos: HTML, CSS y JavaScript sin dependencias, sin API, sin servidor y
sin compilación. Las tipografías y los datos viven dentro del proyecto. Nada de lo que se
escribe sale del dispositivo: las preferencias y los temporizadores se guardan en el
almacenamiento local del navegador.

Esto importa para que la app siga funcionando dentro de diez años sin mantenimiento:
no hay nada que se pueda romper desde fuera.

## Publicarla

### GitHub Pages

1. Crea un repositorio y sube el contenido de esta carpeta a la raíz.
2. En **Settings → Pages**, elige *Deploy from a branch*, rama `main`, carpeta `/ (root)`.
3. Queda en `https://<usuario>.github.io/<repositorio>/`.

### Cloudflare Pages

1. En el panel de Cloudflare: **Workers & Pages → Create → Pages**.
2. Conecta el repositorio, o arrastra la carpeta en *Direct Upload*.
3. Deja vacíos el comando de compilación y el directorio de salida (o pon `/`).
4. Queda en `https://<proyecto>.pages.dev` y se le puede poner dominio propio.

Debe servirse por HTTPS para que funcionen la instalación y el modo sin conexión.

## Instalarla en el teléfono

- **Android (Chrome)**: abre la liga → menú ⋮ → *Instalar aplicación*.
- **iPhone (Safari)**: abre la liga → botón Compartir → *Agregar a inicio*.

Queda con su icono, pantalla completa y funciona sin internet después de la primera vez.

## Editar el contenido

Todo el contenido está separado del código, en `data/`. Se edita con cualquier editor de
texto y se vuelve a subir: no hay que programar nada.

| Archivo | Qué contiene |
|---|---|
| `data/protocolos.js` | Protocolos, pasos, tiempos y fuentes |
| `data/tesis.js` | Tesis, datos del laboratorio y equipo |
| `data/medios.js` | Medios de cultivo y clasificación de residuos |
| `data/divulgacion.js` | Colores de la biotecnología, Microbiología mínima, PCR |
| `data/elementos.js` | Tabla periódica |
| `data/codigo.js` | Código genético |

Para agregar una tesis, copia un bloque de `window.TESIS` y cámbialo. El campo `estado`
acepta `'curso'` o `'concluida'`, y los `tema` conectan con los protocolos a través de
`PROTOCOLOS_POR_TEMA`.

**Importante:** cada vez que cambies archivos, sube el número de versión en la primera
línea de `sw.js` (`var CACHE = 'liam-v1'` → `'liam-v2'`). Si no, los teléfonos que ya
tienen la app seguirán viendo la versión vieja.

## Llevarla a App Store y Google Play

La app ya cumple los requisitos técnicos de una PWA empaquetable:

- **Google Play**: con [PWABuilder](https://www.pwabuilder.com/) se genera un paquete
  *Trusted Web Activity* listo para subir. Requiere cuenta de desarrollador de Google
  (pago único) y verificar el dominio.
- **App Store**: Apple no acepta PWAs empaquetadas directamente; hay que envolverla con
  Capacitor o un WebView nativo. Requiere cuenta de desarrollador de Apple (anual) y una
  Mac para firmar.

En ambos casos el contenido de esta carpeta es el mismo: no hay que reescribir la app.

## Créditos y avisos

Logotipo e identidad del Laboratorio de Interacción Ambiente-Microorganismo, CBG-IPN.
Material de divulgación del propio laboratorio. Tipografía IBM Plex (SIL Open Font
License 1.1). Masas atómicas de la IUPAC. Código genético estándar (NCBI, tabla 1).

Los protocolos son guías de trabajo resumidas. Antes de usarlos hay que compararlos con
la ficha técnica vigente del fabricante y con el manual del laboratorio. Los puntos de
corte de susceptibilidad antimicrobiana cambian cada año: usar siempre la edición vigente
del CLSI M100.

Versión 1.0 · diciembre de 2026
