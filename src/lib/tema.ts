// ─────────────────────────────────────────────────────────────
//  TEMA CLARO / OSCURO
//
//  El tema vive en el atributo data-theme="light|dark" de <html>. Lo pone
//  por primera vez el script inline de index.html (antes de pintar, sin
//  parpadeo) leyendo localStorage o, si no hay nada, prefers-color-scheme.
//  Los colores de cada tema están en src/styles/tokens.css.
// ─────────────────────────────────────────────────────────────

export type Tema = 'light' | 'dark'

const CLAVE = 'colmena:tema'

export function temaActual(): Tema {
  if (typeof document === 'undefined') return 'light'
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'
}

/** Aplica el tema al <html>. Si "guardar" es true, también lo recuerda. */
export function aplicarTema(t: Tema, guardar = true) {
  document.documentElement.setAttribute('data-theme', t)
  if (!guardar) return
  try {
    localStorage.setItem(CLAVE, t)
  } catch {
    /* sin localStorage: el tema vale solo para esta visita */
  }
}

export function alternarTema() {
  aplicarTema(temaActual() === 'dark' ? 'light' : 'dark')
}

/** Avisa cada vez que cambia el tema (desde cualquier lugar). */
export function suscribirTema(alCambiar: () => void): () => void {
  const obs = new MutationObserver(alCambiar)
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  return () => obs.disconnect()
}
