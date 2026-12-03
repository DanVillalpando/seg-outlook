/* ============================================================
   PLANTILLAS DE CORREO — edita aquí.

   Cada plantilla:
   - id, nombre: identificador y nombre que ve el usuario.
   - areas: áreas que la pueden usar (["*"] = todas).
   - tipoAsunto: tipo fijo para el bloque de seguimiento (debe existir en catalogos.js).
   - prioridad: prioridad sugerida (el usuario la puede cambiar).
   - asunto: título del asunto; el complemento antepone "[SEG] ".
   - resumen: resumen sugerido para el bloque (editable).
   - campos: lo que el usuario llena. Tipos:
       texto, numero, textoLargo, fecha,
       lista    (una opción; cada opción: valor, texto, html opcional, diasHabiles opcional)
       multiple (casillas; cada opción: valor, texto, html opcional)
     Opcionales por campo: requerido, ayuda, patron (expresión regular), mensajePatron.
   - cuerpo: HTML del correo. Variables:
       {{id}}         -> valor del campo (en HTML)
       {{id_texto}}   -> valor en texto (en "multiple": "A, B y C")
       {{#id}}...{{/id}} -> bloque que solo aparece si el campo tiene valor

   Si una opción de "lista" trae diasHabiles, la fecha límite se sugiere sola
   (días hábiles desde hoy, sin contar sábados ni domingos; revisa días inhábiles).

   ATENCIÓN: este archivo es público. Sin correos electrónicos ni datos sensibles.
   ============================================================ */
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
];
