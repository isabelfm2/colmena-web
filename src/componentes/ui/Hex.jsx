import { FORMA_HEX_PUNTA } from './formasHex'
import '../../styles/hex.css'

// Fondo y texto de cada tono.
const TONOS = {
  ink: ['var(--ink)', 'var(--paper)'],
  linea: ['var(--paper)', 'var(--ink)'],
  vacio: ['transparent', 'var(--ink)'],
}

// Los seis vértices, en % del ancho y del alto.
const VERTICES = [[50, 0], [100, 25], [100, 75], [50, 100], [0, 75], [0, 25]]

/**
 * HEX — el módulo del sitio: un hexágono de vértice arriba (el mismo de la
 * animación de construcción), con su contenido centrado.
 *
 *   tono         → 'ink' | 'linea' | 'vacio'
 *   construccion → línea punteada y cruces en los vértices ('linea' y 'vacio' ya las traen)
 *   alinear      → 'centro' (por defecto) | 'izq': cómo va el texto adentro
 *   className    → tamaño del módulo (dentro de un Panal ocupa su celda sola)
 *   sinArista    → número de arista (0 a 5, de cada vértice al siguiente, en el
 *                  sentido del reloj) que NO se dibuja, con las cruces de sus dos
 *                  vértices: para el lado que comparte con un vecino que ya lo dibuja
 *
 * Proporción: ancho = 0,866 × alto.
 */
export default function Hex({
  tono = 'linea',
  construccion = tono === 'linea' || tono === 'vacio',
  className = 'h-full w-full',
  contenidoClassName = '',
  alinear = 'centro',
  sinArista = null,
  children,
}) {
  const [fondo, texto] = TONOS[tono]
  return (
    <div className={`pointer-events-none relative ${className}`}>
      <div
        className={`pointer-events-auto absolute inset-0 flex h-full w-full flex-col justify-center overflow-hidden px-[12%] py-[14%] ${alinear === 'izq' ? 'items-start text-left' : 'items-center text-center'} ${contenidoClassName}`}
        style={{ clipPath: FORMA_HEX_PUNTA, background: fondo, color: texto }}
      >
        {children}
      </div>
      {construccion && <Construccion sinArista={sinArista} />}
    </div>
  )
}

/** La línea punteada fina y las cruces de construcción. */
function Construccion({ sinArista }) {
  // Sin una arista: el contorno se dibuja como un camino de las otras cinco.
  const k = sinArista;
  const camino =
    k === null
      ? null
      : Array.from({ length: 6 }, (_, i) => VERTICES[(k + 1 + i) % 6])
          .map((v, i) => `${i ? 'L' : 'M'}${v.join(' ')}`)
          .join('')
  return (
    <span aria-hidden="true" className="hex-construccion">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        {camino ? (
          <path d={camino} vectorEffect="non-scaling-stroke" />
        ) : (
          <polygon points={VERTICES.map((v) => v.join(',')).join(' ')} vectorEffect="non-scaling-stroke" />
        )}
      </svg>
      {VERTICES.map(([x, y], i) =>
        k !== null && (i === k || i === (k + 1) % 6) ? null : (
        <span key={`${x}-${y}`} className="hex-cruz" style={{ left: `${x}%`, top: `${y}%` }} />
        ),
      )}
    </span>
  )
}
