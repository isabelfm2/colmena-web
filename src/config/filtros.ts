// ─────────────────────────────────────────────────────────────
//  FILTROS DE "GENERAR UNA ACTIVACIÓN"
//
//  Los rangos de "Duración de la experiencia" y "Personas por día
//  (estimadas)" se editan solo acá. El formulario, el resumen, el filtro de
//  salas y el generador leen estas listas.
//
//  - valor: el id que se guarda (no cambiarlo si ya hay proyectos guardados).
//  - etiqueta: lo que se lee.
// ─────────────────────────────────────────────────────────────

/** Cuánto tiempo está montada la experiencia. No filtra salas: el catálogo no trae ese dato. */
export const DURACIONES = [
  { valor: '1-dia', etiqueta: '1 día' },
  { valor: 'hasta-1-semana', etiqueta: 'Hasta 1 semana' },
  { valor: 'hasta-1-mes', etiqueta: 'Hasta 1 mes' },
  { valor: 'mas-1-mes', etiqueta: 'Más de 1 mes' },
]

/**
 * Personas por día.
 *  - capacidadMinima: personas A LA VEZ que tiene que admitir la sala para
 *    aparecer en el selector. Es un criterio PROVISORIO. Las salas sin dato de
 *    capacidad se muestran siempre.
 *  - modulos / panelesSonido: cuántos arma el generador.
 */
export const PERSONAS_POR_DIA = [
  { valor: '1-50', etiqueta: '1–50', capacidadMinima: 0, modulos: 6, panelesSonido: 2 },
  { valor: '51-200', etiqueta: '51–200', capacidadMinima: 50, modulos: 12, panelesSonido: 4 },
  { valor: '201-500', etiqueta: '201–500', capacidadMinima: 100, modulos: 18, panelesSonido: 6 },
  { valor: 'mas-500', etiqueta: '+500', capacidadMinima: 200, modulos: 24, panelesSonido: 8 },
]

/** Superficie que usa el generador cuando el catálogo no trae la de la sala. */
export const M2_SIN_DATO = 150

// ── Equivalencias con lo guardado antes de este catálogo ────
export const PERSONAS_ANTERIORES: Record<string, string> = {
  'hasta-25': '1-50',
  '26-50': '1-50',
  '51-100': '51-200',
  '101-200': '51-200',
}

/** Salas de ejemplo del mapa → sala real del catálogo. */
export const SALAS_ANTERIORES: Record<string, string> = {
  'sala-1': 'centro-cultural-recoleta-sala-cronopios',
}

export const personasPorValor = (valor: string) => PERSONAS_POR_DIA.find((p) => p.valor === valor)
