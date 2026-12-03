import { forwardRef, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import headerCompleto from '../figma/header.svg?raw'

// El mismo header sin las pastillas: solo la barra y el logo. Es el que
// se usa en el formulario, donde lo único que hay que poder hacer es
// volver al inicio.
const headerSoloLogo = headerCompleto
  .replace(/<g id="Component \d">[\s\S]*?<\/g>/g, '')
  .replace(/<path id="QUIERO GENERAR MI EXPERIENCIA"[^>]*\/>/, '')
  .replace(/<path id="Vector"[^>]*\/>/, '')
  // La barra de Figma tiene muescas abajo, una por cada pastilla que cuelga
  // de ella. Sin pastillas quedarían vacías, así que se dibuja la barra con
  // el borde de abajo recto y se deja solo la muesca del logo.
  .replace(
    /(<g id="Vector 6"[^>]*>\s*<path d=")[^"]+/,
    '$1M24.0561 72.654H1V0H1440V72.654H115.278L96.2316 105H43.6036L24.0561 72.654Z',
  )

// Cada zona clickeable del header. El "grupo" es el nombre de la
// capa en Figma: de ahí sacamos dónde ponerla, así no hay ninguna
// medida escrita a mano.
//
// Las "pastillas" (ACTIVACIONES, CATÁLOGO, NOSOTRAS, el botón de GENERAR
// y MI CUENTA) se invierten al pasar el mouse: el fondo se pone negro
// y el texto paper. Para eso cada una dice cuál es su contorno
// ("fondo") y cuál su texto ("texto"), que son capas de Figma.
//
// En la animación (/animacion) los links van a "#" y el logo reinicia la
// secuencia. En las páginas (modo "pagina") cada zona va a su "ruta", y
// la pastilla de la página donde estás queda invertida y marcada con
// aria-current. "activaEn" lista las rutas que la dejan marcada.
const ZONAS = [
  // El logo vuelve a pasar la animación de apertura desde el principio.
  {
    grupo: 'image 177',
    etiqueta: 'Mente Colmena, volver a ver la animación',
    etiquetaPagina: 'Colmena, ir al inicio',
    href: '#',
    ruta: '/',
    reinicia: true,
  },
  {
    grupo: 'Component 5',
    etiqueta: 'Activaciones',
    href: '#',
    fondo: 'Vector 7',
    texto: 'ACTIVACIONES', // el texto de esta pastilla es un <text>, no un trazo
    ruta: '/mapa',
    activaEn: ['/mapa'],
  },
  { grupo: 'Component 8', etiqueta: 'Catálogo', href: '#', fondo: 'Vector 8', ruta: '/catalogo', activaEn: ['/catalogo'] },
  { grupo: 'Component 7', etiqueta: 'Nosotras', href: '#', fondo: 'Vector 9', ruta: '/nosotras', activaEn: ['/nosotras'] },
  {
    grupo: 'Vector',
    etiqueta: 'Quiero generar mi experiencia',
    href: '#',
    fondo: 'Vector',
    texto: 'QUIERO GENERAR MI EXPERIENCIA',
    abreFormulario: true, // en la animación abre el formulario de iniciar sesión
    ruta: '/formulario',
    activaEn: ['/formulario', '/resultado'],
  },
  {
    grupo: 'Component 9',
    etiqueta: 'Mi cuenta',
    href: '#',
    fondo: 'Vector 10',
    ruta: '/cuenta',
    activaEn: ['/cuenta', '/login', '/registro'],
  },
]

// En el formulario el header tiene una sola zona: el logo, que vuelve al inicio.
const ZONAS_SOLO_LOGO = [
  {
    grupo: 'image 177',
    etiqueta: 'Mente Colmena, volver al inicio',
    etiquetaPagina: 'Colmena, ir al inicio',
    href: '#',
    ruta: '/',
    vuelve: true,
  },
]

// Colores de la pastilla invertida.
// El header es un dibujo de Figma en blanco y negro: en modo oscuro se invierte
// entero con un filtro (ver index.css), así que acá van colores fijos.
const COLOR_FONDO = 'black'
const COLOR_TEXTO = 'white'
const DURACION = '150ms'

/** Envolvente convexa de un conjunto de puntos (cadena monótona). */
function envolvente(puntos) {
  const p = [...puntos].sort((a, b) => a.x - b.x || a.y - b.y)
  const cruz = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x)
  const abajo = []
  for (const pt of p) {
    while (abajo.length >= 2 && cruz(abajo[abajo.length - 2], abajo[abajo.length - 1], pt) <= 0) {
      abajo.pop()
    }
    abajo.push(pt)
  }
  const arriba = []
  for (const pt of [...p].reverse()) {
    while (arriba.length >= 2 && cruz(arriba[arriba.length - 2], arriba[arriba.length - 1], pt) <= 0) {
      arriba.pop()
    }
    arriba.push(pt)
  }
  return [...abajo.slice(0, -1), ...arriba.slice(0, -1)]
}

/**
 * Arma el relleno de una pastilla.
 *
 * En Figma el contorno de cada pastilla es una línea fina, no una
 * forma rellena: no hay nada para pintar de negro. Lo que hacemos es
 * recorrer ese contorno, tomar su envolvente (que es la forma de la
 * pastilla) y dibujarla detrás del texto, invisible. Al pasar el mouse
 * se hace visible y el texto se pone paper.
 */
function crearRelleno(contorno, texto) {
  const largo = contorno.getTotalLength()
  const pasos = 400
  const puntos = []
  for (let i = 0; i <= pasos; i++) {
    const pt = contorno.getPointAtLength((largo * i) / pasos)
    puntos.push({ x: pt.x, y: pt.y })
  }
  const casco = envolvente(puntos)

  const relleno = document.createElementNS('http://www.w3.org/2000/svg', 'polygon')
  relleno.setAttribute('points', casco.map((q) => `${q.x.toFixed(2)},${q.y.toFixed(2)}`).join(' '))
  relleno.style.fill = COLOR_FONDO
  relleno.style.opacity = '0'
  relleno.style.transition = `opacity ${DURACION} ease-out`

  // Va ANTES del texto, así el texto queda arriba.
  texto.parentNode.insertBefore(relleno, texto)
  texto.style.transition = `fill ${DURACION} ease-out`
  return relleno
}

/**
 * El header del frame LANDING 8.
 *
 * El dibujo es el export de Figma tal cual, con su sombra: no está
 * rehecho a mano, así que los hexágonos, el filete y la sombra son
 * exactamente los del diseño.
 *
 * Encima van links transparentes, uno por zona. Dónde va cada uno no
 * está escrito a mano: se lo preguntamos al SVG por el nombre de la
 * capa, así que si en Figma movés un hexágono, el link se mueve con
 * él. Cada link lleva su texto para los lectores de pantalla.
 *
 * Al pasar el mouse (o llegar con el teclado) las pastillas se
 * invierten: fondo negro y texto paper.
 *
 * El logo no va a ningún lado: al apretarlo se repite la animación de
 * apertura desde el principio (la secuencia se ve una sola vez, y esta
 * es la forma de volver a verla).
 *
 * Arranca escondido y entra con un fundido cuando la cámara llega al
 * último encuadre; de eso se encarga el hook usaEncabezado.
 */
const Encabezado = forwardRef(function Encabezado(
  { alReiniciar, alAbrirFormulario, soloLogo = false, alVolver, pagina = false },
  ref,
) {
  const headerSvg = soloLogo ? headerSoloLogo : headerCompleto
  const zonasAUsar = soloLogo ? ZONAS_SOLO_LOGO : ZONAS
  const navegar = useNavigate()
  const { pathname } = useLocation()
  // En modo página: la zona que corresponde a la ruta actual.
  const grupoDeRuta = pagina
    ? zonasAUsar.find((z) =>
        z.activaEn?.some((r) => pathname === r || pathname.startsWith(`${r}/`)),
      )?.grupo
    : undefined
  const svg = useRef(null)
  const [zonas, setZonas] = useState([])
  // Qué pastilla está invertida ahora (el "grupo" de la zona), si hay.
  const [activa, setActiva] = useState(null)
  // Para cada pastilla: su relleno y su texto, para poder cambiarlos.
  const piezas = useRef({})

  useEffect(() => {
    if (!svg.current) return
    const raiz = svg.current.querySelector('svg')
    if (!raiz) return
    const caja = raiz.viewBox.baseVal

    const medidas = zonasAUsar.map((z) => {
      const nodo = raiz.querySelector(`[id="${z.grupo}"]`)
      if (!nodo) return null

      if (z.fondo) {
        const contorno = raiz.querySelector(`[id="${z.fondo}"]`)
        // El texto es el primer path del grupo que no es el contorno,
        // o el que se nombra explícitamente.
        const texto = z.texto
          ? raiz.querySelector(`[id="${z.texto}"]`)
          : nodo.querySelector(`path:not([id="${z.fondo}"])`)
        if (contorno && texto && !piezas.current[z.grupo]) {
          piezas.current[z.grupo] = { relleno: crearRelleno(contorno, texto), texto }
        }
      }

      const b = nodo.getBBox()
      return {
        ...z,
        izquierda: (b.x / caja.width) * 100,
        arriba: (b.y / caja.height) * 100,
        ancho: (b.width / caja.width) * 100,
        alto: (b.height / caja.height) * 100,
      }
    }).filter(Boolean)

    setZonas(medidas)
  }, [zonasAUsar])

  // Cada vez que cambia la pastilla activa: se invierte esa y se
  // vuelven a su estado normal las demás.
  useEffect(() => {
    for (const [grupo, p] of Object.entries(piezas.current)) {
      const invertida = grupo === activa || grupo === grupoDeRuta
      p.relleno.style.opacity = invertida ? '1' : '0'
      p.texto.style.fill = invertida ? COLOR_TEXTO : 'black'
    }
  }, [activa, zonas, grupoDeRuta])

  return (
    <header
      ref={ref}
      // En el formulario el header ya está a la vista; en la secuencia
      // arranca escondido y lo muestra usaEncabezado.
      style={soloLogo || pagina ? undefined : { opacity: 0, visibility: 'hidden' }}
      // En las páginas el header queda pegado arriba al scrollear, ocupando
      // su lugar; en la animación va fijo encima de todo.
      className={
        pagina
          ? 'pointer-events-none sticky inset-x-0 top-0 z-header'
          : 'pointer-events-none fixed inset-x-0 top-0 z-header'
      }
    >
      <div className="relative w-full">
        <div
          ref={svg}
          className="w-full [&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: headerSvg }}
        />

        <nav aria-label="Principal" className="absolute inset-0">
          {zonas.map((z) => (
            <a
              key={z.grupo}
              href={pagina ? z.ruta : z.href}
              aria-current={pagina && z.grupo === grupoDeRuta ? 'page' : undefined}
              onClick={(e) => {
                if (pagina) {
                  // Navegación de las páginas: sin recargar.
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return
                  e.preventDefault()
                  navegar(z.ruta)
                  return
                }
                if (z.vuelve) {
                  e.preventDefault()
                  alVolver?.()
                }
                if (z.reinicia) {
                  e.preventDefault()
                  alReiniciar?.()
                }
                if (z.abreFormulario) {
                  e.preventDefault()
                  alAbrirFormulario?.()
                }
              }}
              onPointerEnter={() => z.fondo && setActiva(z.grupo)}
              onPointerLeave={() => setActiva((a) => (a === z.grupo ? null : a))}
              onFocus={() => z.fondo && setActiva(z.grupo)}
              onBlur={() => setActiva((a) => (a === z.grupo ? null : a))}
              className="pointer-events-auto absolute block rounded-[2px]"
              style={{
                left: `${z.izquierda}%`,
                top: `${z.arriba}%`,
                width: `${z.ancho}%`,
                height: `${z.alto}%`,
              }}
            >
              <span className="sr-only">{pagina && z.etiquetaPagina ? z.etiquetaPagina : z.etiqueta}</span>
            </a>
          ))}
        </nav>
      </div>
    </header>
  )
})

export default Encabezado
