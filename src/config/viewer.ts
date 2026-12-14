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
  /** true = se respetan los colores del archivo, aunque sean muy oscuros. */
  materialesPropios?: boolean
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
  alturaOjos: 1.6, // m
  velocidad: 1.5, // m/s
  velocidadRapida: 3.5, // m/s con Shift
  /** Distancia mínima a las paredes (el movimiento se limita al rectángulo del interior). */
  margenParedes: 0.4, // m
  campoVision: 40, // grados
  /** Cuánto gira la mirada por píxel de mouse (radianes). */
  sensibilidad: 0.0022,
}

// ── Planta (cámara ortográfica cenital) ─────────────────────
export const PLANTA = {
  /** Qué parte del visor ocupa la sala al abrir la planta. Con 0.8, en PROA queda bajo los botones. */
  ocupa: 0.74,
  zoomMinimo: 2,
  zoomMaximo: 120,
  /** A qué altura se corta la sala (m). */
  corte: 1.2,
  /** Desde qué ángulo entre caras se dibuja una arista (grados). */
  angulo: 30,
  papel: '#ffffff',
  tinta: '#000000',
  /** Telas y acrílicos: línea punteada más suave. */
  tintaPanel: '#555555',
  /** Luces y proyecciones: el único color del plano. */
  luz: 'var(--naranja)',
  muro: { grosor: 0.3, linea: 2, relleno: '#ededed' },
}

// ── Escena ──────────────────────────────────────────────────
export const ESCENA = {
  /** Degradé del fondo y distancia de la niebla (en veces el radio de la sala: desde, hasta). */
  fondo: { arriba: '#fffaf2', abajo: '#b4b4b0' },
  niebla: [3, 9] as const,
  dprMaximo: 1.5, // tope de resolución: subirlo exige más a la placa de video
  /** Exposición del tone mapping (subir si se ve oscuro). */
  exposicion: 0.92,
  /** Luz ambiente suave, sol con sombras y reflejos del entorno. */
  luzAmbiente: 0.1,
  luzSol: 3.3,
  entorno: 0.25,
  /** De dónde viene el sol (x, y, z). Cuanto más alto y, más cortas las sombras. */
  sol: [0.45, 1, 0.35] as const,
  /** Lado del mapa de sombras en píxeles (se calcula una sola vez). */
  sombras: 2048,
  /** Cuánto se difumina el borde de las sombras. */
  difusionSombra: 4,
  /** Sombra de contacto bajo las piezas. */
  contacto: { opacity: 0.75, blur: 1.6, far: 1.2, resolution: 1024 },
  /** Luces puntuales tenues junto a las tiras amarillas. cantidad: 0 = sin ellas. */
  puntuales: { cantidad: 6, separacion: 3, intensidad: 1.2, alcance: 4 },
  /** Halo de las luces: solo brilla lo que supera el umbral. */
  bloom: { fuerza: 0.25, radio: 0.3, umbral: 1.6 },
  /** Oscurecimiento de las esquinas de la imagen (0 = nada). */
  vineta: 0.5,
  /** Debajo de estos cuadros por segundo se apagan solos la oclusión y el bloom. */
  cuadrosMinimos: 30,
  /** Oclusión ambiental: oscurece uniones y rincones. activa: false = más liviano. */
  oclusion: { activa: true, radio: 0.7, intensidad: 1 },
  /** Piso y paredes que dibuja el visor con el contorno de config/perimetros.ts. */
  sala: { piso: '#aaa397', paredes: '#f2efe9', zocalo: '#6f6b64', grosorZocalo: 0.25, rugosidadPiso: 0.7, rugosidadParedes: 0.95 },
  /** Lo que quede a más de esta distancia fuera del contorno no se muestra (m). */
  margenSueltos: 0.5,
  /**
   * El modelo del CCR viene todo en negro puro (baseColor 0,0,0): con ese
   * color no hay luz ni exposición que lo aclare. Los materiales más oscuros
   * que este umbral (promedio RGB, de 0 a 1) se reemplazan por COLOR_SUPERFICIES.
   */
  umbralNegro: 0.08,
  colorSuperficies: 'var(--gris-claro)',
}

// ── Cómo reflejan los materiales del .glb (el color no se toca) ──
export const MATERIALES = {
  metal: { metalness: 0.95, roughness: 0.3, envMapIntensity: 1.1 },
  vidrio: { roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.2 },
  tela: { roughness: 1, translucidez: 0.04 },
  luz: { emissiveIntensity: 4 },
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

// ── Vista aérea (la que se ve al abrir) ─────────────────────
export const AEREA = {
  campoVision: 36, // grados
  elevacion: 50, // grados sobre el piso
  /** Desde dónde se mira: 0 = desde abajo de la planta; 90 = desde la derecha. */
  giro: 0,
  /** Cuánto aire queda alrededor (1 = justo). */
  margen: 1.14,
  /** Cuánto se puede acercar (m) y hasta dónde bajar la cámara (grados desde el cenit). */
  distanciaMinima: 4,
  inclinacionMaxima: 80,
  /** Duración de la transición entre vistas (s). */
  transicion: 1.2,
}
