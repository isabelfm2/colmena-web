/** Medir y partir texto para la hoja SVG (las medidas van en mm de la hoja). */

export const MONO = "'IBM Plex Mono', ui-monospace, Consolas, monospace"
export const DISPLAY = "'Helvetica Neue', Helvetica, Arial, sans-serif"

let ctx
export function ancho(texto, tamano, familia = MONO, peso = 400) {
  ctx ??= document.createElement('canvas').getContext('2d')
  ctx.font = `${peso} 100px ${familia}`
  return (ctx.measureText(texto).width * tamano) / 100
}

/** Parte en renglones de hasta "maximo" mm. Una palabra más larga que el renglón se corta. */
export function renglones(texto, maximo, tamano, familia = MONO, peso = 400) {
  const salida = []
  for (const parrafo of String(texto).split('\n')) {
    let linea = ''
    for (const palabra of parrafo.split(/\s+/).filter(Boolean)) {
      const junta = linea ? `${linea} ${palabra}` : palabra
      if (ancho(junta, tamano, familia, peso) <= maximo) {
        linea = junta
        continue
      }
      if (linea) salida.push(linea)
      linea = palabra
      while (linea.length > 1 && ancho(linea, tamano, familia, peso) > maximo) {
        let n = linea.length - 1
        while (n > 1 && ancho(linea.slice(0, n), tamano, familia, peso) > maximo) n -= 1
        salida.push(linea.slice(0, n))
        linea = linea.slice(n)
      }
    }
    if (linea) salida.push(linea)
  }
  return salida
}

/** Recorta a "n" renglones y marca con … lo que quedó afuera. */
export const recortar = (lineas, n) => (lineas.length <= n ? lineas : [...lineas.slice(0, n - 1), `${lineas[n - 1].slice(0, -1).trimEnd()}…`])

/** El tamaño más grande (entre "desde" y "hasta") con el que el texto entra en el renglón. */
export function ajustar(texto, maximo, desde, hasta, familia, peso) {
  let t = desde
  while (t > hasta && ancho(texto, t, familia, peso) > maximo) t -= 0.1
  return t
}
