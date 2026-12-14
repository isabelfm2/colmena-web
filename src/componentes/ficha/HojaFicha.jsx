import { marca } from '../../content/generales'
import { resultado } from '../../content/paginas'
import { tiposMemoria } from '../../content/tiposMemoria'
import { POR_DEFECTO } from '../../config/porDefecto'
import { describirRespuesta } from '../../services/formato'
import { ajustar, ancho, DISPLAY, MONO, recortar, renglones } from './texto'

/**
 * La ficha descargable: una hoja A4 dibujada en SVG (1 unidad = 1 mm), así
 * sale igual en pantalla y en el PDF, siempre en una sola página.
 *
 *   ficha       → armarFicha (services/ficha.ts)
 *   respuestas  → las del formulario
 *   planta      → cargarPlanta (planta.js), o null mientras carga o si no hay modelo
 *   fecha       → cuándo se generó
 */

const T = resultado.hoja
const GRIS = '#777'
const hexagono = (x, y, r) => [0, 1, 2, 3, 4, 5].map((i) => `${x + r * Math.sin((i * Math.PI) / 3)},${y - r * Math.cos((i * Math.PI) / 3)}`).join(' ')

/** Uno o varios renglones de texto. */
function Texto({ x, y, t = 2.6, lineas, alto, familia = MONO, peso = 400, color = '#111', ...resto }) {
  return [lineas].flat().map((linea, i) => (
    <text key={i} x={x} y={y + i * (alto ?? t * 1.45)} fontFamily={familia} fontSize={t} fontWeight={peso} fill={color} {...resto}>
      {linea}
    </text>
  ))
}

const Linea = ({ y, color = '#111', grosor = 0.25 }) => <line x1="14" y1={y} x2="196" y2={y} stroke={color} strokeWidth={grosor} />

/** El título, girado y apoyado en la diagonal: uno o dos renglones. */
function Titulo({ texto }) {
  let t = ajustar(texto, 78, 6.2, 4.6, DISPLAY, 700)
  let lineas = renglones(texto, 78, t, DISPLAY, 700)
  if (lineas.length > 1) {
    t = 4.6
    lineas = renglones(texto, 78, t, DISPLAY, 700)
    while (lineas.length > 2 && t > 3) {
      t -= 0.2
      lineas = renglones(texto, 78, t, DISPLAY, 700)
    }
    lineas = recortar(lineas, 2)
  }
  const alto = t * 1.12
  return (
    <g transform="translate(6 66) rotate(-29.8)">
      <Texto x={0} y={-(lineas.length - 1) * alto} t={t} alto={alto} lineas={lineas} familia={DISPLAY} peso={700} />
    </g>
  )
}

/** El brief, a la derecha de la diagonal: se achica hasta que entra. */
function Brief({ texto }) {
  const [x, y, maximo, espacio] = [105, 35, 91, 29]
  let t = 2.55
  let lineas = renglones(texto, maximo, t)
  while (lineas.length * t * 1.6 > espacio && t > 1.9) {
    t -= 0.1
    lineas = renglones(texto, maximo, t)
  }
  return <Texto x={x} y={y} t={t} alto={t * 1.6} lineas={recortar(lineas, Math.floor(espacio / (t * 1.6)))} />
}

/** La planta de la sala, a escala, dentro de su recuadro. */
function Planta({ planta, medidas }) {
  const caja = { x: 18, y: 73, w: 174, h: 101 }
  const xs = medidas.perimetro.map((p) => p[0])
  const zs = medidas.perimetro.map((p) => p[1])
  const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)]
  const escala = [100, 125, 150, 200, 250, 300, 350, 400, 500, 600, 750, 1000].find((n) => ((x1 - x0) * 1000) / n <= caja.w && ((z1 - z0) * 1000) / n <= caja.h) ?? 1500
  const k = 1000 / escala // mm de hoja por metro
  const dx = caja.x + caja.w / 2 - ((x0 + x1) / 2) * k
  const dz = caja.y + caja.h / 2 - ((z0 + z1) / 2) * k
  const sala = medidas.perimetro.map((p) => p.join(',')).join(' ')
  const mm = (n) => n / k // grosor de línea en mm de hoja

  return (
    <>
      <Texto x={196} y={67.8} t={2.3} color={GRIS} lineas={`1 : ${escala}`} textAnchor="end" />
      <g transform={`translate(${dx} ${dz}) scale(${k})`} fill="none" strokeLinecap="round">
        {/* Muro de doble línea: un trazo negro grueso y uno claro encima. */}
        <polygon points={sala} stroke="#111" strokeWidth={mm(1.2)} strokeLinejoin="miter" />
        <polygon points={sala} stroke="#fff" strokeWidth={mm(0.6)} strokeLinejoin="miter" />
        <path d={planta.solidas} stroke="#111" strokeWidth={mm(0.16)} />
        <path d={planta.paneles} stroke="#444" strokeWidth={mm(0.12)} strokeDasharray={`${mm(0.6)} ${mm(0.35)}`} />
        <path d={planta.luces} stroke="#111" strokeWidth={mm(0.12)} />
      </g>

      {/* Escala gráfica (0, 5 y 10 m) y norte. */}
      <g stroke="#111">
        <path d={`M16 183h${10 * k}M16 181.8v2.4M${16 + 5 * k} 181.8v2.4M${16 + 10 * k} 181.8v2.4`} fill="none" strokeWidth="0.35" />
        <line x1="190" y1="182" x2="190" y2="177" strokeWidth="0.4" />
      </g>
      <Texto x={16} y={181} t={2.1} lineas="0" />
      <Texto x={16 + 5 * k} y={181} t={2.1} lineas="5" textAnchor="middle" />
      <Texto x={16 + 10 * k} y={181} t={2.1} lineas="10 m" />
      <polygon points="190,175.5 188.5,179 191.5,179" fill="#111" />
      <Texto x={190} y={185.5} t={2.3} lineas="N" textAnchor="middle" />
    </>
  )
}

/** Las cuatro cifras. Personas y duración son las que cargó la persona. */
function numeros(ficha, respuestas) {
  const opcion = (id) => describirRespuesta(id, { ...respuestas, [id]: respuestas[id] || POR_DEFECTO[id] })
  return [
    [ficha.sala.superficie, T.superficie],
    [ficha.sala.altura, T.altura],
    [opcion('visitantes'), T.personas],
    [opcion('duracion'), T.duracion],
  ]
}

/** La tabla de datos: cada fila crece con su texto y la letra se achica hasta que todo entra. */
function Tabla({ ficha, respuestas }) {
  const configuraciones = ficha.configuraciones.length
    ? ficha.configuraciones.map((c) => `${c.nombre} (${c.piezas.map((p) => `${p.pieza} × ${p.cantidad}`).join(', ')})`).join(' · ')
    : ficha.caso.kitBase
  const filas = [
    [T.espacio, respuestas.espacio.modo === 'propio' ? describirRespuesta('espacio', respuestas) : ficha.lugar],
    [T.transmitir, ficha.transmitir],
    [T.configuraciones, configuraciones],
    [T.materiales, ficha.materiales.map((m) => m.nombre).join(' · ')],
    [T.paleta, null],
    [T.referencia, ficha.caso.tema],
  ].filter(([etiqueta, v]) => (etiqueta === T.paleta ? ficha.paleta.length : v))

  // La paleta: hexágono y nombre, en los renglones que hagan falta.
  const paleta = (t) => {
    let x = 0
    let fila = 0
    const items = ficha.paleta.map((p) => {
      const w = 6 + ancho(p.nombre, t)
      if (x && x + w > 134) {
        x = 0
        fila += 1
      }
      const item = { ...p, x, fila }
      x += w + 6
      return item
    })
    return { items, filas: fila + 1 }
  }

  const armar = (t, tope = 99) => {
    let y = 214
    const lista = filas.map(([etiqueta, valor]) => {
      const lineas = valor === null ? null : recortar(renglones(valor, 134, t), tope)
      const n = lineas ? lineas.length : paleta(t).filas
      const alto = Math.max(8, 8 + (n - 1) * t * 1.4)
      const fila = { etiqueta, lineas, y, alto }
      y += alto
      return fila
    })
    return { t, lista, fin: y }
  }
  let tabla = armar(2.6)
  for (let t = 2.5; tabla.fin > 273 && t >= 1.9; t -= 0.1) tabla = armar(t)
  for (let tope = 8; tabla.fin > 273 && tope >= 1; tope -= 1) tabla = armar(1.9, tope)
  const { t, lista } = tabla

  return lista.map((f) => (
    <g key={f.etiqueta}>
      <Texto x={14} y={f.y + 5} t={2.3} color={GRIS} lineas={f.etiqueta} />
      {f.lineas ? (
        <Texto x={62} y={f.y + 5} t={t} alto={t * 1.4} lineas={f.lineas} />
      ) : (
        paleta(t).items.map((p) => (
          <g key={p.nombre} transform={`translate(${62 + p.x} ${f.y + 5 + p.fila * t * 1.4})`}>
            <polygon points={hexagono(2, -0.9, 2.3)} fill={p.hex || '#fff'} stroke="#111" strokeWidth="0.35" />
            <Texto x={5.6} y={0} t={Math.min(t, 2.3)} lineas={p.nombre} />
          </g>
        ))
      )}
      <Linea y={f.y + f.alto + 0.2} color="#ccc" grosor={0.15} />
    </g>
  ))
}

export default function HojaFicha({ ficha, respuestas, planta, fecha }) {
  const tipo = tiposMemoria.find((x) => x.familia === ficha.familia)
  const disclaimer = renglones(resultado.recorrido.ilustrativo, 140, 2.1)

  return (
    <svg viewBox="0 0 210 297" role="img" aria-label={`${T.cabecera}: ${ficha.titulo}`} className="block w-full">
      <rect width="210" height="297" fill="#fff" />

      <Texto x={105} y={9} t={2.4} color="#555" lineas={`${marca.nombre.toUpperCase()} · ${T.cabecera}`} textAnchor="middle" />
      <polyline points="0,58 68,19 210,19" fill="none" stroke="#111" strokeWidth="0.35" />
      <Titulo texto={ficha.titulo} />
      <polygon points={hexagono(108, 27.5, 2.6)} style={{ fill: tipo.color }} stroke="#111" strokeWidth="0.35" />
      <Texto x={113} y={28.4} t={2.7} peso={700} lineas={tipo.nombre.toUpperCase()} />
      <Brief texto={ficha.concepto || ficha.caso.propuesta} />

      <Texto x={14} y={67.8} t={2.5} peso={700} lineas={T.planta} />
      <Texto x={14 + ancho(`${T.planta}  `, 2.5, MONO, 700)} y={67.8} t={2.3} color={GRIS} lineas={resultado.salaDeEjemplo(ficha.exhibicion.nombreCorto)} />
      <rect x="14" y="70" width="182" height="118" fill="none" stroke="#bbb" strokeWidth="0.25" strokeDasharray="1 1" />
      {planta ? <Planta planta={planta} medidas={ficha.exhibicion.medidas} /> : <Texto x={105} y={130} t={2.6} color={GRIS} lineas={T.cargandoPlanta} textAnchor="middle" />}

      <Texto x={14} y={195.5} t={2.3} color={GRIS} lineas={T.numeros} />
      <Linea y={198} />
      {numeros(ficha, respuestas).map(([valor, etiqueta], i) => (
        <g key={etiqueta}>
          <Texto x={14 + i * 46} y={206.5} t={ajustar(valor, 43, 6, 2.6, DISPLAY, 700)} familia={DISPLAY} peso={700} lineas={valor} />
          <Texto x={14 + i * 46} y={211} t={2.1} color={GRIS} lineas={etiqueta} />
        </g>
      ))}
      <Linea y={214} />
      <Tabla ficha={ficha} respuestas={respuestas} />

      <Linea y={276} />
      <Texto x={14} y={282} t={3.2} familia={DISPLAY} peso={700} lineas={T.lema} />
      <Texto x={14} y={286.6} t={2.1} color={GRIS} lineas={disclaimer} />
      <Texto x={196} y={282} t={2.1} color={GRIS} lineas={resultado.generadaEl(fecha)} textAnchor="end" />
      {[190, 184.8, 179.6].map((x) => (
        <polygon key={x} points={hexagono(x, 288, 2)} fill="#fff" stroke="#111" strokeWidth="0.3" />
      ))}
    </svg>
  )
}
