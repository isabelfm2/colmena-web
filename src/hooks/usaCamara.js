/* oxlint-disable react-hooks/rules-of-hooks --
   El hook se llama "usaCamara", en español. La regla espera el
   prefijo "use" en inglés. Es solo el nombre. */
import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ENCUADRES, CAMARA } from '../datos/encuadres'
import { SEGMENTOS, segmentoEn } from '../datos/linea-de-tiempo'

gsap.registerPlugin(ScrollTrigger)

/**
 * Mueve la cámara sobre la trama a medida que se scrollea.
 *
 * Cómo funciona, en criollo:
 * - El dibujo entero vive en un SVG que ocupa toda la pantalla.
 * - La "cámara" es el viewBox de ese SVG: la ventana que se ve. Lo
 *   movemos nosotros en vez de usar un transform de CSS, porque con
 *   transform el navegador dibuja el SVG una vez y lo estira, y las
 *   líneas quedan borrosas.
 * - GSAP mueve UN solo número de 0 a 1 con el scroll, y de ese
 *   número sale todo lo demás: dónde está la cámara, qué líneas van
 *   dibujadas, qué texto se ve.
 *
 * El recorrido alterna viajes y pausas (ver linea-de-tiempo.js): al
 * llegar a cada encuadre la cámara se queda quieta un rato, aunque
 * sigas scrolleando, para que dé tiempo a leer.
 */
export function usaCamara({ seccion, visor, svg, indicador, avisar, terminada, alTerminar }) {
  useEffect(() => {
    if (!seccion.current || !visor.current || !svg.current) return

    const suavizar = gsap.parseEase(CAMARA.suavizado)

    // Un encuadre, visto como centro + ancho. El ancho va en
    // logaritmo: así el zoom crece parejo al ojo en vez de arrancar
    // de golpe y frenar al final.
    const comoCamara = (e) => ({
      cx: e.x + e.ancho / 2,
      cy: e.y + e.alto / 2,
      logAncho: Math.log(e.ancho),
      proporcion: e.ancho / e.alto,
    })
    const camaras = ENCUADRES.map(comoCamara)

    // Dado el avance total (0 a 1), ¿dónde está la cámara?
    const camaraEn = (avance) => {
      const s = segmentoEn(avance)

      if (s.tipo === 'quieto') {
        return { ...camaras[s.en - 1], encuadre: s.en, quieto: true }
      }

      const u = suavizar(
        Math.min(1, Math.max(0, (avance - s.inicio) / (s.fin - s.inicio))),
      )
      const a = camaras[s.de - 1]
      const b = camaras[s.a - 1]
      const mezcla = (p, q) => p + (q - p) * u
      return {
        cx: mezcla(a.cx, b.cx),
        cy: mezcla(a.cy, b.cy),
        logAncho: mezcla(a.logAncho, b.logAncho),
        proporcion: mezcla(a.proporcion, b.proporcion),
        encuadre: u < 0.5 ? s.de : s.a,
        quieto: false,
      }
    }

    // Escribe la cámara en el DOM. Nada de estado de React acá: esto
    // corre en cada cuadro y un re-render sería carísimo.
    const pintar = (avance) => {
      if (!svg.current) return
      const c = camaraEn(avance)
      const ancho = Math.exp(c.logAncho)
      const alto = ancho / c.proporcion
      const x = c.cx - ancho / 2
      const y = c.cy - alto / 2

      svg.current.setAttribute('viewBox', `${x} ${y} ${ancho} ${alto}`)
      svg.current.setAttribute(
        'preserveAspectRatio',
        CAMARA.ajuste === 'entero' ? 'xMidYMid meet' : 'xMidYMid slice',
      )

      // Cuántos píxeles de pantalla mide una unidad del dibujo, y
      // dónde cae el origen. Los textos lo usan para ubicarse encima
      // de la trama sin deformarse.
      const vw = window.innerWidth
      const vh = window.innerHeight
      const escala =
        CAMARA.ajuste === 'entero'
          ? Math.min(vw / ancho, vh / alto)
          : Math.max(vw / ancho, vh / alto)
      const vista = {
        x,
        y,
        escala,
        izquierda: vw / 2 - (x + ancho / 2) * escala,
        arriba: vh / 2 - (y + alto / 2) * escala,
      }

      for (const cb of avisar) cb?.current?.(avance, vista)

      if (indicador?.current) {
        indicador.current.textContent =
          `ENCUADRE ${c.encuadre} / ${ENCUADRES.length}  ·  ` +
          `${ENCUADRES[c.encuadre - 1].nombre}${c.quieto ? '  ·  en pausa' : ''}`
      }
    }

    // Si la secuencia ya terminó (o la persona pidió menos movimiento):
    // el último encuadre, quieto. No hay scroll atado a nada: la página
    // scrollea normal y no se puede volver a la secuencia hasta que
    // se apriete el logo (ver Escena.jsx).
    if (terminada) {
      const pintarQuieto = () => pintar(1)
      pintarQuieto()
      window.addEventListener('resize', pintarQuieto)
      return () => window.removeEventListener('resize', pintarQuieto)
    }

    const reloj = { avance: 0 }
    pintar(0)

    // Atajo para revisar la cámara desde la consola sin scrollear:
    // probarCamara(0.42). Solo mientras trabajamos.
    if (import.meta.env.DEV) window.probarCamara = pintar

    const contexto = gsap.context(() => {
      gsap.to(reloj, {
        avance: 1,
        ease: 'none', // el suavizado lo aplicamos nosotros, tramo por tramo
        // Repintamos acá, en la animación, y no en el scroll: así la
        // cámara se dibuja también durante los cuadros en que viene
        // alcanzando al scroll, y no solo cuando la rueda se mueve.
        onUpdate: () => pintar(reloj.avance),
        // Cuando la cámara llega al último encuadre se termina la
        // secuencia: Escena la saca del medio y ya no se puede volver
        // para atrás.
        onComplete: () => alTerminar?.(),
        scrollTrigger: {
          trigger: seccion.current,
          start: 'top top',
          end: 'bottom bottom',
          pin: visor.current,
          pinSpacing: false,
          scrub: CAMARA.inercia > 0 ? CAMARA.inercia : true,
          invalidateOnRefresh: true,
          onRefresh: () => pintar(reloj.avance),
        },
      })
    }, seccion)

    const alRedimensionar = () => pintar(reloj.avance)
    window.addEventListener('resize', alRedimensionar)

    return () => {
      window.removeEventListener('resize', alRedimensionar)
      if (import.meta.env.DEV) delete window.probarCamara
      contexto.revert()
    }
  }, [seccion, visor, svg, indicador, avisar, terminada, alTerminar])
}

export { SEGMENTOS }
