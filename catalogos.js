/* ============================================================
   CATÁLOGOS GENERALES — edita aquí.
   - areas: opciones del combo "Mi área" (mismos valores que listaUsuarios).
   - tipo: cada tipo de asunto con las áreas que lo pueden usar.
           ["*"] = todas las áreas. Ej.: ["DPC", "DSAA"].
   - accion: acciones de obra (el buscador filtra sobre esta lista).
   NO pongas correos electrónicos: este archivo es público.
   ============================================================ */
window.CATALOGOS = {
  areas: ["CCOPS", "DPC", "DSAA", "DNAJ"],
  tipo: [
    { valor: "Acuerdo de reunión",           areas: ["*"] },
    { valor: "Anticipo",                     areas: ["*"] },
    { valor: "Atención de correo",           areas: ["*"] },
    { valor: "Atención de oficio",           areas: ["*"] },
    { valor: "Auditoría",                    areas: ["*"] },
    { valor: "Avance de obra",               areas: ["*"] },
    { valor: "Capacitación",                 areas: ["*"] },
    { valor: "Contrato",                     areas: ["*"] },
    { valor: "Convenio modificatorio",       areas: ["*"] },
    { valor: "Equipamiento",                 areas: ["*"] },
    { valor: "Estimaciones y pagos",         areas: ["*"] },
    { valor: "Estudios y factibilidades",    areas: ["*"] },
    { valor: "Fianzas y garantías",          areas: ["*"] },
    { valor: "Inmuebles y terrenos",         areas: ["*"] },
    { valor: "Órganos fiscalizadores",       areas: ["*"] },
    { valor: "Permisos y licencias",         areas: ["*"] },
    { valor: "Presupuesto",                  areas: ["*"] },
    { valor: "Proyecto ejecutivo",           areas: ["*"] },
    { valor: "Recursos financieros",         areas: ["*"] },
    { valor: "Requerimiento de información", areas: ["*"] },
    { valor: "Seguimiento",                  areas: ["*"] },
    { valor: "Transparencia",                areas: ["*"] }
  ],
  accion: ["N/A"],
  prioridad: ["Alta", "Media", "Baja"]
};
