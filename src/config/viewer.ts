// ─────────────────────────────────────────────────────────────
//  CONFIGURACIÓN DEL VISOR 3D (un solo lugar)
//
//  Todo lo que se puede ajustar del visor de /resultado está acá:
//  escala y medidas de cada modelo, recorrido en primera persona,
//  luces, colores y rendimiento.
//
//  IMPORTANTE: las medidas del interior de cada sala salen de la
//  inspección del .glb y son LA FUENTE ÚNICA: las usan el visor, el
//  generador de la experiencia (services/generator.ts) y la planta SVG.
//  Si se cambia el archivo .glb, hay que volver a medir y actualizar
//  acá.
// ─────────────────────────────────────────────────────────────

export interface ModeloConfig {
  /**
   * Multiplicador para llevar las unidades del archivo a metros. Va en 1
   * si el modelo ya está en metros (los de Rhino exportados en metros).
   * Si un modelo vino en centímetros, poner 0.01; en milímetros, 0.001.
   */
  escala: number
  /**
   * Rectángulo del interior de la sala (el piso), en unidades del archivo
   * y SIN multiplicar por la escala. La sala se centra en este rectángulo.
   */
  interior: { minX: number; maxX: number; minZ: number; maxZ: number }
  /** Altura del cielorraso, en unidades del archivo. El piso está en y = 0. */
  alto: number
}

/** Los modelos conocidos, por nombre de archivo (el .glb vive en public/models/). */
export const MODELOS: Record<string, ModeloConfig> = {
  // Sala Cronopios, CCR. Medido con scripts de inspección: el piso va de
  // x 46,15 a 76,19 y de z 0,08 a 34,24 (30,04 × 34,16 m); cielorraso en y = 4,25.
  'ccr-sala-cronopios.glb': {
    escala: 1,
    interior: { minX: 46.15, maxX: 76.19, minZ: 0.08, maxZ: 34.24 },
    alto: 4.25,
  },
}

/** Qué sala del catálogo (id de catalogo_espacios.json) tiene modelo 3D. */
export const MODELO_POR_SALA: Record<string, string> = {
  'centro-cultural-recoleta-sala-cronopios': `${import.meta.env.BASE_URL}models/ccr-sala-cronopios.glb`,
}

export const modeloDeSala = (salaId: string): string => MODELO_POR_SALA[salaId] ?? ''

/** Las medidas de un modelo (por la ruta o el nombre del archivo), o null si no se conoce. */
export function configDeModelo(modelUrl: string): ModeloConfig | null {
  const archivo = modelUrl.split('/').pop() ?? ''
  return MODELOS[archivo] ?? null
}

/** Medidas de la sala en metros, ya con la escala aplicada. */
export function medidasDelModelo(modelUrl: string) {
  const c = configDeModelo(modelUrl)
  if (!c) return null
  const e = c.escala
  return {
    ancho: Number(((c.interior.maxX - c.interior.minX) * e).toFixed(2)),
    fondo: Number(((c.interior.maxZ - c.interior.minZ) * e).toFixed(2)),
    alto: Number((c.alto * e).toFixed(2)),
    // Dónde queda el centro del interior, para mover el modelo al origen.
    centroX: ((c.interior.minX + c.interior.maxX) / 2) * e,
    centroZ: ((c.interior.minZ + c.interior.maxZ) / 2) * e,
    escala: e,
  }
}

// ── Recorrido en primera persona ────────────────────────────
export const RECORRIDO = {
  alturaOjos: 1.65, // m
  velocidad: 1.5, // m/s
  velocidadRapida: 3.5, // m/s con Shift
  /** Distancia mínima a las paredes (el movimiento se limita al rectángulo del interior). */
  margenParedes: 0.4, // m
  campoVision: 70, // grados
}

// ── Planta (cámara ortográfica cenital) ─────────────────────
export const PLANTA = {
  /** Cuánto aire queda alrededor de la sala al abrir la planta (1 = justo). */
  margen: 1.18,
  zoomMinimo: 2,
  zoomMaximo: 120,
}

// ── Escena ──────────────────────────────────────────────────
export const ESCENA = {
  fondo: 'var(--paper)', // el blanco de la web
  dprMaximo: 1.5,
  /** Exposición del tone mapping (subir si se ve oscuro). */
  exposicion: 1.25,
  luzHemisferica: 1.3,
  luzDireccional: 0.55,
  /**
   * El modelo del CCR viene todo en negro puro (baseColor 0,0,0): con ese
   * color no hay luz ni exposición que lo aclare. Los materiales más oscuros
   * que este umbral (promedio RGB, de 0 a 1) se reemplazan por COLOR_SUPERFICIES.
   */
  umbralNegro: 0.08,
  colorSuperficies: 'var(--gris-claro)',
}

// ── Piezas (geometría provisoria) ───────────────────────────
// Referencias a tokens.css: VisorCanvas las convierte con resolverColor
// porque three.js no entiende variables de CSS.
export const COLORES_VISOR = {
  ink: 'var(--ink)',
  paper: 'var(--paper)',
  luz: 'var(--paper)',
  hemisferioSuelo: 'var(--gris-claro)',
  hemisferioCielo: 'var(--paper)',
}
