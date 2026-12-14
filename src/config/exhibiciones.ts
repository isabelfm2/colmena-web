import { PERIMETRO_CRONOPIOS, PERIMETRO_PROA, type Perimetro } from './perimetros'
// ─────────────────────────────────────────────────────────────
//  LAS DOS SALAS CON EXHIBICIÓN (perillas)
//
//  Cualquier combinación de respuestas de "Crear" termina en una de estas dos.
//  Cuál, lo decide src/services/exhibicion.ts.
//
//  PARA SUMAR EL 3D DE UNA EXHIBICIÓN
//    1. Exportá un .glb liviano (en metros, centrado, piso en y = 0, con materiales) a public/models/.
//    2. Poné el nombre en "modelo" y el contorno del piso en src/config/perimetros.ts.
//  Mientras "modelo" esté vacío, el visor muestra "salaVacia" (si hay) o un
//  aviso de que el recorrido está en preparación.
// ─────────────────────────────────────────────────────────────

export interface Exhibicion {
  id: 'proa' | 'cronopios'
  /** Nombre del espacio y de las salas que ocupa, tal cual están en el Excel (hoja Catálogo de espacios). */
  espacio: string
  salas: string[]
  /** El nombre de la sala de ejemplo, para el rótulo de la planta. */
  nombreCorto: string
  /** Cómo se nombran juntas en la ficha. */
  nombreSalas: string
  /** El .glb CON la exhibición puesta (nombre de archivo en public/models/). Vacío = todavía no está. */
  modelo: string
  /** Mientras tanto: el .glb de la sala vacía. Vacío = no hay. */
  salaVacia: string
  /** Medidas aproximadas de la sala en metros: marcan hasta dónde se puede caminar. */
  /**
   * "entrada": dónde arranca el recorrido (x, z) y hacia dónde mira (mirarX, mirarZ), en metros
   * en las coordenadas del modelo. En la planta, −z es hacia arriba.
   */
  /**
   * "capaSala": la capa del .glb con el piso y las paredes. Si está, el visor usa esos y no dibuja
   * los suyos. "cables": la capa de cables, que en la planta va punteada y sin cortar.
   */
  medidas: { alto: number; capaSala?: string; cables?: string; perimetro: Perimetro; entrada: { x: number; z: number; mirarX: number; mirarZ: number } }
  /** Qué configuraciones del kit tiene montada la exhibición, por código del Excel: ['CF01', 'CF14']. */
  configuraciones: string[]
}

export const EXHIBICIONES: Record<Exhibicion['id'], Exhibicion> = {
  proa: {
    id: 'proa',
    nombreCorto: 'Proa',
    espacio: 'PROA',
    salas: ['Sala 1', 'Sala 2', 'Sala 3'],
    nombreSalas: 'Salas 1, 2 y 3',
    modelo: 'proa-exhibicion-liviano.glb',
    salaVacia: '',
    medidas: { alto: 4.01, capaSala: 'Default', cables: 'Cables', perimetro: PERIMETRO_PROA, entrada: { x: 6.4, z: 9.6, mirarX: 1.7, mirarZ: -0.1 } },
    configuraciones: [],
  },
  cronopios: {
    id: 'cronopios',
    nombreCorto: 'Cronopios',
    espacio: 'Centro Cultural Recoleta',
    salas: ['Sala cronopios'],
    nombreSalas: 'Sala cronopios',
    modelo: 'cronopios-exhibicion-liviano.glb',
    salaVacia: 'ccr-sala-cronopios.glb',
    medidas: { alto: 4, perimetro: PERIMETRO_CRONOPIOS, entrada: { x: 0, z: 20.1, mirarX: 0, mirarZ: 4.6 } },
    configuraciones: [],
  },
}

/** Tipo de recuerdo elegido en el formulario → exhibición. */
export const EXHIBICION_POR_RECUERDO: Record<string, Exhibicion['id']> = {
  'civico-politica': 'proa',
  migratoria: 'cronopios',
  artistica: 'cronopios',
}

/** Si llega un tipo vacío o desconocido (por ejemplo, datos viejos guardados). */
export const EXHIBICION_POR_DEFECTO: Exhibicion['id'] = 'cronopios'
