/**
 * Datos del catálogo que pueden venir vacíos o como "Sin dato confiable".
 * Nada de eso llega a la pantalla: se reemplaza por un aproximado, con "≈".
 */
export type Dato = string | number | null | undefined

/** Saca las aclaraciones "(… sin dato)" que acompañan a un valor que sí está. */
export const limpiar = (v: Dato) => String(v ?? '').replace(/\s*\([^)]*sin dato[^)]*\)/gi, '').trim()

export const falta = (v: Dato) => /^[—–-]?$|sin dato|^n\/d$|no aplica/i.test(limpiar(v))

/** "5 m" → "≈ 5 m" (sin repetir el signo). */
export const aprox = (texto: string) => `≈ ${texto.replace(/^(≈|Aprox\.|Hasta)\s*/i, '')}`
