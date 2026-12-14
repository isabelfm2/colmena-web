/**
 * Suma un dato de varias salas respetando cómo está escrito:
 * "≈130–170 m²" + "≈170–220 m²" → "≈300–390 m²".
 * Lo que no tiene números ("Sin dato confiable") no entra en la suma.
 */
export function sumar(textos: string[]): string {
  if (textos.length < 2) return textos[0] ?? ''
  const conDato = textos.filter((t) => /\d/.test(t))
  if (!conDato.length) return [...new Set(textos)].join(' / ')
  const rangos = conDato.map((t) => t.match(/\d+/g)!.map(Number))
  const minimo = rangos.reduce((n, r) => n + r[0], 0)
  const maximo = rangos.reduce((n, r) => n + r[r.length - 1], 0)
  const numero = minimo === maximo ? String(minimo) : `${minimo}–${maximo}`
  return conDato[0].replace(/\d+(\s*–\s*\d+)?/, numero)
}
