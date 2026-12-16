/* ============================================================
   PLANTILLAS DE CORREO — edita aquí.

   Cada plantilla:
   - id, nombre: identificador y nombre que ve el usuario.
   - areas: áreas que la pueden usar (["*"] = todas).
   - subareas: subjefaturas que la pueden usar (opcional; ver catalogos.js). Sin esto, la ve toda el área.
   - tipoAsunto: tipo fijo para el bloque de seguimiento (debe existir en catalogos.js).
                 Puede depender de los campos: "{{#documento=convenio}}Convenio modificatorio{{/documento}}…"
   - prioridad: prioridad sugerida (el usuario la puede cambiar).
   - asunto: título del asunto; el complemento antepone "[SEG] ".
   - resumen: resumen sugerido para el bloque (editable).
   - sinBloque: true -> escribe el asunto (sin [SEG]) y el texto, sin bloque: no se registra como pendiente.
   - soloTexto: true -> solo inserta el texto (no cambia el asunto ni agrega bloque).
                Útil para respuestas dentro de un hilo ya registrado (recordatorios).
     avisoSoloTexto: mensaje que se muestra al usuario en ese caso.
   - campos: lo que el usuario llena. Tipos:
       texto, numero, textoLargo, fecha, hora (HH:MM),
       lista    (una opción; cada opción: valor, texto, html opcional, diasHabiles opcional)
       multiple (casillas; cada opción: valor, texto, html opcional,
                 enFrase opcional: cómo se escribe dentro de una oración, ej. "al Lic. …")
     Opcionales por campo: requerido, ayuda, placeholder, patron (expresión regular), mensajePatron,
       sugerencias   (texto: lista de valores sugeridos al escribir)
       comoLista     (textoLargo: cada renglón se vuelve una viñeta)
       comoListaNumerada (textoLargo: cada renglón se vuelve un punto numerado 1., 2., 3.)
       conDia        (fecha: incluye el día de la semana, "jueves 10 de diciembre de 2026")
       esFechaLimite (fecha: llena la fecha límite del bloque de seguimiento)
       mostrarSi     { campo: "id", valor: "x" } o valor: ["x", "y"]: el campo solo aparece
                     cuando otro campo tiene ese valor (y ese otro campo está visible);
                     un campo oculto no se pide y cuenta como vacío.
                     Con un campo "multiple", agrega contiene: true (aparece si esa casilla está marcada).
                     { campo: "id", conValor: true }: aparece cuando el otro campo tiene cualquier texto.
     En opciones de "multiple": desdeCampos { html, texto, trato, … } toma los datos de otros campos
       (ej. "Otra persona": { html: "{{otraNombre}}<br>{{otraCargo}}", trato: "{{otraTrato}}" }).
   - cuerpo: HTML del correo. Variables:
       {{id}}         -> valor del campo (en HTML)
       {{id_texto}}   -> valor en texto (en "multiple": "A, B y C")
       {{id_valor}}   -> valor interno de la opción elegida (p. ej. siglas: "CPSI")
       {{fecha.mes}} / {{fecha.anio}} -> mes ("noviembre") o año de un campo de fecha
       {{id.prop}}    -> propiedad extra de la opción elegida (p. ej. {{destinatario.trato}}); en un
                         "multiple" une las marcadas: "Estimada arquitecta y estimado arquitecto"
       {{_saludo}}    -> "Buenos días" / "Buenas tardes" / "Buenas noches" según la hora de inserción
       {{#id}}...{{/id}}       -> solo si el campo tiene valor
       {{^id}}...{{/id}}       -> solo si el campo está vacío
       {{#id=valor}}...{{/id}} -> solo si el campo tiene ese valor
       {{^id=valor}}...{{/id}} -> solo si el campo NO tiene ese valor
       {{#id=varios}} / {{#id=uno}} -> en un "multiple", si hay más de una / exactamente una marcada

   Si una opción de "lista" trae diasHabiles, la fecha límite se sugiere sola
   (días hábiles desde hoy, sin contar sábados ni domingos; revisa días inhábiles).

   ATENCIÓN: este archivo es público. Sin correos electrónicos ni datos sensibles.
   ============================================================ */

/* ---------- Catálogos compartidos entre plantillas ---------- */

// Titulares a quienes se dirigen los correos (para campos tipo "lista").
// "trato" se usa en plantillas que abren con "Estimado arquitecto", etc. ({{destinatario.trato}}).
// La opción "otro" permite escribir nombre y cargo (campos destNombre y destCargo).
// ---------- Negritas ----------
// Campos que se escriben en negritas en el cuerpo del correo (no en el asunto, el resumen ni el bloque).
// Para agregar uno, pon su id aquí. Una plantilla puede sumar otros con  negritas: ["id"]
// o quitar alguno con  sinNegritas: ["id"].  Para resaltar texto fijo, usa <b>…</b> en el cuerpo.
window.NEGRITAS = [
  // Fechas y horas
  "fechaReunion", "horaInicio", "horaFin", "fechaEntrega", "nuevaFecha", "fechaLimite", "horaLimite",
  "fechaSesion", "fechaLimiteTemas", "fechaCelebrada", "fechaLimiteComentarios",
  "fechaFirma", "fechaFormalizacion",
  "fechaJunta", "horaJunta", "fechaRespuestas", "horaRespuestas", "fechaRevision", "horaRevision",
  "fechaContinuacion", "horaContinuacion", "fechaLimiteEval", "fechaSABG", "fechaCorte",
  "fechaProgramada", "horaSesion",
  "fechaEnvioCotizacion", "fechaLimiteConsultas", "fechaLimiteCotizacion", "fechaRespuesta", "horaRespuesta",
  // Números, folios y oficios
  "folio", "clave", "numSesion", "anioSesion", "tipoSesion",
  "numContrato", "numConvenio", "compromiso", "numProcedimiento", "numProposiciones",
  "oficioSABG", "oficioFisico", "numOficio", "numIM", "oficioIM", "oficioRelacionado", "numConsultas",
  // Datos clave
  "subcarpeta"
];

// Marca donde el usuario pega la liga de la carpeta (así Outlook conserva el nombre original de la carpeta)
const LIGA_PENDIENTE = "&lt;insertar liga aquí&gt;";

const TITULARES = [
  { trato: "Estimada arquitecta", valor: "CPSI", texto: "Arq. Ada Gricelda Bonifaz Villar (Coord. de Proyectos y Seguimiento Institucional)",
    html: "Arq. Ada Gricelda Bonifaz Villar<br>Titular de la Coordinación de Proyectos y Seguimiento Institucional" },
  { trato: "Estimado ingeniero", valor: "DSOP", texto: "Ing. Jorge Ernesto Castro Torres (Div. de Supervisión de Obra Pública)",
    html: "Ing. Jorge Ernesto Castro Torres<br>Titular de la División de Supervisión de Obra Pública" },
  { trato: "Estimado ingeniero", valor: "DCPU", texto: "Ing. Carlos Abad Tapia (Div. de Costos y Precios Unitarios)",
    html: "Ing. Carlos Abad Tapia<br>Titular de la División de Costos y Precios Unitarios" },
  { trato: "Estimada licenciada", valor: "DEFP", texto: "Lic. Karina Itzel Hernández Ortega (Div. de Estudios y Factibilidad de Proyectos)",
    html: "Lic. Karina Itzel Hernández Ortega<br>Titular de la División de Estudios y Factibilidad de Proyectos" },
  { trato: "Estimado licenciado", valor: "DEAF", texto: "Lic. Ricardo Ulises Pérez Delgado (Div. de Evaluación y Análisis Financiero)",
    html: "Lic. Ricardo Ulises Pérez Delgado<br>Titular de la División de Evaluación y Análisis Financiero" },
  { trato: "Estimada maestra", valor: "DPCo", texto: "Mtra. Lucía Ileana Villalón Trujillo (Div. de Procesos de Contratación)",
    html: "Mtra. Lucía Ileana Villalón Trujillo<br>Titular de la División de Procesos de Contratación" },
  { trato: "Estimado arquitecto", valor: "CCI", texto: "Ing. Arq. Alfredo Avelino Palacio Albor (Coord. de Construcción de Infraestructura)",
    html: "Ing. Arq. Alfredo Avelino Palacio Albor<br>Titular de la Coordinación de Construcción de Infraestructura" },
  { trato: "Estimado licenciado", valor: "CTEC", texto: "Lic. Maximiliano Ruíz Macías (Coord. Técnica de Evaluación y Control)",
    html: "Lic. Maximiliano Ruíz Macías<br>Titular de la Coordinación Técnica de Evaluación y Control" },
  { trato: "Estimado ingeniero", valor: "DSAA", texto: "Ing. Humberto León Palomino (Div. de Seguimiento y Atención a Auditorías)",
    html: "Ing. Humberto León Palomino<br>Titular de la División de Seguimiento y Atención a Auditorías" },
  { trato: "Estimada licenciada", valor: "DJCC", texto: "Lic. Viridiana Sánchez Limón (Div. de Dictamen Jurídico de Contratos y Convenios)",
    html: "Lic. Viridiana Sánchez Limón<br>Titular de la División de Dictamen Jurídico de Contratos y Convenios" },
  { trato: "Estimado licenciado", valor: "CCAL", texto: "Lic. Michael Padilla Sánchez (Coord. Consultiva y Apoyo Legal)",
    html: "Lic. Michael Padilla Sánchez<br>Titular de la Coordinación Consultiva y Apoyo Legal" },
  { valor: "otro", texto: "Otra persona (escribir nombre y cargo)", html: "" }
];

// Campos estándar de destinatario: lista + nombre y cargo si es "otro"
const CAMPOS_DESTINATARIO = [
  { id: "destinatario", etiqueta: "Dirigido a", tipo: "lista", requerido: true, opciones: TITULARES },
  { id: "destNombre", etiqueta: "Nombre con grado", tipo: "texto", requerido: true,
    placeholder: "Ej. Ing. Nombre Apellido Apellido", mostrarSi: { campo: "destinatario", valor: "otro" } },
  { id: "destCargo", etiqueta: "Cargo", tipo: "texto", requerido: true,
    placeholder: "Ej. Titular de la División de …", mostrarSi: { campo: "destinatario", valor: "otro" } }
];
// Encabezado del destinatario para el cuerpo y su nombre para el resumen
const HTML_DESTINATARIO =
  "{{^destinatario=otro}}{{destinatario}}{{/destinatario}}{{#destinatario=otro}}{{destNombre}}<br>{{destCargo}}{{/destinatario}}";
const TEXTO_DESTINATARIO =
  "{{^destinatario=otro}}{{destinatario_texto}}{{/destinatario}}{{#destinatario=otro}}{{destNombre}}{{/destinatario}}";

// Campos estándar de un procedimiento normativo (PADNI)
const CAMPOS_PROCEDIMIENTO = [
  { id: "procedimiento", etiqueta: "Nombre del procedimiento (sin comillas)", tipo: "texto", requerido: true,
    placeholder: "Procedimiento para …" },
  { id: "clave", etiqueta: "Clave", tipo: "texto", requerido: true,
    ayuda: "Ej. 1CHA-003-001. Si tiene dos claves: 1CHB-003-009/1G21-003-009",
    patron: "^[0-9A-Z]{4}-[0-9]{3}-[0-9]{3}(/[0-9A-Z]{4}-[0-9]{3}-[0-9]{3})?$",
    mensajePatron: "La clave debe tener el formato 1CHA-003-001 (en mayúsculas)." },
  { id: "revision", etiqueta: "Número de revisión", tipo: "lista", requerido: true,
    opciones: [
      { valor: "1", texto: "1ª" }, { valor: "2", texto: "2ª" }, { valor: "3", texto: "3ª" },
      { valor: "4", texto: "4ª" }, { valor: "5", texto: "5ª" }, { valor: "6", texto: "6ª" },
      { valor: "7", texto: "7ª" }, { valor: "8", texto: "8ª" }
    ] },
  { id: "revisor", etiqueta: "Observaciones emitidas por", tipo: "lista", requerido: true,
    opciones: [
      { valor: "dnmr", texto: "DNMR", html: "la División de Normatividad y Mejora Regulatoria" },
      { valor: "dnmr-dsaa", texto: "DNMR y esta División (DSAA)",
        html: "la División de Normatividad y Mejora Regulatoria y por esta División a mi cargo" },
      { valor: "stc", texto: "Subjefatura de Transparencia y Certificación",
        html: "la Subjefatura de División de Transparencia y Certificación" }
    ] }
];

/* ---------- Control Interno (SCII) ---------- */

// Actividad, ejercicio y objeto (proceso/subproceso o riesgo)
const CAMPOS_SCII = [
  { id: "actividad", etiqueta: "Actividad de control interno", tipo: "lista", requerido: true,
    opciones: [
      { valor: "evaluacion", texto: "Evaluación del SCII (medios de verificación)" },
      { valor: "mari", texto: "MARI (administración de riesgos)" }
    ] },
  { id: "anio", etiqueta: "Ejercicio", tipo: "numero", requerido: true, placeholder: "2027",
    patron: "^20[0-9]{2}$", mensajePatron: "El ejercicio debe ser un año, ej. 2027." },
  { id: "proceso", etiqueta: "Proceso", tipo: "texto", requerido: true,
    sugerencias: ["Construcción de Obra Pública"],
    mostrarSi: { campo: "actividad", valor: "evaluacion" } },
  { id: "subproceso", etiqueta: "Subproceso", tipo: "texto", requerido: true,
    sugerencias: ["Autorización y trámite de estimaciones para pago de Obra Pública y Servicios Relacionados"],
    mostrarSi: { campo: "actividad", valor: "evaluacion" } },
  { id: "riesgo", etiqueta: "Riesgo (opcional; nombre completo, sin comillas)", tipo: "textoLargo",
    ayuda: "Si el correo es sobre un riesgo específico. Si es sobre toda la MARI, déjalo vacío.",
    mostrarSi: { campo: "actividad", valor: "mari" } }
];

// "…correspondientes a la Evaluación del SCII 2026, particularmente en lo relativo a…"
const INTRO_SCII =
  "{{#actividad=evaluacion}}a la Evaluación del Sistema de Control Interno Institucional (SCII) {{anio}}, " +
  "particularmente en lo relativo a la integración y revisión de los medios de verificación asociados a los " +
  "Elementos de Control del proceso “{{proceso}}”, subproceso “{{subproceso}}”{{/actividad}}" +
  "{{#actividad=mari}}al Sistema de Control Interno Institucional (SCII) {{anio}}, particularmente en lo relativo " +
  "a la integración y revisión de la Matriz de Administración de Riesgos (MARI) {{anio}}" +
  "{{#riesgo}}, correspondiente al riesgo denominado “{{riesgo}}”{{/riesgo}}{{/actividad}}";

// Para el asunto: "Evaluación del SCII 2026" o "MARI 2027"
const ASUNTO_SCII =
  "{{#actividad=evaluacion}}Evaluación del SCII {{anio}}{{/actividad}}{{#actividad=mari}}MARI {{anio}}{{/actividad}}";

// Siglas del destinatario (para el asunto); si es "otro", se piden
const CAMPO_SIGLAS = { id: "destSiglas", etiqueta: "Siglas del área (para el asunto)", tipo: "texto", requerido: true,
  placeholder: "Ej. DEFP", mostrarSi: { campo: "destinatario", valor: "otro" } };
const SIGLAS_DESTINATARIO =
  "{{^destinatario=otro}}{{destinatario_valor}}{{/destinatario}}{{#destinatario=otro}}{{destSiglas}}{{/destinatario}}";

// Personal de la DSAA que va con copia en las respuestas
const COPIAS_DSAA = [
  { valor: "MAMC", texto: "Lic. Miguel Ángel Montoya Chávez", enFrase: "al Lic. Miguel Ángel Montoya Chávez" },
  { valor: "FMA", texto: "Lic. Fernando Mendoza Aquino", enFrase: "al Lic. Fernando Mendoza Aquino" }
];

/* ---------- Comité Institucional de Obras Públicas (CIOP) ---------- */

const CAMPOS_SESION_CIOP = [
  { id: "tipoSesion", etiqueta: "Tipo de sesión", tipo: "lista", requerido: true,
    opciones: [
      { valor: "ordinaria", texto: "Ordinaria" },
      { valor: "extraordinaria", texto: "Extraordinaria" }
    ] },
  { id: "numSesion", etiqueta: "Número de sesión", tipo: "texto", requerido: true, placeholder: "08",
    patron: "^[0-9]{2}$", mensajePatron: "El número de sesión va a dos dígitos, ej. 08." },
  { id: "anioSesion", etiqueta: "Año", tipo: "numero", requerido: true, placeholder: "2026",
    patron: "^20[0-9]{2}$", mensajePatron: "El año debe tener cuatro dígitos, ej. 2026." }
];
// "Sesión Ordinaria 08/2026"
const NOMBRE_SESION = "Sesión {{tipoSesion_texto}} {{numSesion}}/{{anioSesion}}";
// "Sesión Ordinaria número 08/2026"
const NOMBRE_SESION_NUMERO = "Sesión {{tipoSesion_texto}} número {{numSesion}}/{{anioSesion}}";

const INSTRUCCION_SECRETARIO =
  "Por instrucciones del Mtro. César Alexei Carrizales Mayorga, Titular de la Coordinación de Contratación de Obra " +
  "Pública y Servicios y Secretario Técnico del Comité Institucional de Obras Públicas (CIOP)";

/* ---------- Contratos ---------- */

// Destinatarios para selección múltiple: todos los titulares + "Otra persona"
const TITULARES_MULTIPLE = [
  ...TITULARES.filter(t => t.valor !== "otro"),
  { valor: "otro", texto: "Otra persona (escribir nombre, cargo y trato)",
    desdeCampos: { html: "{{otraNombre}}<br>{{otraCargo}}", texto: "{{otraNombre}}", trato: "{{otraTrato}}" } }
];
const CAMPOS_DESTINATARIOS_MULTIPLE = [
  { id: "destinatarios", etiqueta: "Dirigido a (puedes marcar varios)", tipo: "multiple", requerido: true,
    opciones: TITULARES_MULTIPLE, visibles: 2 },
  { id: "otraNombre", etiqueta: "Nombre con grado", tipo: "texto", requerido: true,
    placeholder: "Ej. Ing. Nombre Apellido Apellido", mostrarSi: { campo: "destinatarios", valor: "otro", contiene: true } },
  { id: "otraCargo", etiqueta: "Cargo", tipo: "texto", requerido: true,
    placeholder: "Ej. Titular de la División de …", mostrarSi: { campo: "destinatarios", valor: "otro", contiene: true } },
  { id: "otraTrato", etiqueta: "Trato", tipo: "texto", requerido: true,
    sugerencias: ["Estimado arquitecto", "Estimada arquitecta", "Estimado ingeniero", "Estimada ingeniera",
                  "Estimado licenciado", "Estimada licenciada", "Estimado maestro", "Estimada maestra"],
    mostrarSi: { campo: "destinatarios", valor: "otro", contiene: true } }
];
// Singular / plural según cuántos destinatarios se marcaron
const S_PLURAL = "{{#destinatarios=varios}}s{{/destinatarios}}";

const CAMPO_INSTRUCCION = { id: "instruccion", etiqueta: "Por instrucciones de", tipo: "lista", requerido: true,
  opciones: [
    { valor: "DPC", texto: "Titular de la DPC",
      html: "de la Mtra. Lucía Ileana Villalón Trujillo, Titular de la División de Procesos de Contratación" },
    { valor: "CCOPS", texto: "Titular de la CCOPS",
      html: "del Mtro. César Alexei Carrizales Mayorga, Titular de la Coordinación de Contratación de Obra Pública y Servicios" }
  ] };

const CAMPO_CONDICION_PAGO = { id: "condicionPago", etiqueta: "Condición de pago", tipo: "lista", requerido: true,
  opciones: [
    { valor: "pu", texto: "Precios unitarios", html: "a precios unitarios" },
    { valor: "pa", texto: "Precio alzado", html: "a precio alzado" },
    { valor: "mixto", texto: "Mixta", html: "mixta" }
  ] };

// Datos del instrumento: contrato o convenio a un contrato (como en la carátula)
const CAMPOS_INSTRUMENTO = [
  { id: "documento", etiqueta: "Instrumento", tipo: "lista", requerido: true,
    opciones: [
      { valor: "contrato", texto: "Contrato" },
      { valor: "convenio", texto: "Convenio a un contrato" }
    ] },
  { id: "tipoConvenio", etiqueta: "Tipo de convenio (opcional)", tipo: "texto",
    placeholder: "adicional al monto y adicional al plazo",
    sugerencias: ["adicional al monto", "adicional al plazo", "adicional al monto y adicional al plazo", "modificatorio"],
    ayuda: "Como aparece en la carátula, en minúsculas. Si lo dejas vacío, dice solo “convenio”.",
    mostrarSi: { campo: "documento", valor: "convenio" } },
  { id: "numConvenio", etiqueta: "Número de convenio (carátula)", tipo: "texto", requerido: true,
    placeholder: "2-17150004-5-431038C2-26", mostrarSi: { campo: "documento", valor: "convenio" } },
  { id: "tipoContrato", etiqueta: "Tipo de contrato", tipo: "lista", requerido: true,
    opciones: [
      { valor: "obra", texto: "Obra pública" },
      { valor: "servicios", texto: "Servicios relacionados con la obra pública" }
    ] },
  CAMPO_CONDICION_PAGO,
  { id: "numContrato", etiqueta: "Número de contrato (carátula)", tipo: "texto", requerido: true,
    placeholder: "2-26170010-4-431143" },
  { id: "objeto", etiqueta: "Objeto (sin comillas, como aparece en el contrato)", tipo: "textoLargo", requerido: true,
    placeholder: "PROYECTO INTEGRAL PARA EL DESARROLLO DEL PROYECTO EJECUTIVO Y CONSTRUCCIÓN DE …" }
];
// "convenio adicional al plazo número X al contrato de obra pública bajo la condición de pago a precio alzado número Y"
const DESC_INSTRUMENTO =
  "{{#documento=convenio}}convenio{{#tipoConvenio}} {{tipoConvenio}}{{/tipoConvenio}} número {{numConvenio}} al " +
  "contrato{{/documento}}{{#documento=contrato}}contrato{{/documento}} de " +
  "{{#tipoContrato=servicios}}servicios relacionados con la obra pública{{/tipoContrato}}" +
  "{{#tipoContrato=obra}}obra pública{{/tipoContrato}} bajo la condición de pago {{condicionPago}} número {{numContrato}}";
const TIPO_ASUNTO_INSTRUMENTO =
  "{{#documento=convenio}}Convenio modificatorio{{/documento}}{{^documento=convenio}}Contrato{{/documento}}";
const CAMPO_COMPROMISO = { id: "compromiso", etiqueta: "Número de compromiso (carátula; va en el asunto)", tipo: "texto",
  requerido: true, placeholder: "4-431143 o 5-431038C2-26" };
const CAMPO_NOMBRE_CORTO = { id: "nombreCorto", etiqueta: "Nombre corto para el asunto (opcional)", tipo: "texto",
  placeholder: "UMF PARANGARICUTIRO, MICH." };
const CAMPO_FECHA_FORMALIZACION = { id: "fechaFormalizacion", etiqueta: "Fecha de formalización en ComprasMX",
  tipo: "fecha", conDia: true, requerido: true };

// Dictamen Jurídico
const HTML_DJCC = TITULARES.find(t => t.valor === "DJCC").html;

/* ---------- Procedimientos de contratación (SDPC) ---------- */

const CAMPOS_PROCEDIMIENTO_CONTRATACION = [
  { id: "tipoProcedimiento", etiqueta: "Tipo de procedimiento", tipo: "lista", requerido: true,
    opciones: [
      { valor: "lpn", texto: "Licitación Pública Nacional" },
      { valor: "lpi", texto: "Licitación Pública Internacional Abierta" },
      { valor: "lpit", texto: "Licitación Pública Internacional Bajo la Cobertura de Tratados" },
      { valor: "i3p", texto: "Invitación a Cuando Menos Tres Personas" },
      { valor: "ad", texto: "Adjudicación Directa" }
    ] },
  { id: "numProcedimiento", etiqueta: "Número de procedimiento", tipo: "texto", requerido: true,
    placeholder: "LO-50-GYR-050GYR119-T-70-2026",
    patron: "^[A-Z]{2}-[0-9]{2}-[A-Z0-9]{3}-[A-Z0-9]+-[A-Z]-[0-9]+-[0-9]{4}$",
    mensajePatron: "El número de procedimiento debe tener el formato LO-50-GYR-050GYR119-T-70-2026 (en mayúsculas)." },
  CAMPO_CONDICION_PAGO,
  { id: "objeto", etiqueta: "Objeto (sin comillas exteriores, como en la convocatoria)", tipo: "textoLargo", requerido: true,
    placeholder: "PROYECTO INTEGRAL PARA LA OBRA DENOMINADA: …" },
  { ...CAMPO_NOMBRE_CORTO, placeholder: "HOPE" }
];
// "Licitación Pública … No. LO-50-…, bajo la condición de pago mixta, relativo a “PROYECTO …”"
const DESC_PROCEDIMIENTO =
  "{{tipoProcedimiento_texto}} No. {{numProcedimiento}}, bajo la condición de pago {{condicionPago}}, relativo a “{{objeto}}”";
const SUFIJO_NOMBRE_CORTO = "{{#nombreCorto}} ({{nombreCorto}}){{/nombreCorto}}";

const SALA_LICITACIONES =
  "en la Sala de Licitaciones de la Coordinación de Contratación de Obra Pública y Servicios, la cual se realizará " +
  "a través de la Plataforma ComprasMX";

// ---------- Defensa: convenios de colaboración con la Secretaría de la Defensa Nacional ----------
// lugar: como va en el asunto y en las listas; corto: para asuntos breves;
// obra: nombre de la obra; para: cómo sigue el título del convenio después de "Convenio de Colaboración para".
const CONVENIOS_DEFENSA = [
  { valor: "oaxaca", texto: "Oaxaca, Oaxaca (HGR 260 camas)", lugar: "Oaxaca, Oaxaca", corto: "Oaxaca",
    obra: "Adecuación y Complemento al Modelo de Referencia para el Desarrollo del Proyecto Ejecutivo y Construcción del Hospital General Regional de 260 Camas en Oaxaca, bajo la Modalidad de Proyecto Integral",
    para: "la “Adecuación y Complemento al Modelo de Referencia para el Desarrollo del Proyecto Ejecutivo y Construcción del Hospital General Regional de 260 Camas en Oaxaca, bajo la Modalidad de Proyecto Integral”" },
  { valor: "guadalupe", texto: "Guadalupe, Zacatecas (HGR 216 camas)", lugar: "Guadalupe, Zacatecas", corto: "Guadalupe",
    obra: "Construcción del Hospital General Regional de 216 Camas en Guadalupe, Zacatecas",
    para: "desarrollar el Proyecto Integral para la “Construcción del Hospital General Regional de 216 Camas en Guadalupe, Zacatecas”" },
  { valor: "culiacan", texto: "Culiacán, Sinaloa (HGR 216 camas)", lugar: "Culiacán, Sinaloa", corto: "Culiacán",
    obra: "Adecuación del Proyecto Ejecutivo y Construcción del Hospital General Regional de 216 Camas en Culiacán, Sinaloa",
    para: "la “Adecuación del Proyecto Ejecutivo y Construcción del Hospital General Regional de 216 Camas en Culiacán, Sinaloa”" },
  { valor: "loscabos", texto: "Los Cabos, Baja California Sur (HGR 260 camas)", lugar: "Los Cabos, Baja California Sur", corto: "Los Cabos",
    obra: "Adecuación del Proyecto Ejecutivo y Construcción del Hospital General Regional de 260 Camas en Los Cabos, Baja California Sur",
    para: "la “Adecuación del Proyecto Ejecutivo y Construcción del Hospital General Regional de 260 Camas en Los Cabos, Baja California Sur”" },
  { valor: "otro", texto: "Otro convenio (escribir lugar y obra)",
    desdeCampos: { texto: "{{otroLugar}}", lugar: "{{otroLugar}}", corto: "{{otroCorto}}", obra: "{{otraObra}}", para: "la “{{otraObra}}”" } }
];
const CAMPOS_CONVENIOS_DEFENSA = [
  { id: "ordinal", etiqueta: "Convenio modificatorio", tipo: "lista", requerido: true,
    opciones: [
      { valor: "Primer", html: "Primer", texto: "Primero", min: "primer", plural: "primeros" },
      { valor: "Segundo", html: "Segundo", texto: "Segundo", min: "segundo", plural: "segundos" },
      { valor: "Tercer", html: "Tercer", texto: "Tercero", min: "tercer", plural: "terceros" },
      { valor: "Cuarto", html: "Cuarto", texto: "Cuarto", min: "cuarto", plural: "cuartos" }
    ],
    ayuda: "Si los convenios no van en el mismo número de modificatorio, manda un correo por cada uno." },
  { id: "convenios", etiqueta: "Convenios de colaboración (puedes marcar varios)", tipo: "multiple", requerido: true,
    opciones: CONVENIOS_DEFENSA },
  { id: "otroLugar", etiqueta: "Lugar", tipo: "texto", requerido: true, placeholder: "Ej. Tapachula, Chiapas",
    mostrarSi: { campo: "convenios", valor: "otro", contiene: true } },
  { id: "otroCorto", etiqueta: "Lugar corto (para el asunto)", tipo: "texto", requerido: true, placeholder: "Ej. Tapachula",
    mostrarSi: { campo: "convenios", valor: "otro", contiene: true } },
  { id: "otraObra", etiqueta: "Nombre de la obra (sin comillas)", tipo: "textoLargo", requerido: true,
    placeholder: "Construcción del Hospital General Regional de …",
    mostrarSi: { campo: "convenios", valor: "otro", contiene: true } }
];
// Campos de convenios con el formato de renglón de cada plantilla
const camposConveniosDefensa = (formatoItem) =>
  CAMPOS_CONVENIOS_DEFENSA.map(c => c.id === "convenios" ? { ...c, formatoItem, comoListaNumerada: true } : c);
const DESTINATARIO_CCAL = [
  { ...CAMPOS_DESTINATARIO[0], opciones: [TITULARES.find(t => t.valor === "CCAL"), ...TITULARES.filter(t => t.valor !== "CCAL")] },
  ...CAMPOS_DESTINATARIO.slice(1)
];
const CAMPOS_FECHA_COMENTARIOS = [
  { id: "fechaRespuesta", etiqueta: "Fecha límite para recibir comentarios", tipo: "fecha", conDia: true,
    requerido: true, esFechaLimite: true },
  { id: "mencionarFecha", etiqueta: "Fecha límite en el texto", tipo: "multiple",
    opciones: [ { valor: "si", texto: "Mencionar la fecha límite en el correo" } ],
    ayuda: "Si no la marcas, la fecha solo se usa para el seguimiento." }
];
const PLURAL_CONVENIOS = "{{#convenios=varios}}s{{/convenios}}";

window.PLANTILLAS = [
  {
    id: "transparencia-turno",
    nombre: "Transparencia: turno de solicitud de información (SSCC)",
    areas: ["DSAA"],
    tipoAsunto: "Transparencia",
    prioridad: "Alta",
    asunto: "Solicitud de información {{folio}}",
    resumen: "Turno de la solicitud de información {{folio}} (SSCC) a {{divisiones_texto}} para su atención.",
    campos: [
      {
        id: "folio",
        etiqueta: "Folio SSCC",
        tipo: "texto",
        requerido: true,
        ayuda: "13 dígitos; con sufijo si aplica. Ej. 0018003976426-2",
        patron: "^[0-9]{13}(-[0-9]+)?$",
        mensajePatron: "El folio debe tener 13 dígitos y, si aplica, un sufijo como -2."
      },
      {
        id: "divisiones",
        etiqueta: "Divisiones a las que se turna",
        tipo: "multiple",
        requerido: true,
        opciones: [
          { trato: "Estimado ingeniero", valor: "DSOP", texto: "Supervisión de Obra Pública",
            html: "Ing. Jorge Ernesto Castro Torres<br>Titular de la División de Supervisión de Obra Pública" },
          { trato: "Estimada licenciada", valor: "DEFP", texto: "Estudios y Factibilidad de Proyectos",
            html: "Lic. Karina Itzel Hernández Ortega<br>Titular de la División de Estudios y Factibilidad de Proyectos" },
          { trato: "Estimado licenciado", valor: "DEAF", texto: "Evaluación y Análisis Financiero",
            html: "Lic. Ricardo Ulises Pérez Delgado<br>Titular de la División de Evaluación y Análisis Financiero" },
          { trato: "Estimada maestra", valor: "DPCo", texto: "Procesos de Contratación",
            html: "Mtra. Lucía Ileana Villalón Trujillo<br>Titular de la División de Procesos de Contratación" }
        ]
      },
      {
        id: "solicitud",
        etiqueta: "Texto de la solicitud (tal cual, sin comillas)",
        tipo: "textoLargo",
        requerido: true,
        ayuda: "Se pega entre comillas y con (sic) automáticamente."
      },
      {
        id: "otros",
        etiqueta: "Otros datos para facilitar su información (opcional)",
        tipo: "textoLargo",
        ayuda: "Solo si la solicitud los trae. Si lo dejas vacío, el párrafo no aparece."
      },
      {
        id: "plazos",
        etiqueta: "Plazos internos",
        tipo: "lista",
        requerido: true,
        opciones: [
          {
            valor: "transparencia-6",
            texto: "Comité de Transparencia (respuesta en 6 días)",
            diasHabiles: 6,
            html:
              "Comité de Transparencia del IMSS:</p>" +
              "<p>NO COMPETENCIA. - El mismo día y/o al día siguiente.</p>" +
              "<p>PREVENCIÓN Y/O INFORMACIÓN ADICIONAL. - 2 días.</p>" +
              "<p>CLASIFICACIÓN DE LA INFORMACIÓN. - Versión Pública. Reservada o confidencial. - 6 días.</p>" +
              "<p>RESPUESTA LISA Y LLANA. - 6 días.</p>" +
              "<p>INFORMACIÓN DISPONIBLE PÚBLICAMENTE. - 3 días para responder.</p>" +
              "<p>INEXISTENCIA. - 4 días.</p>" +
              "<p>PRÓRROGA. - 4 días para atender."
          },
          {
            valor: "informacion-8",
            texto: "Comité de Información (respuesta en 8 días)",
            diasHabiles: 8,
            html:
              "Comité de Información del IMSS:</p>" +
              "<p>PREVENCIÓN Y/O INFORMACIÓN ADICIONAL. - 2 días.</p>" +
              "<p>CLASIFICACIÓN DE LA INFORMACIÓN. - Versión Pública. Reservada o confidencial. - 8 días.</p>" +
              "<p>RESPUESTA LISA Y LLANA. - 8 días.</p>" +
              "<p>INFORMACIÓN DISPONIBLE PÚBLICAMENTE. - 3 días para responder.</p>" +
              "<p>INEXISTENCIA. - 5 días.</p>" +
              "<p>PRÓRROGA. - 5 días para atender."
          }
        ]
      }
    ],
    cuerpo:
      "<p>{{divisiones}}</p>" +
      "<p>P r e s e n t e s:</p>" +
      "<p>Me refiero a la solicitud de acceso a la información pública gubernamental recibida a través del " +
      "Sistema de Seguimiento de Consulta Ciudadana (SSCC), con número de folio {{folio}}, mediante la cual " +
      "se solicita lo siguiente:</p>" +
      "<p>“{{solicitud}}” (sic)</p>" +
      "{{#otros}}<p>Otros datos para facilitar su información:</p><p>“{{otros}}” (sic)</p>{{/otros}}" +
      "<p>Por lo anterior, agradeceré que en el ámbito de sus respectivas competencias tengan a bien girar sus " +
      "apreciables instrucciones a quien corresponda para que se remita respuesta a esta División, ajustándose " +
      "a los términos requeridos por el peticionario y en los siguientes plazos internos establecidos por el " +
      "{{plazos}}</p>" +
      "<p>Sin otro en particular, reciban un cordial saludo.</p>"
  }
  ,
  {
    id: "padni-observaciones",
    nombre: "Procedimientos PADNI: envío de observaciones de revisión",
    areas: ["DSAA"],
    tipoAsunto: "Atención de correo",
    prioridad: "Media",
    asunto: "Procedimiento {{clave}} ({{revision_texto}} revisión) – Atención de observaciones",
    resumen: "Envío de las observaciones de la {{revision_texto}} revisión del procedimiento {{clave}} a " + TEXTO_DESTINATARIO +
             " para su atención{{#reunion=convocar}}, con reunión de trabajo el {{fechaReunion}}{{/reunion}}.",
    campos: [
      ...CAMPOS_DESTINATARIO,
      ...CAMPOS_PROCEDIMIENTO,
      { id: "visio", etiqueta: "Adjuntos adicionales", tipo: "multiple",
        opciones: [ { valor: "si", texto: "También se adjunta el diagrama de flujo en formato Visio" } ] },
      { id: "precisiones", etiqueta: "Precisiones para el área (opcional)", tipo: "textoLargo", comoLista: true,
        ayuda: "Una precisión por renglón; cada renglón se vuelve una viñeta. Si lo dejas vacío, el párrafo no aparece." },
      { id: "fechaEntrega", etiqueta: "Fecha de entrega de la versión atendida", tipo: "fecha", requerido: true,
        esFechaLimite: true },
      { id: "reunion", etiqueta: "Reunión de trabajo", tipo: "lista", requerido: true,
        opciones: [
          { valor: "ofrecer", texto: "No convocar; ofrecer reunión si la requieren" },
          { valor: "convocar", texto: "Convocar a reunión con la DNMR" }
        ] },
      { id: "modalidad", etiqueta: "Modalidad de la reunión", tipo: "lista", requerido: true,
        mostrarSi: { campo: "reunion", valor: "convocar" },
        opciones: [
          { valor: "presencial", texto: "Presencial" },
          { valor: "teams", texto: "Virtual (Microsoft Teams)" }
        ] },
      { id: "fechaReunion", etiqueta: "Fecha de la reunión", tipo: "fecha", conDia: true, requerido: true,
        mostrarSi: { campo: "reunion", valor: "convocar" } },
      { id: "horaInicio", etiqueta: "Hora de inicio", tipo: "hora", requerido: true,
        mostrarSi: { campo: "reunion", valor: "convocar" } },
      { id: "horaFin", etiqueta: "Hora de término", tipo: "hora", requerido: true,
        mostrarSi: { campo: "reunion", valor: "convocar" } },
      { id: "sala", etiqueta: "Lugar", tipo: "texto", requerido: true,
        sugerencias: ["la sala de juntas Onix de la División de Seguimiento y Atención a Auditorías, ubicada en el piso 6, ala Durango"],
        mostrarSi: { campo: "modalidad", valor: "presencial" } }
    ],
    cuerpo:
      "<p>" + HTML_DESTINATARIO + "</p>" +
      "<p>P r e s e n t e</p>" +
      "<p>En seguimiento al Programa de Actualización de Documentos Normativos Internos (PADNI) y a los trabajos de " +
      "revisión del “{{procedimiento}}”, con clave {{clave}}, adjunto al presente el proyecto con las observaciones " +
      "derivadas de la {{revision_texto}} revisión realizada por {{revisor}}" +
      "{{#visio}}, así como el archivo correspondiente al diagrama de flujo en formato Visio{{/visio}}, " +
      "para su análisis y atención.</p>" +
      "{{#precisiones}}<p>Sobre el particular, le solicito tomar en consideración lo siguiente:</p>{{precisiones}}{{/precisiones}}" +
      "{{#reunion=convocar}}<p>Con la finalidad de agilizar la revisión que nos ocupa, se le convoca a la reunión de " +
      "trabajo que se llevará a cabo de manera conjunta con la División de Normatividad y Mejora Regulatoria el " +
      "{{fechaReunion}}, de {{horaInicio}} a {{horaFin}} hrs., " +
      "{{#modalidad=presencial}}en {{sala}}{{/modalidad}}" +
      "{{#modalidad=teams}}de manera virtual a través de Microsoft Teams; la liga de acceso se compartirá mediante " +
      "la convocatoria correspondiente{{/modalidad}}. " +
      "Le reitero la importancia de asistir con una propuesta del documento sobre la cual se desarrollará la " +
      "reunión.</p>{{/reunion}}" +
      "<p>Por lo anterior, agradeceré que la versión con la atención de las observaciones se remita a esta División " +
      "a mi cargo a más tardar el {{fechaEntrega}}, a fin de continuar con el proceso de actualización normativa " +
      "correspondiente.</p>" +
      "{{^reunion=convocar}}<p>De igual modo, de ser necesario, podrá solicitar por esta vía una reunión de trabajo " +
      "con el área revisora para la atención de dudas o comentarios.</p>{{/reunion}}" +
      "<p>Sin otro particular, reciba un cordial saludo.</p>"
  },
  {
    id: "padni-recordatorio",
    nombre: "Procedimientos PADNI: recordatorio de atención (respuesta en el hilo)",
    areas: ["DSAA"],
    soloTexto: true,
    avisoSoloTexto: "Usa esta plantilla al RESPONDER el correo original del asunto. Solo inserta el texto: " +
                    "no cambia el asunto ni agrega bloque, porque el asunto ya está registrado.",
    campos: [
      ...CAMPOS_DESTINATARIO,
      ...CAMPOS_PROCEDIMIENTO,
      { id: "fechaCorreo", etiqueta: "Fecha del correo en que se enviaron las observaciones", tipo: "fecha",
        requerido: true },
      { id: "entrega", etiqueta: "Nueva fecha de entrega", tipo: "lista", requerido: true,
        opciones: [
          { valor: "brevedad", texto: "A la brevedad" },
          { valor: "fecha", texto: "Fecha específica" }
        ] },
      { id: "nuevaFecha", etiqueta: "Fecha de entrega", tipo: "fecha", requerido: true,
        mostrarSi: { campo: "entrega", valor: "fecha" } }
    ],
    cuerpo:
      "<p>" + HTML_DESTINATARIO + "</p>" +
      "<p>P r e s e n t e</p>" +
      "<p>Hago referencia al correo de fecha {{fechaCorreo}}, mediante el cual se remitieron a su digno cargo las " +
      "observaciones derivadas de la {{revision_texto}} revisión realizada por {{revisor}} al proyecto del " +
      "“{{procedimiento}}”, con clave {{clave}}.</p>" +
      "<p>Sobre el particular, le comento que a la fecha del presente no se ha recibido en esta División la atención " +
      "de las observaciones solicitada, por lo que le solicito nuevamente su amable intervención para que " +
      "{{#entrega=brevedad}}a la brevedad{{/entrega}}{{#entrega=fecha}}a más tardar el {{nuevaFecha}}{{/entrega}} " +
      "se remita a esta División a mi cargo el proyecto con la atención correspondiente, y estar así en posibilidad " +
      "de continuar con el proceso de actualización normativa que nos ocupa.</p>" +
      "<p>Sin otro particular, reciba un cordial saludo.</p>"
  }
  ,
  {
    id: "ci-requerimiento",
    nombre: "Control Interno: requerimiento al área responsable (observaciones de la CTEC)",
    areas: ["DSAA"],
    tipoAsunto: "Atención de correo",
    prioridad: "Alta",
    asunto: "{{tema}} – " + ASUNTO_SCII + " – " + SIGLAS_DESTINATARIO,
    resumen: "Requerimiento a " + SIGLAS_DESTINATARIO + " para atender: {{tema}} (" + ASUNTO_SCII +
             "), a más tardar el {{fechaLimite}} a las {{horaLimite}} hrs.",
    campos: [
      ...CAMPOS_DESTINATARIO,
      CAMPO_SIGLAS,
      ...CAMPOS_SCII,
      { id: "tema", etiqueta: "Tema (para el asunto)", tipo: "texto", requerido: true,
        sugerencias: ["Seguimiento a observaciones de la CTEC sobre medios de verificación",
                      "Comentarios de la CTEC a la Matriz de Administración de Riesgos"] },
      { id: "antecedente", etiqueta: "Qué hizo del conocimiento la CTEC", tipo: "textoLargo", requerido: true,
        placeholder: "los hallazgos y observaciones derivados de la revisión de los medios de verificación incorporados en el repositorio electrónico",
        ayuda: "Continúa la frase “…mediante el cual la CTEC hizo del conocimiento…”. Sin punto final." },
      { id: "adjuntos", etiqueta: "Documentos que se adjuntan (opcional)", tipo: "textoLargo", comoListaNumerada: true,
        ayuda: "Uno por renglón; salen numerados. Ej.: “MARI Proyectos 271126” (formato Excel): contiene la matriz con las propuestas de la CTEC." },
      { id: "solicitud", etiqueta: "Qué se solicita al área", tipo: "textoLargo", requerido: true,
        placeholder: "atienda las observaciones formuladas y realice las adecuaciones, complementaciones y cargas documentales que resulten procedentes",
        ayuda: "Continúa la frase “…para que el personal responsable del proceso…”. Sin punto final." },
      { id: "fechaLimite", etiqueta: "Fecha límite", tipo: "fecha", conDia: true, requerido: true, esFechaLimite: true },
      { id: "horaLimite", etiqueta: "Hora límite", tipo: "hora", requerido: true },
      { id: "plazoCtec", etiqueta: "Origen del plazo", tipo: "multiple",
        opciones: [ { valor: "si", texto: "Es el plazo establecido por la CTEC" } ] },
      { id: "copias", etiqueta: "Al responder, con copia a", tipo: "multiple", opciones: COPIAS_DSAA }
    ],
    cuerpo:
      "<p>" + HTML_DESTINATARIO + "</p>" +
      "<p>P r e s e n t e</p>" +
      "<p>Me refiero a las actividades correspondientes " + INTRO_SCII + ", a cargo del área a su digno cargo.</p>" +
      "<p>Sobre el particular, en seguimiento al correo electrónico de antecedentes, mediante el cual la Coordinación " +
      "Técnica de Evaluación y Control (CTEC) hizo del conocimiento {{antecedente}}" +
      "{{#adjuntos}}, me permito remitir, adjuntos al presente, los documentos proporcionados por dicha instancia, " +
      "conforme a lo siguiente:</p>{{adjuntos}}<p>En ese sentido, se{{/adjuntos}}" +
      "{{^adjuntos}}, se{{/adjuntos}} solicita atentamente girar las instrucciones correspondientes para que el " +
      "personal responsable del proceso {{solicitud}}, a más tardar el {{fechaLimite}} antes de las {{horaLimite}} hrs." +
      "{{#plazoCtec}}, de conformidad con el plazo establecido por la CTEC.{{/plazoCtec}}</p>" +
      "<p>Asimismo, una vez concluida la atención, se solicita notificarlo por este mismo medio al suscrito" +
      "{{#copias}}, marcando copia de conocimiento {{copias_texto}}{{/copias}}, con la finalidad de que esta " +
      "División de Seguimiento y Atención a Auditorías (DSAA) se encuentre en posibilidad de dar seguimiento al " +
      "cumplimiento del requerimiento y realizar las gestiones de coordinación que, en su caso, resulten necesarias.</p>" +
      "<p>Finalmente, esta División reitera su disposición para brindar el apoyo y acompañamiento que resulten " +
      "necesarios, así como para coadyuvar en la atención de cualquier duda o aclaración.</p>" +
      "<p>Sin otro particular, agradezco de antemano su atención, apoyo y colaboración para dar cumplimiento a lo " +
      "solicitado dentro del plazo establecido.</p>" +
      "<p>Saludos cordiales.</p>"
  },
  {
    id: "ci-remision-ctec",
    nombre: "Control Interno: remisión de documentación a la CTEC",
    areas: ["DSAA"],
    sinBloque: true,
    avisoSoloTexto: "Este correo entrega documentación a la CTEC: escribe el asunto y el texto, pero no agrega [SEG] " +
                    "ni el bloque, así que no se registra como pendiente.",
    asunto: "{{#tipoEnvio=alcance}}ALCANCE – {{/tipoEnvio}}Remisión de {{asuntoDocs}} – {{areaOrigen_valor}}",
    campos: [
      { id: "tipoEnvio", etiqueta: "Tipo de envío", tipo: "lista", requerido: true,
        opciones: [
          { valor: "remision", texto: "Remisión" },
          { valor: "alcance", texto: "Alcance a un correo anterior" }
        ] },
      ...CAMPOS_SCII,
      { id: "areaOrigen", etiqueta: "Área que proporcionó la documentación", tipo: "lista", requerido: true,
        opciones: [
          { trato: "Estimado arquitecto", valor: "CCI", texto: "CCI", html: "la Coordinación de Construcción de Infraestructura (CCI)" },
          { trato: "Estimada arquitecta", valor: "CPSI", texto: "CPSI", html: "la Coordinación de Proyectos y Seguimiento Institucional (CPSI)" },
          { valor: "CCI y CPSI", texto: "CCI y CPSI",
            html: "la Coordinación de Construcción de Infraestructura (CCI) y la Coordinación de Proyectos y Seguimiento Institucional (CPSI)" }
        ] },
      { id: "fechaCorreoArea", etiqueta: "Fecha del correo con que el área entregó (opcional)", tipo: "fecha" },
      { id: "asuntoDocs", etiqueta: "Qué se remite (para el asunto)", tipo: "texto", requerido: true,
        placeholder: "MARI 2027 y Nota Metodológica actualizadas",
        sugerencias: ["Matriz de Administración de Riesgos (MARI) y Nota Metodológica",
                      "medios de verificación de la Evaluación del SCII"] },
      { id: "documentos", etiqueta: "Documentos que se adjuntan", tipo: "textoLargo", comoListaNumerada: true, requerido: true,
        ayuda: "Uno por renglón; salen numerados. Ej.: Nota Metodológica (formato Excel): documento actualizado conforme a la MARI." },
      { id: "precisiones", etiqueta: "Precisiones adicionales (opcional)", tipo: "textoLargo",
        ayuda: "Continúa la frase “Asimismo, se hace de su conocimiento que…”. Termina con punto." },
      { id: "pendientes", etiqueta: "Documentación aún pendiente de entregar (opcional)", tipo: "texto",
        placeholder: "la Nota Metodológica de la CPSI",
        ayuda: "Si falta algo por entregar. Sin punto final." }
    ],
    cuerpo:
      "<p>Lic. Maximiliano Ruíz Macías<br>Titular de la Coordinación Técnica de Evaluación y Control</p>" +
      "<p>P r e s e n t e</p>" +
      "{{#tipoEnvio=remision}}<p>Me refiero a las actividades correspondientes " + INTRO_SCII +
      ", a cargo de {{areaOrigen}}.</p><p>Sobre el particular, me{{/tipoEnvio}}" +
      "{{#tipoEnvio=alcance}}<p>En alcance al correo electrónico de antecedentes, relacionado con las actividades " +
      "correspondientes " + INTRO_SCII + ", me{{/tipoEnvio}}" +
      " permito remitir, adjuntos al presente, los archivos proporcionados por {{areaOrigen}}" +
      "{{#fechaCorreoArea}} mediante correo del {{fechaCorreoArea}}{{/fechaCorreoArea}}, conforme a lo siguiente:</p>" +
      "{{documentos}}" +
      "{{#precisiones}}<p>Asimismo, se hace de su conocimiento que {{precisiones}}</p>{{/precisiones}}" +
      "{{#pendientes}}<p>Por otra parte, se encuentra pendiente de remisión a esta División de Seguimiento y Atención " +
      "a Auditorías (DSAA) {{pendientes}}; una vez que sea proporcionada, le será enviada a la brevedad posible." +
      "</p>{{/pendientes}}" +
      "<p>Lo anterior, con la finalidad de que esa Coordinación Técnica se encuentre en posibilidad de llevar a cabo " +
      "la revisión y análisis de la documentación remitida y, en su caso, formular las observaciones y " +
      "recomendaciones que estime procedentes, para dar continuidad a las actividades correspondientes al " +
      "ejercicio {{anio}}.</p>" +
      "<p>Sin otro particular, reciba un cordial saludo.</p>"
  }
  ,
  {
    id: "ciop-solicitud-temas",
    nombre: "CIOP: solicitud de temas para la próxima sesión",
    areas: ["DPC"],
    subareas: ["SDCC"],
    tipoAsunto: "Atención de correo",
    prioridad: "Media",
    asunto: "Solicitud de temas CIOP – " + NOMBRE_SESION,
    resumen: "Solicitud a los integrantes del CIOP de asuntos para la " + NOMBRE_SESION +
             " ({{fechaSesion}}); recepción hasta el {{fechaLimiteTemas}}.",
    campos: [
      ...CAMPOS_SESION_CIOP,
      { id: "fechaSesion", etiqueta: "Fecha de la sesión", tipo: "fecha", conDia: true, requerido: true },
      { id: "calendario", etiqueta: "Origen de la fecha", tipo: "multiple",
        opciones: [ { valor: "si", texto: "La sesión está en el Calendario de Sesiones Ordinarias" } ],
        ayuda: "Desmárcalo para sesiones extraordinarias o fuera de calendario." },
      { id: "fechaLimiteTemas", etiqueta: "Fecha límite para recibir asuntos", tipo: "fecha", conDia: true,
        requerido: true, esFechaLimite: true }
    ],
    cuerpo:
      "<p>Estimados Miembros Titulares, Suplentes e Invitados del<br>Comité Institucional de Obras Públicas (CIOP)</p>" +
      "<p>{{_saludo}}</p>" +
      "<p>" + INSTRUCCION_SECRETARIO + ", me permito informarles que" +
      "{{#calendario}}, conforme al Calendario de Sesiones Ordinarias {{anioSesion}} del CIOP,{{/calendario}} " +
      "se tiene programada la " + NOMBRE_SESION + " para el {{fechaSesion}}, por lo que agradeceré a ustedes su " +
      "amable apoyo, a fin de comunicar si cuentan con algún asunto a presentar ante el Comité para la citada sesión, " +
      "solicitando, en su caso, que sea remitido con el soporte correspondiente, con la finalidad de consolidar y " +
      "preparar la carpeta de manera oportuna.</p>" +
      "<p>No omito mencionar que la fecha límite para la recepción de asuntos será el {{fechaLimiteTemas}}.</p>" +
      "<p>Sin otro particular, hago propicia la ocasión para enviarles un cordial saludo.</p>" +
      "<p>A t e n t a m e n t e,</p>"
  },
  {
    id: "ciop-diferimiento",
    nombre: "CIOP: aviso de sesión diferida",
    areas: ["DPC"],
    subareas: ["SDCC"],
    sinBloque: true,
    asunto: "Se difiere la " + NOMBRE_SESION + " CIOP",
    campos: [
      ...CAMPOS_SESION_CIOP,
      { id: "fechaProgramada", etiqueta: "Fecha para la que estaba programada", tipo: "fecha", requerido: true },
      { id: "nuevamente", etiqueta: "Diferimientos anteriores", tipo: "multiple",
        opciones: [ { valor: "si", texto: "Ya se había diferido antes (agrega «nuevamente»)" } ],
        ayuda: "Si ya se había diferido, pon arriba la última fecha que se avisó." },
      { id: "motivo", etiqueta: "Motivo", tipo: "texto", requerido: true, placeholder: "motivos de agenda",
        sugerencias: ["motivos de agenda", "causas de fuerza mayor", "la falta de quórum"] },
      { id: "fechaSesion", etiqueta: "Nueva fecha de la sesión", tipo: "fecha", conDia: true, requerido: true },
      { id: "horaSesion", etiqueta: "Hora", tipo: "hora", requerido: true },
      { id: "lugar", etiqueta: "Lugar", tipo: "texto", requerido: true,
        placeholder: "la sala de juntas del PH, del edificio Durango 291, Colonia Roma Norte, Alcaldía Cuauhtémoc",
        sugerencias: ["la sala de juntas del PH, del edificio Durango 291, Colonia Roma Norte, Alcaldía Cuauhtémoc"] },
      { id: "virtual", etiqueta: "Modalidad", tipo: "multiple",
        opciones: [ { valor: "si", texto: "Hay asistentes en modalidad virtual" } ],
        ayuda: "Agrega «en modalidad presencial o virtual, en el caso de quienes así lo determinaron e informaron»." }
    ],
    cuerpo:
      "<p>Estimados Miembros Titulares, Suplentes e Invitados del<br>Comité Institucional de Obras Públicas (CIOP)</p>" +
      "<p>{{_saludo}}</p>" +
      "<p>" + INSTRUCCION_SECRETARIO + ", con fundamento en la sexta viñeta del numeral 7.3.2 “Funciones del " +
      "Secretario Técnico” del Manual de Integración y Funcionamiento de los Comités de Obras Públicas del IMSS, me " +
      "permito informarles que la " + NOMBRE_SESION + " del CIOP, programada para el {{fechaProgramada}}, se difiere" +
      "{{#nuevamente}} nuevamente{{/nuevamente}} por {{motivo}}, para llevarse a cabo el próximo {{fechaSesion}} a las " +
      "{{horaSesion}} horas, en {{lugar}}.</p>" +
      "<p>Derivado de lo anterior, se agradece su comprensión y amable apoyo para contar con su asistencia a la reunión " +
      "de referencia{{#virtual}} en modalidad presencial o virtual, en el caso de quienes así lo determinaron e " +
      "informaron{{/virtual}}.</p>" +
      "<p>Sin otro particular, hago propicia la ocasión para enviarles un cordial saludo.</p>" +
      "<p>A t e n t a m e n t e,</p>"
  },
  {
    id: "ciop-revision-acta",
    nombre: "CIOP: envío de acta para revisión",
    areas: ["DPC"],
    subareas: ["SDCC"],
    tipoAsunto: "Atención de correo",
    prioridad: "Media",
    asunto: "Envío de acta para revisión – " + NOMBRE_SESION + " CIOP",
    resumen: "Envío del acta de la " + NOMBRE_SESION + " del CIOP para revisión de los asistentes; comentarios a " +
             "más tardar el {{fechaLimiteComentarios}}.",
    campos: [
      ...CAMPOS_SESION_CIOP,
      { id: "fechaCelebrada", etiqueta: "Fecha en que se celebró la sesión", tipo: "fecha", requerido: true },
      { id: "fechaLimiteComentarios", etiqueta: "Fecha límite para enviar comentarios", tipo: "fecha", conDia: true,
        requerido: true, esFechaLimite: true }
    ],
    cuerpo:
      "<p>Estimados integrantes Titulares y Suplentes del<br>Comité Institucional de Obras Públicas (CIOP)</p>" +
      "<p>{{_saludo}}</p>" +
      "<p>" + INSTRUCCION_SECRETARIO + ", me permito hacer llegar en versión editable el Acta de la " +
      NOMBRE_SESION_NUMERO + " del CIOP, celebrada el {{fechaCelebrada}}, con la finalidad de solicitar su amable " +
      "apoyo para que sea revisada en su carácter de asistentes, realizando los comentarios que consideren " +
      "pertinentes por este medio, a fin de que posteriormente sea impresa y enviada para recabar sus firmas " +
      "autógrafas, en cumplimiento a lo dispuesto en el Manual de Integración y Funcionamiento de los Comités de " +
      "Obras Públicas del IMSS, numerales 7.3.2. “Funciones del Secretario Técnico”, viñeta cuatro, y 7.3.3. " +
      "“Funciones de las y los Vocales”, viñeta tres.</p>" +
      "<p>Derivado de lo anterior, mucho agradeceré su apoyo para que dichos comentarios se envíen a más tardar el " +
      "{{fechaLimiteComentarios}}.</p>" +
      "<p>Sin otro particular, hago propicia la ocasión para enviarles un cordial saludo.</p>" +
      "<p>A t e n t a m e n t e,</p>"
  }
  ,
  {
    id: "dpc-formalizado",
    nombre: "Contratos: envío de contrato o convenio formalizado al área requirente",
    areas: ["DPC"],
    subareas: ["SDCC"],
    sinBloque: true,
    avisoSoloTexto: "Este correo es informativo: escribe el asunto y el texto, pero no agrega [SEG] ni el bloque, " +
                    "así que no se registra como pendiente.",
    asunto: "Se envía {{documento_valor}} formalizado {{compromiso}}{{#nombreCorto}} {{nombreCorto}}{{/nombreCorto}}",
    campos: [
      ...CAMPOS_INSTRUMENTO,
      ...CAMPOS_DESTINATARIOS_MULTIPLE,
      CAMPO_INSTRUCCION,
      CAMPO_COMPROMISO,
      { ...CAMPO_NOMBRE_CORTO, placeholder: "PI Parangaricutiro" },
      { id: "cuandoFirma", etiqueta: "Fecha de firma", tipo: "lista", requerido: true,
        opciones: [
          { valor: "hoy", texto: "Hoy (“el día de hoy”)" },
          { valor: "otra", texto: "Otra fecha" },
          { valor: "sin", texto: "No mencionar la fecha" }
        ] },
      { id: "fechaFirma", etiqueta: "Fecha en que se firmó", tipo: "fecha", requerido: true,
        mostrarSi: { campo: "cuandoFirma", valor: "otra" } },
      { id: "anexos", etiqueta: "Además del documento, se envía", tipo: "multiple",
        opciones: [
          { valor: "caratula", texto: "Carátula", enFrase: "la carátula" },
          { valor: "programaEjec", texto: "Programa de ejecución", enFrase: "el programa de ejecución" },
          { valor: "programaGral", texto: "Programa general de trabajo", enFrase: "el programa general de trabajo" },
          { valor: "dictamen", texto: "Dictamen técnico", enFrase: "el dictamen técnico" }
        ] }
    ],
    cuerpo:
      "<p>{{destinatarios}}</p>" +
      "<p>P r e s e n t e" + S_PLURAL.replace("s{{", " s{{") + "</p>" +
      "<p>{{destinatarios.trato}}, por instrucciones {{instruccion}}, me permito informarle" + S_PLURAL + " que " +
      "{{#cuandoFirma=hoy}}el día de hoy {{/cuandoFirma}}{{#cuandoFirma=otra}}el {{fechaFirma}} {{/cuandoFirma}}" +
      "se firmó electrónicamente el " + DESC_INSTRUMENTO +
      ", compromiso {{compromiso}}, relativo a “{{objeto}}”, el cual se adjunta para pronta referencia " +
      "y se puede consultar junto con sus anexos en la dirección electrónica: " +
      "<a href=\"https://upcp-compranet.buengobierno.gob.mx/\">https://upcp-compranet.buengobierno.gob.mx/</a>.</p>" +
      "{{#anexos}}<p>Asimismo, envío {{anexos_texto}}.</p>{{/anexos}}" +
      "<p>Agradeciendo su atención, {{#destinatarios=varios}}les{{/destinatarios}}{{^destinatarios=varios}}le{{/destinatarios}} " +
      "envío un cordial saludo.</p>"
  }
  ,
  {
    id: "dpc-revision-dj",
    nombre: "Contratos: solicitud de revisión jurídica y dictaminación (DJCC)",
    areas: ["DPC"],
    subareas: ["SDCC"],
    tipoAsunto: TIPO_ASUNTO_INSTRUMENTO,
    prioridad: "Alta",
    asunto: "Atenta solicitud de revisión de {{documento_valor}} {{compromiso}}{{#nombreCorto}} {{nombreCorto}}{{/nombreCorto}}",
    resumen: "Solicitud a la DJCC de revisión legal y dictaminación del {{documento_valor}} {{compromiso}}" +
             "{{#nombreCorto}} ({{nombreCorto}}){{/nombreCorto}}; formalización programada para el {{fechaFormalizacion}}.",
    campos: [
      CAMPO_INSTRUCCION,
      ...CAMPOS_INSTRUMENTO,
      CAMPO_COMPROMISO,
      CAMPO_NOMBRE_CORTO,
      { ...CAMPO_FECHA_FORMALIZACION, esFechaLimite: true }
    ],
    cuerpo:
      "<p>" + HTML_DJCC + "</p>" +
      "<p>P r e s e n t e</p>" +
      "<p>Estimada licenciada, por instrucciones {{instruccion}}, en términos del artículo 277 F de la Ley del Seguro " +
      "Social y del numeral 5.32 de las Políticas, Bases y Lineamientos en Materia de Obras Públicas y Servicios " +
      "Relacionados con las Mismas del Instituto Mexicano del Seguro Social, me permito compartir para revisión legal " +
      "y dictaminación el proyecto de " + DESC_INSTRUMENTO + ", respecto del “{{objeto}}”, el cual fue elaborado de " +
      "conformidad con el modelo de {{documento_valor}} aplicable que se encuentra publicado en la plataforma " +
      "ComprasMX.</p>" +
      "<p>En la siguiente liga se integra la documentación soporte, a fin de contar con sus valiosos comentarios y/o " +
      "visto bueno: " + LIGA_PENDIENTE + "</p>" +
      "<p>No omito comentarle que la formalización de dicho instrumento se deberá realizar a través de la plataforma " +
      "ComprasMX el próximo {{fechaFormalizacion}}.</p>" +
      "<p>Finalmente, le comento que se verificará que las opiniones de cumplimiento del SAT, IMSS e INFONAVIT estén " +
      "vigentes al momento de la firma del instrumento jurídico de referencia.</p>" +
      "<p>Cualquier duda o comentario, quedo a sus órdenes.</p>" +
      "<p>Sin otro particular, aprovecho la ocasión para enviarle un cordial saludo.</p>"
  },
  {
    id: "dpc-reenvio-dj",
    nombre: "Contratos: reenvío a DJCC con atención de precisiones (respuesta en el hilo)",
    areas: ["DPC"],
    subareas: ["SDCC"],
    soloTexto: true,
    avisoSoloTexto: "Usa esta plantilla al RESPONDER el correo de la DJCC con sus precisiones. Solo inserta el texto: " +
                    "no cambia el asunto ni agrega bloque, porque la solicitud ya está registrada.",
    campos: [
      CAMPO_INSTRUCCION,
      ...CAMPOS_INSTRUMENTO,
      { id: "subcarpeta", etiqueta: "Subcarpeta con documentos adicionales (opcional)", tipo: "texto",
        sugerencias: ["Documentos revisión DJ"],
        ayuda: "Si agregaste documentos a la carpeta compartida. Si lo dejas vacío, ese párrafo no aparece." },
      { id: "documentos", etiqueta: "Documentos agregados en la subcarpeta", tipo: "textoLargo", comoListaNumerada: true,
        requerido: true, mostrarSi: { campo: "subcarpeta", conValor: true },
        ayuda: "Uno por renglón; salen numerados." },
      { id: "reenviarLiga", etiqueta: "Liga a la carpeta", tipo: "multiple",
        opciones: [ { valor: "si", texto: "Incluir párrafo para reenviar la liga" } ],
        ayuda: "Deja el espacio <insertar liga aquí> para que pegues el vínculo de la carpeta." },
      { id: "cambios", etiqueta: "Cambios realizados al proyecto (opcional)", tipo: "textoLargo", comoLista: true,
        ayuda: "Uno por renglón; salen como viñetas. Ej.: Se modificó la declaración II.8, a fin de incluir “Demarcación Territorial” en lugar de “Alcaldía”." },
      CAMPO_FECHA_FORMALIZACION
    ],
    cuerpo:
      "<p>" + HTML_DJCC + "</p>" +
      "<p>P r e s e n t e</p>" +
      "<p>Estimada licenciada, por instrucciones {{instruccion}}, envío nuevamente para su consideración y " +
      "dictaminación jurídica el proyecto de " + DESC_INSTRUMENTO + ", respecto del “{{objeto}}”, el cual incluye la " +
      "atención de las precisiones y comentarios amablemente formulados mediante el correo que antecede.</p>" +
      "{{#subcarpeta}}<p>Asimismo, le comento que en la carpeta compartida previamente enviada se incluyó una " +
      "subcarpeta denominada “{{subcarpeta}}”, en la cual se adjuntó lo siguiente:</p>{{documentos}}{{/subcarpeta}}" +
      "{{#reenviarLiga}}<p>Envío nuevamente el enlace para pronta referencia: " + LIGA_PENDIENTE + "</p>{{/reenviarLiga}}" +
      "{{#cambios}}<p>Finalmente, me permito comentar lo siguiente:</p>{{cambios}}{{/cambios}}" +
      "<p>Derivado de lo anterior, quedo en espera de su autorizada opinión, a fin de que, de estimarlo procedente, " +
      "se emita la dictaminación jurídica y, en su caso, el visto bueno del {{documento_valor}} que nos ocupa, a fin " +
      "de proceder a su formalización a través de la plataforma ComprasMX el próximo {{fechaFormalizacion}}.</p>" +
      "<p>Sin otro particular, le envío un cordial saludo.</p>"
  }
  ,
  {
    id: "sdpc-junta-aclaraciones",
    nombre: "Licitaciones: junta de aclaraciones (respuestas y asistente de las áreas)",
    areas: ["DPC"],
    subareas: ["SDPC"],
    tipoAsunto: "Requerimiento de información",
    prioridad: "Alta",
    asunto: "Solicitudes de aclaración {{numJunta_texto}} Junta de Aclaraciones {{numProcedimiento}}" + SUFIJO_NOMBRE_CORTO,
    resumen: "Solicitud a las áreas de respuestas a las preguntas de la {{numJunta_texto}} Junta de Aclaraciones del " +
             "procedimiento {{numProcedimiento}}" + SUFIJO_NOMBRE_CORTO + " y designación de asistente; respuestas a más " +
             "tardar el {{fechaRespuestas}} a las {{horaRespuestas}} horas.",
    campos: [
      CAMPO_INSTRUCCION,
      { id: "numJunta", etiqueta: "Junta de aclaraciones", tipo: "lista", requerido: true,
        opciones: [
          { valor: "1", texto: "Primera" }, { valor: "2", texto: "Segunda" }, { valor: "3", texto: "Tercera" },
          { valor: "4", texto: "Cuarta" }, { valor: "5", texto: "Quinta" }
        ] },
      ...CAMPOS_PROCEDIMIENTO_CONTRATACION,
      { id: "fechaJunta", etiqueta: "Fecha de la junta", tipo: "fecha", conDia: true, requerido: true },
      { id: "horaJunta", etiqueta: "Hora de la junta", tipo: "hora", requerido: true },
      { id: "fechaRespuestas", etiqueta: "Fecha límite para enviar respuestas", tipo: "fecha", conDia: true,
        requerido: true, esFechaLimite: true },
      { id: "horaRespuestas", etiqueta: "Hora límite para enviar respuestas", tipo: "hora", requerido: true },
      { id: "eventos", etiqueta: "Eventos adicionales", tipo: "multiple",
        opciones: [
          { valor: "revision", texto: "Sesión de revisión de las respuestas" },
          { valor: "continuacion", texto: "Continuación de la junta" }
        ] },
      { id: "fechaRevision", etiqueta: "Fecha de la sesión de revisión", tipo: "fecha", conDia: true, requerido: true,
        mostrarSi: { campo: "eventos", valor: "revision", contiene: true } },
      { id: "horaRevision", etiqueta: "Hora de la sesión de revisión", tipo: "hora", requerido: true,
        mostrarSi: { campo: "eventos", valor: "revision", contiene: true } },
      { id: "fechaContinuacion", etiqueta: "Fecha de la continuación", tipo: "fecha", conDia: true, requerido: true,
        mostrarSi: { campo: "eventos", valor: "continuacion", contiene: true } },
      { id: "horaContinuacion", etiqueta: "Hora de la continuación", tipo: "hora", requerido: true,
        mostrarSi: { campo: "eventos", valor: "continuacion", contiene: true } }
    ],
    cuerpo:
      "<p>COORDINACIONES, DIVISIONES Y SUBJEFATURAS DE DIVISIÓN<br>PRESENTES</p>" +
      "<p>Me refiero a la {{numJunta_texto}} Junta de Aclaraciones del procedimiento de contratación a través de " +
      DESC_PROCEDIMIENTO + ".</p>" +
      "<p>Al respecto, y por instrucciones {{instruccion}}, solicito de la manera más atenta lo siguiente:</p>" +
      "<ol>" +
      "<li>De conformidad con lo establecido en el artículo 35 de la LOPSRM, el o los representantes del Área " +
      "Requirente deberán estar presentes en el evento de Junta de Aclaraciones, siendo estas las personas servidoras " +
      "públicas que firmarán el Acta que para tal efecto se formule; por lo anterior, se solicita designar a la persona " +
      "que asistirá al acto de la {{numJunta_texto}} Junta de Aclaraciones, programada para el {{fechaJunta}} a las " +
      "{{horaJunta}} horas, " + SALA_LICITACIONES + ".</li>" +
      "<li>Se envía archivo en formato Excel que contiene las solicitudes de aclaración realizadas por los licitantes, " +
      "para que, en el ámbito de su competencia, otorguen las respuestas de forma clara y precisa a las dudas y " +
      "planteamientos realizados por los interesados (de no existir preguntas en el ámbito de su competencia, deberá " +
      "señalarse lo conducente).</li>" +
      "<li>Se solicita que las respuestas sean enviadas a través de este mismo medio a más tardar el {{fechaRespuestas}} " +
      "a las {{horaRespuestas}} horas" +
      "{{#fechaRevision}}, para estar en posibilidad de integrarlas para la sesión de revisión de las respuestas, que se " +
      "llevará a cabo el {{fechaRevision}} a las {{horaRevision}} horas{{/fechaRevision}}.</li>" +
      "{{#fechaContinuacion}}<li>Asimismo, se cita a los involucrados el {{fechaContinuacion}} a las " +
      "{{horaContinuacion}} horas, para llevar a cabo la Continuación de la {{numJunta_texto}} Junta de Aclaraciones " +
      SALA_LICITACIONES + ".</li>{{/fechaContinuacion}}" +
      "</ol>" +
      "<p>Es importante destacar que la persona designada debe contar con su Firma Electrónica Avanzada “e.firma”, con " +
      "la finalidad de firmar a través del Sistema ComprasMX una vez que concluya el evento (en la sesión de cierre).</p>" +
      "<p>Sin más por el momento, agradecemos de antemano su valioso apoyo.</p>" +
      "<p>Saludos cordiales.</p>"
  },
  {
    id: "sdpc-evaluacion",
    nombre: "Licitaciones: solicitud de evaluación de proposiciones al área",
    areas: ["DPC"],
    subareas: ["SDPC"],
    tipoAsunto: "Requerimiento de información",
    prioridad: "Alta",
    asunto: "Evaluación {{numProcedimiento}}" + SUFIJO_NOMBRE_CORTO,
    resumen: "Solicitud de evaluación {{^etapa=unica}}de la {{etapa_texto}} {{/etapa}}de las proposiciones del " +
             "procedimiento {{numProcedimiento}}" + SUFIJO_NOMBRE_CORTO + "; área evaluadora: " +
             "{{^destinatario=otro}}{{destinatario_valor}}{{/destinatario}}{{#destinatario=otro}}{{destNombre}}{{/destinatario}}.",
    campos: [
      ...CAMPOS_DESTINATARIO,
      ...CAMPOS_PROCEDIMIENTO_CONTRATACION,
      { id: "numProposiciones", etiqueta: "Proposiciones recibidas", tipo: "numero", requerido: true, placeholder: "11" },
      { id: "etapa", etiqueta: "Etapa a evaluar", tipo: "lista", requerido: true,
        opciones: [
          { valor: "unica", texto: "Evaluación sin etapas" },
          { valor: "1", texto: "ETAPA 1" }, { valor: "2", texto: "ETAPA 2" }, { valor: "3", texto: "ETAPA 3" }
        ] },
      { id: "oficioSABG", etiqueta: "Oficio de autorización de la SABG (evaluación por etapas)", tipo: "texto",
        requerido: true, placeholder: "UCP/230/251/2026",
        mostrarSi: { campo: "etapa", valor: ["1", "2", "3"] } },
      { id: "fechaSABG", etiqueta: "Fecha del oficio de la SABG", tipo: "fecha", requerido: true,
        mostrarSi: { campo: "etapa", valor: ["1", "2", "3"] } },
      { id: "oficioFisico", etiqueta: "Oficio con que se entregará la documentación en físico (opcional)", tipo: "texto",
        placeholder: "09 53 84 61 1G61/2026/1066" },
      { id: "fechaLimiteEval", etiqueta: "Fecha límite para la evaluación", tipo: "fecha", conDia: true,
        requerido: true, esFechaLimite: true },
      { id: "mencionarFecha", etiqueta: "Fecha límite en el texto", tipo: "multiple",
        opciones: [ { valor: "si", texto: "Mencionar la fecha límite en el correo" } ],
        ayuda: "Si no la marcas, la fecha solo se usa para el seguimiento." }
    ],
    cuerpo:
      "<p>" + HTML_DESTINATARIO + "</p>" +
      "<p>P r e s e n t e</p>" +
      "<p>Con relación al procedimiento de contratación a través de " + DESC_PROCEDIMIENTO + ", le comento que en el " +
      "“Acto de Presentación y Apertura de Proposiciones” " +
      "{{#numProposiciones=1}}se recibió 1 proposición electrónica{{/numProposiciones}}" +
      "{{^numProposiciones=1}}se recibieron {{numProposiciones}} proposiciones electrónicas{{/numProposiciones}} " +
      "a través de la Plataforma ComprasMX.</p>" +
      "<p>Atento a lo anterior, la documentación presentada por los licitantes se encuentra alojada en la siguiente liga " +
      "electrónica: " + LIGA_PENDIENTE + "</p>" +
      "<p>Lo anterior, a fin de que, en el ámbito de sus atribuciones, lleve a cabo la evaluación correspondiente " +
      "{{^etapa=unica}}de la {{etapa_texto}} {{/etapa}}de las proposiciones presentadas por los licitantes" +
      "{{^etapa=unica}}, misma que se realizará de conformidad con las etapas establecidas en la convocatoria, así como " +
      "con la autorización emitida por la Secretaría Anticorrupción y Buen Gobierno mediante oficio No. {{oficioSABG}} " +
      "de fecha {{fechaSABG}}{{/etapa}}" +
      "{{#mencionarFecha}}, a más tardar el {{fechaLimiteEval}}{{/mencionarFecha}}.</p>" +
      "{{#oficioFisico}}<p>En breve le será entregado de manera física el oficio {{oficioFisico}}, mediante el cual se " +
      "remite la documentación de los licitantes.</p>{{/oficioFisico}}" +
      "<p>Sin más por el momento, le envío un cordial saludo.</p>"
  },
  {
    id: "sdpc-msppi",
    nombre: "Licitaciones: envío mensual de información MSPPI y datos relevantes (respuesta en el hilo)",
    areas: ["DPC"],
    subareas: ["SDPC"],
    soloTexto: true,
    avisoSoloTexto: "Usa esta plantilla al REENVIAR o RESPONDER el correo con la solicitud mensual. Solo inserta el texto: " +
                    "no cambia el asunto ni agrega bloque, porque es la entrega de lo que se pidió.",
    campos: [
      { ...CAMPO_INSTRUCCION, opciones: [CAMPO_INSTRUCCION.opciones[1], CAMPO_INSTRUCCION.opciones[0]] },
      { id: "fechaCorte", etiqueta: "Fecha de corte", tipo: "fecha", requerido: true },
      { id: "datosRelevantes", etiqueta: "Datos relevantes de contratos del mes", tipo: "lista", requerido: true,
        opciones: [
          { valor: "adjuntos", texto: "Se adjuntan los datos relevantes" },
          { valor: "sinContratos", texto: "No hubo contratos adjudicados en el mes" }
        ] }
    ],
    cuerpo:
      "<p>" + TITULARES.find(t => t.valor === "DEAF").html + "</p>" +
      "<p>Por instrucciones {{instruccion}}, y con relación al correo que antecede, envío el archivo que contiene la " +
      "información relacionada con el seguimiento mensual a los Programas y Proyectos de Inversión que solicita la " +
      "Secretaría de Hacienda y Crédito Público a través del portal denominado “Módulo de Seguimiento de Programas y " +
      "Proyectos de Inversión (MSPPI)”, con fecha de corte al {{fechaCorte}}.</p>" +
      "{{#datosRelevantes=adjuntos}}<p>Asimismo, encontrará adjuntos al presente los archivos que contienen los Datos " +
      "Relevantes de los contratos adjudicados durante el mes de {{fechaCorte.mes}} del presente año.</p>{{/datosRelevantes}}" +
      "{{#datosRelevantes=sinContratos}}<p>Asimismo, le informo que durante el mes de {{fechaCorte.mes}} del presente año " +
      "no se adjudicaron contratos.</p>{{/datosRelevantes}}" +
      "<p>Sin otro particular, quedo de usted.</p>" +
      "<p>Saludos cordiales.</p>"
  },
  {
    id: "sdpc-solicitud-cotizacion",
    nombre: "Licitaciones: solicitud de cotización a contratista (adjudicación directa)",
    areas: ["DPC"],
    subareas: ["SDPC"],
    sinBloque: true,
    avisoSoloTexto: "Este correo va a un contratista externo: escribe el asunto y el texto, pero no agrega [SEG] ni el " +
                    "bloque. El seguimiento del procedimiento se lleva en ComprasMX.",
    asunto: "Solicitud de Cotización No. {{numProcedimiento}}",
    campos: [
      { id: "contratista", etiqueta: "Nombre del contratista (con grado o razón social)", tipo: "texto", requerido: true,
        placeholder: "ING. NOMBRE APELLIDO APELLIDO" },
      { id: "domicilio", etiqueta: "Domicilio", tipo: "textoLargo", requerido: true,
        placeholder: "Calle …, No. …\nColonia …, C.P. …, Municipio, Estado",
        ayuda: "Respeta los renglones: cada uno sale en una línea." },
      { id: "correoContratista", etiqueta: "Correo del contratista (opcional, para el encabezado)", tipo: "texto" },
      { id: "telefono", etiqueta: "Teléfono (opcional)", tipo: "texto" },
      { id: "caracter", etiqueta: "Carácter de la adjudicación", tipo: "lista", requerido: true,
        opciones: [
          { valor: "nacional", texto: "Nacional", html: "NACIONAL" },
          { valor: "internacional", texto: "Internacional", html: "INTERNACIONAL" }
        ] },
      { id: "numProcedimiento", etiqueta: "Número de procedimiento", tipo: "texto", requerido: true,
        placeholder: "AO-50-GYR-050GYR119-N-81-2026",
        patron: "^[A-Z]{2}-[0-9]{2}-[A-Z0-9]{3}-[A-Z0-9]+-[A-Z]-[0-9]+-[0-9]{4}$",
        mensajePatron: "El número de procedimiento debe tener el formato AO-50-GYR-050GYR119-N-81-2026 (en mayúsculas)." },
      CAMPO_CONDICION_PAGO,
      { id: "objeto", etiqueta: "Trabajos (sin comillas, como en la solicitud de cotización)", tipo: "textoLargo",
        requerido: true, placeholder: "SERVICIO DE DIRECTOR RESPONSABLE DE OBRA, …" },
      { id: "numOficio", etiqueta: "Oficio de solicitud de cotización que se adjunta", tipo: "texto", requerido: true,
        placeholder: "09 53 84 61 1G60/2026/0480" }
    ],
    cuerpo:
      "<p>{{contratista}}<br>{{domicilio}}" +
      "{{#correoContratista}}<br>Correo: {{correoContratista}}{{/correoContratista}}" +
      "{{#telefono}}<br>Teléfono: {{telefono}}{{/telefono}}</p>" +
      "<p>P r e s e n t e</p>" +
      "<p>Con fundamento en el artículo 134 de la Constitución Política de los Estados Unidos Mexicanos; en los artículos " +
      "27, fracción III, 43, 44 Bis y 45, fracción I, de la Ley de Obras Públicas y Servicios Relacionados con las " +
      "Mismas y demás correlativos, así como en lo señalado en el numeral 5.21, apartado a., último párrafo, de las " +
      "Políticas, Bases y Lineamientos en Materia de Obras Públicas y Servicios Relacionados con las Mismas del " +
      "Instituto Mexicano del Seguro Social, la Coordinación de Contratación de Obra Pública y Servicios llevará a cabo " +
      "el procedimiento de contratación a través de ADJUDICACIÓN DIRECTA DE CARÁCTER {{caracter}}, número " +
      "{{numProcedimiento}}, bajo la condición de pago {{condicionPago}}, para realizar los trabajos correspondientes " +
      "al “{{objeto}}”.</p>" +
      "<p>Atento a lo anterior, la documentación relacionada con el presente procedimiento de contratación podrá " +
      "obtenerla a través de su sesión en la Plataforma ComprasMX, debiendo elaborar su proposición conforme a lo " +
      "solicitado en la Solicitud de Cotización y sus anexos, mismos que contienen las bases y requisitos de " +
      "participación.</p>" +
      "<p>Asimismo, se adjunta al presente correo el oficio de solicitud de cotización número {{numOficio}}.</p>" +
      "<p>No omito comentarle que la entrega de la proposición será de forma electrónica, misma que deberá enviar a " +
      "través del Sistema ComprasMX.</p>" +
      "<p>Favor de acusar de recibido y confirmar la aceptación de participar en el presente procedimiento.</p>" +
      "<p>Sin nada más que agregar, reciba un cordial saludo.</p>"
  }
  ,
  {
    id: "im-consultas-contratistas",
    nombre: "Investigación de mercado: consultas de posibles contratistas al área requirente",
    areas: ["DPC"],
    subareas: ["IM"],
    tipoAsunto: "Requerimiento de información",
    prioridad: "Alta",
    asunto: "Consultas de posibles contratistas – Investigación de Mercado #{{numIM}}, Oficio No. {{oficioIM}}",
    resumen: "Solicitud a {{^destinatario=otro}}{{destinatario_valor}}{{/destinatario}}{{#destinatario=otro}}{{destNombre}}{{/destinatario}} " +
             "de respuestas a {{numConsultas}} consulta{{^numConsultas=1}}s{{/numConsultas}} de posibles contratistas de la " +
             "Investigación de Mercado #{{numIM}}; respuestas a más tardar el {{fechaRespuesta}} a las {{horaRespuesta}} horas.",
    campos: [
      ...CAMPOS_DESTINATARIO,
      { ...CAMPO_INSTRUCCION, opciones: [CAMPO_INSTRUCCION.opciones[1], CAMPO_INSTRUCCION.opciones[0]] },
      { id: "numIM", etiqueta: "Número de investigación de mercado", tipo: "texto", requerido: true,
        placeholder: "130/2026", patron: "^[0-9]+/20[0-9]{2}$", mensajePatron: "El número debe tener el formato 130/2026." },
      { id: "oficioIM", etiqueta: "Oficio de solicitud de la investigación", tipo: "texto", requerido: true,
        placeholder: "09 53 84 61 1G61/2026/0905" },
      { id: "objeto", etiqueta: "Trabajos o servicios (sin comillas)", tipo: "textoLargo", requerido: true,
        placeholder: "SERVICIO DE DIRECTOR RESPONSABLE DE OBRA, …" },
      { id: "escenarios", etiqueta: "Escenarios de plazo de ejecución (opcional)", tipo: "texto",
        placeholder: "40 y 60 días naturales",
        ayuda: "Si la investigación tiene escenarios. Si lo dejas vacío, esa frase no aparece." },
      { id: "fechaEnvioCotizacion", etiqueta: "Fecha en que se envió la solicitud de cotización", tipo: "fecha", requerido: true },
      { id: "fechaLimiteConsultas", etiqueta: "Fecha límite para remitir consultas", tipo: "fecha", requerido: true },
      { id: "fechaLimiteCotizacion", etiqueta: "Fecha límite para remitir la cotización", tipo: "fecha", requerido: true },
      { id: "numConsultas", etiqueta: "Consultas recibidas", tipo: "numero", requerido: true, placeholder: "17" },
      { id: "fechaRespuesta", etiqueta: "Fecha límite para que el área responda", tipo: "fecha", conDia: true,
        requerido: true, esFechaLimite: true },
      { id: "horaRespuesta", etiqueta: "Hora límite para que el área responda", tipo: "hora", requerido: true },
      { id: "precisiones", etiqueta: "Precisiones (opcional)", tipo: "textoLargo", comoLista: true,
        ayuda: "Una por renglón; salen como viñetas. Ej.: La consulta 16 se refiere al formato de cotización y será atendida por la DIMOP." }
    ],
    cuerpo:
      "<p>" + HTML_DESTINATARIO + "</p>" +
      "<p>P r e s e n t e</p>" +
      "<p>Por instrucciones {{instruccion}}, me refiero a la solicitud de elaboración de la Investigación de Mercado " +
      "#{{numIM}} (oficio No. {{oficioIM}}) para la contratación de los trabajos y/o servicios del “{{objeto}}”" +
      "{{#escenarios}}, en sus escenarios de plazo de ejecución de {{escenarios}}{{/escenarios}}.</p>" +
      "<p>Sobre el particular, le informo que la solicitud de cotización se envió a los posibles contratistas el " +
      "{{fechaEnvioCotizacion}}, con fecha límite para remitir consultas el {{fechaLimiteConsultas}} y para remitir la " +
      "cotización el {{fechaLimiteCotizacion}}. Dentro del plazo de consultas " +
      "{{#numConsultas=1}}se recibió 1 consulta{{/numConsultas}}" +
      "{{^numConsultas=1}}se recibieron {{numConsultas}} consultas{{/numConsultas}} de parte de los posibles contratistas.</p>" +
      "<p>En virtud de lo anterior, y de conformidad con la actividad 12 y el numeral 5.5.10 del “Procedimiento para la " +
      "elaboración de investigaciones de mercado” 1CG0-003-001 vigente, solicito atentamente su apoyo para que las áreas " +
      "a su cargo emitan la respuesta a cada una de las consultas, en el ámbito de sus respectivas competencias, a más " +
      "tardar el {{fechaRespuesta}} a las {{horaRespuesta}} horas, a efecto de difundirlas a todos los posibles " +
      "contratistas antes del cierre del periodo de cotización y estar en condiciones de continuar con los trabajos de " +
      "investigación de mercado. Las respuestas pueden registrarse en la columna «ACLARACIONES / RESPUESTA DEL ÁREA " +
      "REQUIRENTE» del formato en Excel adjunto al presente.</p>" +
      "{{#precisiones}}<p>Asimismo, me permito hacer las precisiones siguientes:</p>{{precisiones}}{{/precisiones}}" +
      "<p>Se requiere de su invaluable apoyo para que, al momento de emitir sus respuestas vía correo institucional, los " +
      "archivos adjuntos no rebasen la capacidad máxima de 8 MB que el sistema Outlook soporta por cada mensaje.</p>" +
      "<p>Sin más por el momento, agradezco de antemano la atención al presente correo electrónico.</p>" +
      "<p>Saludos cordiales.</p>"
  },
  {
    id: "im-info-complementaria",
    nombre: "Investigación de mercado: solicitud de información complementaria al área requirente",
    areas: ["DPC"],
    subareas: ["IM"],
    tipoAsunto: "Requerimiento de información",
    prioridad: "Alta",
    asunto: "Solicitud de información complementaria – Investigación de Mercado{{#numIM}} #{{numIM}}{{/numIM}}, Oficio No. {{oficioIM}}",
    resumen: "Solicitud a {{^destinatario=otro}}{{destinatario_valor}}{{/destinatario}}{{#destinatario=otro}}{{destNombre}}{{/destinatario}} " +
             "de información complementaria ({{requerimientos.n}} punto{{^requerimientos=uno}}s{{/requerimientos}}) para la " +
             "Investigación de Mercado{{#numIM}} #{{numIM}}{{/numIM}} del oficio {{oficioIM}}; a más tardar el {{fechaRespuesta}}.",
    campos: [
      ...CAMPOS_DESTINATARIO,
      { ...CAMPO_INSTRUCCION, opciones: [CAMPO_INSTRUCCION.opciones[1], CAMPO_INSTRUCCION.opciones[0]] },
      { id: "oficioIM", etiqueta: "Oficio de solicitud de la investigación", tipo: "texto", requerido: true,
        placeholder: "09 53 84 61 1G61/2026/1041" },
      { id: "numIM", etiqueta: "Número de investigación de mercado (opcional)", tipo: "texto",
        placeholder: "130/2026", patron: "^[0-9]+/20[0-9]{2}$", mensajePatron: "El número debe tener el formato 130/2026.",
        ayuda: "Si ya se asignó. Si lo dejas vacío, el correo solo cita el oficio." },
      { id: "objeto", etiqueta: "Trabajos o servicios (sin comillas)", tipo: "textoLargo", requerido: true,
        placeholder: "LOS TRABAJOS EXTRAORDINARIOS DERIVADOS DE …" },
      { id: "oficioRelacionado", etiqueta: "Oficio relacionado que cita la solicitud (opcional)", tipo: "texto",
        placeholder: "09538461 G78/2026/0699" },
      { id: "requerimientos", etiqueta: "Información que se solicita", tipo: "textoLargo", comoListaNumerada: true, requerido: true,
        ayuda: "Un punto por renglón (se numeran solos). Para incisos, empieza el renglón con «a.», «b.»… " +
               "Para un párrafo que cierra el punto después de los incisos, empiézalo con «>»." },
      { id: "fechaRespuesta", etiqueta: "Fecha límite para enviar la información", tipo: "fecha", conDia: true,
        requerido: true, esFechaLimite: true }
    ],
    cuerpo:
      "<p>" + HTML_DESTINATARIO + "</p>" +
      "<p>P r e s e n t e</p>" +
      "<p>Por instrucciones {{instruccion}}, me refiero a la solicitud de elaboración de la Investigación de Mercado" +
      "{{#numIM}} #{{numIM}}{{/numIM}} (oficio No. {{oficioIM}}) para la contratación de “{{objeto}}”" +
      "{{#oficioRelacionado}}, así como al oficio No. {{oficioRelacionado}} referido en la misma{{/oficioRelacionado}}.</p>" +
      "<p>Sobre el particular, y de conformidad con los numerales 5.12.1, 5.12.2, segundo párrafo, y 5.12.4 de las " +
      "Políticas, Bases y Lineamientos en Materia de Obras Públicas y Servicios Relacionados con las Mismas del IMSS " +
      "(POBALINES), solicito atentamente se proporcione la siguiente información complementaria y adicional para la " +
      "Investigación de Mercado antes citada:</p>" +
      "{{requerimientos}}" +
      "<p>Por lo antes expuesto, solicito atentamente su apoyo para que se realicen las aclaraciones correspondientes y se " +
      "envíen los archivos en formato PDF (rubricados por los servidores públicos facultados del área requirente) y en " +
      "Word/Excel, por este mismo medio y/o de forma física, de acuerdo con el numeral 5.12.4 de las POBALINES, a más " +
      "tardar el {{fechaRespuesta}}, a efecto de contar con los elementos necesarios para iniciar los trabajos de la " +
      "investigación de mercado, considerando el plazo establecido en el segundo párrafo del numeral 5.12.2 y en el " +
      "numeral 5.12.3 de las POBALINES, así como en el numeral 6 del “Procedimiento para la elaboración de " +
      "investigaciones de mercado” 1CG0-003-001 vigente.</p>" +
      "<p>Se requiere de su invaluable apoyo para que, al momento de emitir sus respuestas vía correo institucional, los " +
      "archivos adjuntos no rebasen la capacidad máxima de 8 MB que el sistema Outlook soporta por cada mensaje.</p>" +
      "<p>Sin más por el momento, agradezco de antemano la atención al presente correo electrónico.</p>" +
      "<p>Saludos cordiales.</p>"
  },
  {
    id: "def-remision-convenios",
    nombre: "Defensa: remisión de proyectos de convenio modificatorio para revisión jurídica",
    areas: ["DPC"],
    subareas: ["DEF"],
    tipoAsunto: "Convenio modificatorio",
    prioridad: "Media",
    asunto: "Convenio" + PLURAL_CONVENIOS + " Modificatorio" + PLURAL_CONVENIOS +
            " {{#convenios=uno}}al{{/convenios}}{{#convenios=varios}}a los{{/convenios}} Convenio" + PLURAL_CONVENIOS +
            " de Colaboración para {{convenios.lugar}}",
    resumen: "Remisión a {{^destinatario=otro}}{{destinatario_valor}}{{/destinatario}}{{#destinatario=otro}}{{destNombre}}{{/destinatario}} {{#convenios=uno}}del proyecto de {{ordinal.min}} convenio modificatorio{{/convenios}}" +
             "{{#convenios=varios}}de los proyectos de {{ordinal.plural}} convenios modificatorios{{/convenios}} " +
             "con la Defensa ({{convenios.corto}}) para su revisión jurídica; comentarios a más tardar el {{fechaRespuesta}}.",
    campos: [
      ...DESTINATARIO_CCAL,
      ...camposConveniosDefensa("{{ordinal}} Convenio Modificatorio al Convenio de Colaboración para {{@para}}."),
      ...CAMPOS_FECHA_COMENTARIOS
    ],
    cuerpo:
      "<p>" + HTML_DESTINATARIO + "</p>" +
      "<p>P r e s e n t e</p>" +
      "<p>Me permito remitir a su amable consideración " +
      "{{#convenios=uno}}el proyecto de convenio que se indica a continuación, que, en su caso, suscribirían{{/convenios}}" +
      "{{#convenios=varios}}los proyectos de convenio que se listan a continuación, que, en su caso, suscribirían{{/convenios}} " +
      "servidores públicos de este Instituto, encabezados por nuestro Director General, así como personal adscrito a la " +
      "Secretaría de la Defensa Nacional:</p>" +
      "{{convenios}}" +
      "{{#mencionarFecha}}<p>Mucho agradeceré que, en su caso, sus comentarios se remitan a más tardar el {{fechaRespuesta}}, " +
      "a fin de continuar con las gestiones para su formalización.</p>{{/mencionarFecha}}" +
      "<p>Sin otro particular, saludos cordiales.</p>"
  },
  {
    id: "def-oficios-revision",
    nombre: "Defensa: propuestas de oficios para revisión jurídica, previo a firma",
    areas: ["DPC"],
    subareas: ["DEF"],
    tipoAsunto: "Convenio modificatorio",
    prioridad: "Media",
    asunto: "Oficios para revisión – Convenio" + PLURAL_CONVENIOS + " Modificatorio" + PLURAL_CONVENIOS +
            " con la Defensa ({{convenios.corto}})",
    resumen: "Envío a {{^destinatario=otro}}{{destinatario_valor}}{{/destinatario}}{{#destinatario=otro}}{{destNombre}}{{/destinatario}} de las propuestas de oficios para revisión, previo a la firma, para formalizar " +
             "{{#convenios=uno}}el {{ordinal.min}} convenio modificatorio{{/convenios}}{{#convenios=varios}}los {{ordinal.plural}} convenios modificatorios{{/convenios}} " +
             "con la Defensa ({{convenios.corto}}); comentarios a más tardar el {{fechaRespuesta}}.",
    campos: [
      ...DESTINATARIO_CCAL,
      ...camposConveniosDefensa("{{@lugar}}: “{{@obra}}”."),
      { id: "firmante", etiqueta: "Firma que se gestionará", tipo: "texto", requerido: true,
        placeholder: "del Titular", sugerencias: ["del Titular", "del Director General", "del Titular de la Unidad"],
        ayuda: "Completa la frase «previo a gestionar la firma …»." },
      ...CAMPOS_FECHA_COMENTARIOS
    ],
    cuerpo:
      "<p>" + HTML_DESTINATARIO + "</p>" +
      "<p>P r e s e n t e</p>" +
      "<p>Por este medio, le comparto en archivos electrónicos " +
      "{{#convenios=uno}}la propuesta de oficio correspondiente a la acción de obra que se describe{{/convenios}}" +
      "{{#convenios=varios}}las propuestas de oficios correspondientes a las acciones de obra que se describen{{/convenios}} " +
      "a continuación, a efecto de que pueda revisarla{{#convenios=varios}}s{{/convenios}} y, en su caso, emitir los comentarios " +
      "que considere pertinentes, previo a gestionar la firma {{firmante}} para la formalización " +
      "{{#convenios=uno}}del respectivo {{ordinal}} Convenio Modificatorio{{/convenios}}" +
      "{{#convenios=varios}}de los respectivos Convenios Modificatorios{{/convenios}} al Convenio de Colaboración con la " +
      "Secretaría de la Defensa Nacional:</p>" +
      "{{convenios}}" +
      "<p>Agradezco su apoyo con la revisión de los documentos" +
      "{{#mencionarFecha}}, de ser posible a más tardar el {{fechaRespuesta}}{{/mencionarFecha}}" +
      ", a fin de estar en posibilidad de continuar con las gestiones necesarias para su formalización.</p>" +
      "<p>Saludos cordiales.</p>"
  }
];

