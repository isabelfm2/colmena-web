// ─────────────────────────────────────────────────────────────
//  LAS RUTAS DE LA WEB, en un solo lugar
//
//  La web tiene dos lados: EXPLORAR (lo que existe) y CREAR (la herramienta).
//  El nav sabe en cuál está mirando con qué empieza la ruta.
//  Si se mueve una página, se cambia acá y en App.jsx.
// ─────────────────────────────────────────────────────────────

export const RUTAS = {
  entrada: '/',

  // Explorar
  explorar: '/explorar',
  activaciones: '/explorar/activaciones',
  espacios: '/explorar/espacios',

  // Crear
  crear: '/crear', // "Cómo trabajamos"
  generar: '/crear/generar',
  resultado: '/crear/resultado',
  ficha: '/crear/resultado/ficha',
  piezas: '/crear/piezas',
  cuenta: '/crear/cuenta',
  ingresar: '/crear/ingresar',
  registro: '/crear/registro',
} as const

export type Lado = 'explorar' | 'crear'

/** De qué lado está una ruta; null en la entrada y en las páginas sueltas. */
export function ladoDe(pathname: string): Lado | null {
  if (pathname === RUTAS.explorar || pathname.startsWith(`${RUTAS.explorar}/`)) return 'explorar'
  if (pathname === RUTAS.crear || pathname.startsWith(`${RUTAS.crear}/`)) return 'crear'
  return null
}

/** Rutas de antes → rutas de ahora. Las viejas siguen andando (links, favoritos). */
export const REDIRECCIONES: Record<string, string> = {
  '/mapa': RUTAS.espacios,
  '/catalogo': RUTAS.espacios,
  '/espacios': RUTAS.espacios,
  '/catalogo/piezas': RUTAS.piezas,
  '/nosotras': RUTAS.crear,
  '/formulario': RUTAS.generar,
  '/resultado': RUTAS.resultado,
  '/resultado/ficha': RUTAS.ficha,
  '/registro': RUTAS.registro,
  '/login': RUTAS.ingresar,
  '/cuenta': RUTAS.cuenta,
}
