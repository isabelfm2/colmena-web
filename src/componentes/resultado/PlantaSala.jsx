import { resultado } from '../../content/paginas'

/**
 * PLANTA — vista cenital de la sala en SVG.
 *
 * Lee el MISMO layout que el visor 3D (el que devuelve generateExperience),
 * con las mismas medidas y las mismas posiciones: una sola fuente de datos.
 * El rectángulo es la sala (con dos esquinas cortadas, como las fichas del
 * sitio), las zonas son polígonos rotulados y las piezas se dibujan con
 * símbolos simples. Acá no se calcula nada, solo se dibuja.
 *
 * Orientación: x va a la derecha y z hacia abajo, igual que la planta del
 * visor 3D (el norte, −z, queda arriba).
 *
 * PERILLAS: ANCHO_DIBUJO (tamaño del dibujo), TAMANO_CORTE, TAMANO_ROTULO.
 */
const ANCHO_DIBUJO = 600
const MARGEN = 30
const TAMANO_ROTULO = 13
const TAMANO_CORTE = 0.1 // fracción del lado más corto

const TINTA = 'var(--ink)'

export default function PlantaSala({ layout }) {
  const { zonas, color } = layout
  const esc = ANCHO_DIBUJO / layout.ancho // píxeles por metro
  const W = layout.ancho * esc
  const H = layout.fondo * esc
  const c = Math.min(W, H) * TAMANO_CORTE
  const aX = (x) => MARGEN + (x + layout.ancho / 2) * esc
  const aY = (z) => MARGEN + (z + layout.fondo / 2) * esc

  // Sala: rectángulo con las esquinas de arriba a la derecha y abajo a la izquierda cortadas.
  const contorno = (x0, y0, x1, y1, k) =>
    `${x0},${y0} ${x1 - k},${y0} ${x1},${y0 + k} ${x1},${y1} ${x0 + k},${y1} ${x0},${y1 - k}`

  const hexagono = (cx, cy, r) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i
      return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`
    }).join(' ')

  const escalaM = layout.ancho >= 20 ? 5 : 2
  const alto = H + 2 * MARGEN + 26

  return (
    <svg
      viewBox={`0 0 ${W + 2 * MARGEN} ${alto}`}
      role="img"
      aria-label={resultado.planta.descripcion}
      className="block h-auto w-full"
    >
      <defs>
        <clipPath id="planta-sala">
          <polygon points={contorno(MARGEN, MARGEN, MARGEN + W, MARGEN + H, c)} />
        </clipPath>
      </defs>

      <polygon points={contorno(MARGEN, MARGEN, MARGEN + W, MARGEN + H, c)} fill="var(--paper)" />

      {/* Zonas */}
      <g clipPath="url(#planta-sala)">
        {zonas.map((z) => {
          const x0 = aX(z.x - z.ancho / 2)
          const y0 = aY(z.z - z.fondo / 2)
          const x1 = aX(z.x + z.ancho / 2)
          const y1 = aY(z.z + z.fondo / 2)
          return (
            <polygon
              key={z.id}
              points={contorno(x0, y0, x1, y1, c * 0.7)}
              fill={z.tipo === 'recibir' ? 'var(--gris-claro)' : color.principal}
              fillOpacity={z.tipo === 'recibir' ? 0.8 : 0.35}
              stroke={TINTA}
              strokeWidth="1"
              strokeDasharray="5 4"
            />
          )
        })}
      </g>

      {/* Rótulos de las zonas, con un borde paper para que se lean sobre las piezas. */}
      {zonas.map((z) => (
        <text
          key={z.id}
          x={aX(z.x - z.ancho / 2) + 8}
          y={aY(z.z - z.fondo / 2) + 18}
          fontSize={TAMANO_ROTULO}
          style={{ fontFamily: 'var(--font-mono)' }}
          fontWeight="500"
          fill={TINTA}
          stroke="var(--paper)"
          strokeWidth="4"
          paintOrder="stroke"
        >
          {z.nombre}
        </text>
      ))}

      {/* Piezas. El eje largo de cada una sigue la dirección "rotacion" del layout. */}
      {layout.items.map((it) => {
        const x = aX(it.x)
        const y = aY(it.z)
        const giro = `rotate(${it.rotacion} ${x} ${y})`
        switch (it.pieza) {
          case 'base':
            return <polygon key={it.id} points={hexagono(x, y, 0.35 * esc)} fill="var(--paper)" stroke={TINTA} strokeWidth="1.5" />
          case 'luz':
            return <circle key={it.id} cx={x} cy={y} r={0.14 * esc} fill="var(--paper)" stroke={TINTA} strokeWidth="1" />
          case 'nexos':
            return <circle key={it.id} cx={x} cy={y} r={0.07 * esc} fill="none" stroke={TINTA} strokeWidth="1" />
          case 'paneles':
            return (
              <line key={it.id} x1={x - 0.25 * esc} y1={y} x2={x + 0.25 * esc} y2={y} transform={giro} stroke={TINTA} strokeWidth="3" strokeLinecap="round" />
            )
          case 'panel-sonido':
            return <circle key={it.id} cx={x} cy={y} r={0.22 * esc} fill={TINTA} />
          case 'telas':
            return (
              <line key={it.id} x1={x - 0.6 * esc} y1={y} x2={x + 0.6 * esc} y2={y} transform={giro} stroke={TINTA} strokeWidth="2" strokeDasharray="3 3" />
            )
          case 'muro-radios':
            return <rect key={it.id} x={x - 1 * esc} y={y - 0.15 * esc} width={2 * esc} height={0.3 * esc} transform={giro} fill={TINTA} />
          case 'proyeccion':
            return <rect key={it.id} x={x - 1 * esc} y={y - 0.08 * esc} width={2 * esc} height={0.16 * esc} transform={giro} fill={TINTA} />
          default:
            return null
        }
      })}

      {/* Contorno de la sala, arriba de todo */}
      <polygon points={contorno(MARGEN, MARGEN, MARGEN + W, MARGEN + H, c)} fill="none" stroke={TINTA} strokeWidth="2" />

      {/* Escala */}
      <g transform={`translate(${MARGEN}, ${MARGEN + H + 18})`}>
        <line x1="0" y1="0" x2={escalaM * esc} y2="0" stroke={TINTA} strokeWidth="2" />
        <line x1="0" y1="-4" x2="0" y2="4" stroke={TINTA} strokeWidth="2" />
        <line x1={escalaM * esc} y1="-4" x2={escalaM * esc} y2="4" stroke={TINTA} strokeWidth="2" />
        <text x={escalaM * esc + 8} y="4" fontSize="13" style={{ fontFamily: 'var(--font-mono)' }} fill={TINTA}>
          {resultado.planta.escala(escalaM)}
        </text>
      </g>
    </svg>
  )
}
