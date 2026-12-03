import { ENCUADRES, TRANSICIONES, PAUSAS } from './encuadres'

// ─────────────────────────────────────────────────────────────
//  LÍNEA DE TIEMPO
//
//  Arma el recorrido completo del scroll: moverse de un encuadre al
//  siguiente, y quedarse quieto un rato al llegar a cada uno.
//
//  Todo lo demás (la cámara, el dibujado de líneas, los textos y el
//  header) mira esta misma línea, así nunca se desincronizan.
//
//  Los números son "pantallas de scroll": 1 = una pantalla entera.
// ─────────────────────────────────────────────────────────────

const segmentos = []
for (const t of TRANSICIONES) {
  segmentos.push({ tipo: 'mover', de: t.de, a: t.a, duracion: t.duracion })
  const pausa = PAUSAS[t.a] ?? PAUSAS.porDefecto
  if (pausa > 0) segmentos.push({ tipo: 'quieto', en: t.a, duracion: pausa })
}

export const TOTAL = segmentos.reduce((s, x) => s + x.duracion, 0)

// Le ponemos a cada segmento dónde empieza y dónde termina, ya en
// fracción del scroll total (0 a 1).
let acumulado = 0
for (const s of segmentos) {
  s.inicio = acumulado / TOTAL
  acumulado += s.duracion
  s.fin = acumulado / TOTAL
}

export const SEGMENTOS = segmentos

/** El segmento donde cae un avance dado (0 a 1). */
export function segmentoEn(avance) {
  for (const s of SEGMENTOS) {
    if (avance <= s.fin) return s
  }
  return SEGMENTOS[SEGMENTOS.length - 1]
}

/** El viaje que lleva hasta el encuadre n. Null para el primero. */
export function viajeHacia(n) {
  return SEGMENTOS.find((s) => s.tipo === 'mover' && s.a === n) ?? null
}

/** El rato quieto en el encuadre n. Null si no tiene pausa. */
export function pausaEn(n) {
  return SEGMENTOS.find((s) => s.tipo === 'quieto' && s.en === n) ?? null
}

/** Cuándo se llega al encuadre n y cuándo se arranca a salir de él. */
export function ventanaDe(n) {
  const viaje = viajeHacia(n)
  const quieto = pausaEn(n)
  const llegada = viaje ? viaje.fin : 0
  return {
    // Cuánto dura el viaje que trae hasta acá (para los desfases).
    largoViaje: viaje ? viaje.fin - viaje.inicio : 0,
    llegada,
    salida: quieto ? quieto.fin : llegada,
  }
}

/** Cuántas pantallas de scroll ocupa toda la secuencia. */
export const PANTALLAS = TOTAL + 1

/** Cuántos encuadres hay. */
export const CANTIDAD = ENCUADRES.length
