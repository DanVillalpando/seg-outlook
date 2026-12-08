/* ============================================================
   PLANTILLAS DE CORREO — edita aquí.

   Cada plantilla:
   - id, nombre: identificador y nombre que ve el usuario.
   - areas: áreas que la pueden usar (["*"] = todas).
   - tipoAsunto: tipo fijo para el bloque de seguimiento (debe existir en catalogos.js).
   - prioridad: prioridad sugerida (el usuario la puede cambiar).
   - asunto: título del asunto; el complemento antepone "[SEG] ".
   - resumen: resumen sugerido para el bloque (editable).
   - soloTexto: true -> solo inserta el texto (no cambia el asunto ni agrega bloque).
                Útil para respuestas dentro de un hilo ya registrado (recordatorios).
     avisoSoloTexto: mensaje que se muestra al usuario en ese caso.
   - campos: lo que el usuario llena. Tipos:
       texto, numero, textoLargo, fecha, hora (HH:MM),
       lista    (una opción; cada opción: valor, texto, html opcional, diasHabiles opcional)
       multiple (casillas; cada opción: valor, texto, html opcional)
     Opcionales por campo: requerido, ayuda, placeholder, patron (expresión regular), mensajePatron,
       sugerencias   (texto: lista de valores sugeridos al escribir)
       comoLista     (textoLargo: cada renglón se vuelve una viñeta)
       conDia        (fecha: incluye el día de la semana, "jueves 10 de diciembre de 2026")
       esFechaLimite (fecha: llena la fecha límite del bloque de seguimiento)
       mostrarSi     { campo: "id", valor: "x" } o valor: ["x", "y"]: el campo solo aparece
                     cuando otro campo tiene ese valor (y ese otro campo está visible);
                     un campo oculto no se pide y cuenta como vacío.
   - cuerpo: HTML del correo. Variables:
       {{id}}         -> valor del campo (en HTML)
       {{id_texto}}   -> valor en texto (en "multiple": "A, B y C")
       {{#id}}...{{/id}}       -> solo si el campo tiene valor
       {{^id}}...{{/id}}       -> solo si el campo está vacío
       {{#id=valor}}...{{/id}} -> solo si el campo tiene ese valor
       {{^id=valor}}...{{/id}} -> solo si el campo NO tiene ese valor

   Si una opción de "lista" trae diasHabiles, la fecha límite se sugiere sola
   (días hábiles desde hoy, sin contar sábados ni domingos; revisa días inhábiles).

   ATENCIÓN: este archivo es público. Sin correos electrónicos ni datos sensibles.
   ============================================================ */

/* ---------- Catálogos compartidos entre plantillas ---------- */

// Titulares a quienes se dirigen los correos (para campos tipo "lista").
// La opción "otro" permite escribir nombre y cargo (campos destNombre y destCargo).
const TITULARES = [
  { valor: "CPSI", texto: "Arq. Ada Gricelda Bonifaz Villar (Coord. de Proyectos y Seguimiento Institucional)",
    html: "Arq. Ada Gricelda Bonifaz Villar<br>Titular de la Coordinación de Proyectos y Seguimiento Institucional" },
  { valor: "DSOP", texto: "Ing. Jorge Ernesto Castro Torres (Div. de Supervisión de Obra Pública)",
    html: "Ing. Jorge Ernesto Castro Torres<br>Titular de la División de Supervisión de Obra Pública" },
  { valor: "DCPU", texto: "Ing. Carlos Abad Tapia (Div. de Costos y Precios Unitarios)",
    html: "Ing. Carlos Abad Tapia<br>Titular de la División de Costos y Precios Unitarios" },
  { valor: "DEFP", texto: "Lic. Karina Itzel Hernández Ortega (Div. de Estudios y Factibilidad de Proyectos)",
    html: "Lic. Karina Itzel Hernández Ortega<br>Titular de la División de Estudios y Factibilidad de Proyectos" },
  { valor: "DEAF", texto: "Lic. Ricardo Ulises Pérez Delgado (Div. de Evaluación y Análisis Financiero)",
    html: "Lic. Ricardo Ulises Pérez Delgado<br>Titular de la División de Evaluación y Análisis Financiero" },
  { valor: "DPCo", texto: "Mtra. Lucía Ileana Villalón Trujillo (Div. de Procesos de Contratación)",
    html: "Mtra. Lucía Ileana Villalón Trujillo<br>Titular de la División de Procesos de Contratación" },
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
          { valor: "DSOP", texto: "Supervisión de Obra Pública",
            html: "Ing. Jorge Ernesto Castro Torres<br>Titular de la División de Supervisión de Obra Pública" },
          { valor: "DEFP", texto: "Estudios y Factibilidad de Proyectos",
            html: "Lic. Karina Itzel Hernández Ortega<br>Titular de la División de Estudios y Factibilidad de Proyectos" },
          { valor: "DEAF", texto: "Evaluación y Análisis Financiero",
            html: "Lic. Ricardo Ulises Pérez Delgado<br>Titular de la División de Evaluación y Análisis Financiero" },
          { valor: "DPCo", texto: "Procesos de Contratación",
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
];
