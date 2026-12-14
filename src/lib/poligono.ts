import type { Perimetro } from '../config/perimetros'

/** ¿El punto está dentro del contorno? "margen" acepta lo que quede apenas afuera (m). */
export function dentro(contorno: Perimetro, x: number, z: number, margen = 0): boolean {
  let adentro = false
  for (let i = 0, j = contorno.length - 1; i < contorno.length; j = i++) {
    const [ax, az] = contorno[i]
    const [bx, bz] = contorno[j]
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) adentro = !adentro
    if (margen > 0) {
      const dx = bx - ax
      const dz = bz - az
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)))
      if (Math.hypot(x - ax - t * dx, z - az - t * dz) <= margen) return true
    }
  }
  return adentro
}
