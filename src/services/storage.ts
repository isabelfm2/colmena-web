// ─────────────────────────────────────────────────────────────
//  ALMACENAMIENTO LOCAL
//
//  Todo lo que la web guarda "en el servidor" por ahora se guarda en
//  localStorage, pasando SIEMPRE por este archivo. Cuando haya un
//  backend de verdad, se reemplazan los servicios (auth, proyectos,
//  activaciones) y las páginas no se enteran.
//
//  localStorage puede fallar (navegación privada, almacenamiento
//  lleno, bloqueado): acá se atrapan los errores y la web sigue
//  andando, solo que sin guardar.
// ─────────────────────────────────────────────────────────────

const PREFIJO = 'colmena:'

export function leer<T>(clave: string, porDefecto: T): T {
  try {
    const crudo = window.localStorage.getItem(PREFIJO + clave)
    return crudo === null ? porDefecto : (JSON.parse(crudo) as T)
  } catch {
    return porDefecto
  }
}

export function escribir<T>(clave: string, valor: T): boolean {
  try {
    window.localStorage.setItem(PREFIJO + clave, JSON.stringify(valor))
    return true
  } catch {
    return false
  }
}

export function borrar(clave: string): void {
  try {
    window.localStorage.removeItem(PREFIJO + clave)
  } catch {
    /* no hay nada que hacer */
  }
}

/** Un id corto y único para registros nuevos. */
export function nuevoId(prefijo = 'id'): string {
  const azar = Math.random().toString(36).slice(2, 8)
  return `${prefijo}-${Date.now().toString(36)}-${azar}`
}
