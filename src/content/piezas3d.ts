// ─────────────────────────────────────────────────────────────
//  CONFIGURACIONES 3D — la sección del final de "Cómo trabajamos" (/crear)
//
//  Las 23 configuraciones, en orden. Los .glb están en public/piezas/
//  (comprimidos con Meshopt). Para agregar una: poné el archivo ahí y sumá
//  una línea abajo. El número (01–23) sale de la posición en la lista.
//
//  Las perillas del visor y de los materiales están en src/config/piezas3d.ts.
// ─────────────────────────────────────────────────────────────

export interface Pieza3D {
  id: string
  /** Ruta pública del .glb. */
  archivo: string
  /** Nombre legible. */
  nombre: string
  /** Texto que va debajo del nombre. */
  descripcion: string
}

export const piezas3dTextos = {
  titulo: 'Configuraciones',
  /** Descripción del visor para lectores de pantalla. */
  visor: 'Visor 3D. Arrastrá sobre la configuración para girarla y a los costados para pasar a otra.',
  anterior: 'Configuración anterior',
  siguiente: 'Configuración siguiente',
  cargando: 'Cargando…',
  error: 'No se pudo cargar esta configuración.',
  composicion: 'Se arma con',

  // Panel de personalización
  personalizar: 'Customizá la configuración',
  restablecer: 'Restablecer',
  color: 'Color',
  terminacion: 'Terminación',
  material: 'Material',
  tipo: 'Tipo',
  otroColor: 'Otro color',
  cerrarColor: 'Listo',
  gotero: 'Tomar un color de la pantalla',
  hex: 'Código del color',
  matiz: 'Matiz',
  saturacion: 'Saturación y brillo',
  sinPersonalizar: 'Esta configuración no tiene partes para personalizar.',
  verEnSala: 'Verlas en una sala',
}

/** Cómo se llama cada grupo en el panel y en el listado de partes. */
export const grupos = {
  barras: { nombre: 'Barras', parte: '' },
  nexos: { nombre: 'Nexos', parte: 'Nexo ' },
  paneles: { nombre: 'Paneles', parte: '' },
  telas: { nombre: 'Telas', parte: '' },
  unica: { nombre: 'Chapa', parte: '' },
}

/** Correcciones de tildes para los nombres que vienen del .glb. */
export const tildes: Record<string, string> = {
  vias: 'vías',
  Acrilico: 'Acrílico',
}

export const terminaciones = [
  { id: 'pulido', nombre: 'Pulido' },
  { id: 'semimate', nombre: 'Semimate' },
  { id: 'texturado', nombre: 'Texturado' },
]

export const materialesPanel = [
  { id: 'chapa', nombre: 'Chapa' },
  { id: 'acrilicoTexturado', nombre: 'Acrílico texturado' },
  { id: 'acrilicoAcanalado', nombre: 'Acrílico acanalado' },
  { id: 'acrilicoEsmerilado', nombre: 'Acrílico esmerilado' },
  { id: 'acrilicoTransparente', nombre: 'Acrílico transparente' },
]

/**
 * Tipos de tela. Para sumar uno: agregá una línea acá y su aspecto en
 * src/config/piezas3d.ts (TELAS), con el mismo id.
 */
export const tiposTela = [
  { id: 'gasa', nombre: 'Gasa' },
  { id: 'lona', nombre: 'Lona' },
  { id: 'tusor', nombre: 'Tusor' },
]

/** Muestras rápidas del selector de color (solo neutros). */
export const muestras = [
  { color: '#000000', nombre: 'Negro' },
  { color: '#3a3a3e', nombre: 'Grafito' },
  { color: '#6b6a66', nombre: 'Gris' },
  { color: '#b0b2b4', nombre: 'Gris claro' },
  { color: '#d9d9d6', nombre: 'Gris perla' },
  { color: '#e6e0d4', nombre: 'Crudo' },
  { color: '#f4f2ee', nombre: 'Hueso' },
  { color: '#ffffff', nombre: 'Blanco' },
]

const DESCRIPCION = 'Descripción de la pieza.'

const hechas: [string, string][] = [
  ['cf01_banco_mesa_baja', 'Banco / mesa baja'],
  ['cf02_mesa_alta_vitrina', 'Mesa alta / vitrina'],
  ['cf03_mesa_apilada', 'Mesa apilada'],
  ['cf04_gradas', 'Gradas'],
  ['cf05_atriles_de_lectura', 'Atriles de lectura'],
  ['cf06_totem', 'Tótem'],
  ['cf07_bastidor_de_proyeccion', 'Bastidor de proyección'],
  ['cf08_muro_de_celdas', 'Muro de celdas'],
  ['cf09_estanteria_archivo', 'Estantería de archivo'],
  ['cf10_lampara_de_pie', 'Lámpara de pie'],
  ['cf11_laberinto', 'Laberinto'],
  ['cf12_tunel_de_anillos', 'Túnel de anillos'],
  ['cf13_capsula', 'Cápsula'],
  ['cf14_arco_de_entrada', 'Arco de entrada'],
  ['cf15_torre', 'Torre'],
  ['cf16_escalera_colgante', 'Escalera colgante'],
  ['cf17_constelacion', 'Constelación'],
  ['cf18_techo_de_telas', 'Techo de telas'],
  ['cf19_lampara_colgante', 'Lámpara colgante'],
  ['cf20_movil_de_archivo', 'Móvil de archivo'],
  ['cf21_columna', 'Columna'],
  ['cf22_mesas_en_grilla', 'Mesas en grilla'],
  ['cf23_mesas_no_en_grilla', 'Mesas no en grilla'],
]

export const piezas3d: Pieza3D[] = hechas.map(([id, nombre]) => ({
  id,
  archivo: `${import.meta.env.BASE_URL}piezas/${id}.glb`,
  nombre,
  descripcion: DESCRIPCION,
}))
