// ─────────────────────────────────────────────────────────────
//  TEXTOS DE LA PÁGINA "ESPACIOS" (/explorar/espacios)
//  Lo que dice "[placeholder]" es copy no definitivo.
// ─────────────────────────────────────────────────────────────

export const espacios = {
  titulo: 'Espacios',
  bajada: 'Dónde se está activando la memoria en la ciudad.',

  // Mapa
  mapaDescripcion: 'Mapa de los espacios culturales, con una columna por espacio.',
  columna: (nombre: string, n: number) =>
    n === 0 ? `${nombre}, sin activaciones` : n === 1 ? `${nombre}, 1 activación` : `${nombre}, ${n} activaciones`,
  sinResultados: 'Ningún espacio con este filtro.',

  // Filtros
  filtroTitulo: 'Tipo de memoria',
  filtroTodas: 'Todas',
  fechasTitulo: 'Fechas',
  fechas: { activas: 'Activas ahora', todas: 'Todas las fechas' } as Record<string, string>,

  // Calendario
  calendario: 'Calendario',
  calendarioAbrir: 'Calendario',
  mesAnterior: 'Mes anterior',
  mesSiguiente: 'Mes siguiente',
  referencia: (fecha: string) => `Fecha de referencia: ${fecha}`,
  hoy: 'Hoy',

  // Leyenda
  leyenda: 'Leyenda',
  sinActivacion: 'Sin activación',

  // Panel de la derecha (en celular, una hoja desde abajo)
  panel: 'Detalle del espacio',
  elegi: 'Elegí un espacio en el mapa.',
  cantidad: (n: number) => (n === 1 ? '1 espacio' : `${n} espacios`),
  deslizar: 'Deslizá hacia abajo para cerrar',
  cerrar: 'Cerrar',
  vigentes: 'Activaciones vigentes',
  proximas: 'Próximas',
  pasadas: 'Pasadas',
  sinVigentes: 'Sin activaciones por ahora.',
  salas: (n: number) => (n === 1 ? '1 sala' : `${n} salas`),
  crearAca: 'Crear una activación acá',
  ejemplo: 'Dato de ejemplo, no es una activación real.',
  fechasDe: (desde: string, hasta: string) => `Del ${desde} al ${hasta}`,
  datos: {
    tipo: 'Tipo',
    superficie: 'Superficie',
    capacidad: 'Capacidad',
    altura: 'Altura',
    luz: 'Luz natural',
    oscurecimiento: 'Se puede oscurecer',
  },
  personas: (n: number) => `${n.toLocaleString('es-AR')} personas`,
  enCurso: (n: number) => (n === 1 ? '1 activación' : `${n} activaciones`),
}
