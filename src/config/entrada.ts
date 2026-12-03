// ─────────────────────────────────────────────────────────────
//  PERILLAS DE LA PANTALLA DE ENTRADA ("/")
//  Los textos están en src/content/entrada.ts.
// ─────────────────────────────────────────────────────────────

export const ENTRADA = {
  /**
   * El logo compacto (el de la apertura, lib/aperturaLogo.ts): ancho entre `min` y `max` px,
   * y `vw` es el porcentaje del ancho de la pantalla (0.46 = 46 %). En un celular de 375 px el mínimo manda.
   * baja: cuánto se baja el logo, en % del alto de la pantalla.
   */
  logo: { min: 280, max: 760, vw: 0.46, baja: 7 },

  /** La grilla: trazo de 1 px, negro con esta opacidad (entre 0,08 y 0,14). */
  grilla: {
    opacidad: 0.11,
    /** Qué tan corto es el degradado: fracción del lado menor de la pantalla (0,12 a 0,15) desde el borde de la zona sin grilla. */
    desvanece: 0.135,
  },

  /** Las dos filas de abajo: su alto, en % del alto de la pantalla, en escritorio y en celular. */
  filas: { escritorio: 10, celular: 11 },

  /** Por debajo de este ancho (px) se usan las medidas de celular. */
  celularHasta: 640,
}
