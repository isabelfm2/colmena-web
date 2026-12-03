/* oxlint-disable react-hooks/rules-of-hooks --
   El hook se llama "usaTextos", en español. La regla espera el
   prefijo "use" en inglés. Es solo el nombre. */
import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { BLOQUES, TIPEO } from '../datos/textos'
import { ventanaDe } from '../datos/linea-de-tiempo'

/**
 * Hace aparecer y desaparecer los textos, con el barrido letra por
 * letra.
 *
 * El barrido NO está atado al scroll: se dispara cuando la cámara
 * llega al encuadre y corre solo, a su ritmo. Atado al scroll, si
 * scrolleás despacio las letras titilan de a una y se siente
 * trabado; así siempre entra con el mismo pulso.
 *
 * Cada letra no aparece de golpe: entra desenfocada y corrida, y se
 * resuelve. Eso es lo que lo hace leer como un barrido que avanza y
 * no como una máquina de escribir.
 */
export function usaTextos({ capa }) {
  const aplicar = useRef(() => {})

  useEffect(() => {
    if (!capa.current) return
    const raiz = capa.current

    const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const fichas = BLOQUES.map((b) => {
      const nodo = raiz.querySelector(`[data-bloque="${b.id}"]`)
      if (!nodo) return null

      // Las piezas del bloque: título, bajada, o palabras sueltas.
      const piezas = [...nodo.querySelectorAll('[data-pieza]')].map((el) => {
        return {
          el,
          letras: el.querySelectorAll('.letra'),
          cx: parseFloat(el.dataset.cx),
          cy: parseFloat(el.dataset.cy),
          cuerpoFigma: parseFloat(el.dataset.cuerpo),
          objetivo: parseFloat(el.dataset.ancho),
          cuerpo: parseFloat(el.dataset.cuerpo),
        }
      })

      // Ventana de scroll en la que el bloque está en pantalla:
      // empieza a entrar sobre el final del viaje, se queda toda la
      // pausa, y se va apenas arranca el viaje siguiente.
      const propia = ventanaDe(b.enEncuadre)
      const siguiente = ventanaDe(b.enEncuadre + 1)
      const desde = propia.llegada - propia.largoViaje * TIPEO.apareceEn
      const hasta = siguiente.largoViaje
        ? propia.salida + siguiente.largoViaje * TIPEO.desapareceEn
        : 1.1

      const entrada = gsap.timeline({ paused: true })

      if (sinMovimiento) {
        // Sin animación: los textos simplemente están.
        for (const p of piezas) {
          entrada.set(p.letras, { opacity: 1, filter: 'none', x: 0 })
        }
      } else {
        piezas.forEach((p, i) => {
          if (!p.letras.length) return
          entrada.fromTo(
            p.letras,
            {
              opacity: 0,
              x: TIPEO.corrimiento,
              filter: `blur(${TIPEO.desenfoque}px)`,
            },
            {
              opacity: 1,
              x: 0,
              filter: 'blur(0px)',
              duration: TIPEO.duracionLetra / 1000,
              ease: 'power2.out',
              stagger: TIPEO.porLetra / 1000,
            },
            (i * TIPEO.desfasePieza) / 1000,
          )
        })
      }

      return { nodo, entrada, piezas, desde, hasta, visible: false }
    }).filter(Boolean)

    aplicar.current = (avance, vista) => {
      for (const f of fichas) {
        const deberia = avance >= f.desde && avance <= f.hasta

        // Reubicar solo lo que está en pantalla: lo demás no importa.
        if (deberia && vista) {
          for (const p of f.piezas) {
            const e = p.el.style
            e.left = `${vista.izquierda + p.cx * vista.escala}px`
            e.top = `${vista.arriba + p.cy * vista.escala}px`
            p.el.querySelector('p').style.fontSize = `${p.cuerpo * vista.escala}px`
          }
        }

        if (deberia === f.visible) continue
        f.visible = deberia
        // Queda anotado en el elemento, para poder revisarlo.
        f.nodo.dataset.estado = deberia ? 'dentro' : 'fuera'

        if (deberia) {
          gsap.killTweensOf(f.nodo)
          // La visibilidad se pone acá y no adentro de la línea de
          // tiempo: así el bloque está en pantalla desde el primer
          // cuadro, sin esperar a que arranque la animación.
          gsap.set(f.nodo, { opacity: 1, visibility: 'visible' })
          f.entrada.restart()
        } else {
          // Al salir se va con un fundido rápido, no deshaciendo el
          // barrido: el barrido al revés roba atención justo cuando
          // la cámara arranca el movimiento siguiente.
          f.entrada.pause()
          gsap.to(f.nodo, {
            opacity: 0,
            duration: sinMovimiento ? 0 : TIPEO.salida / 1000,
            ease: 'power1.out',
            onComplete: () => gsap.set(f.nodo, { visibility: 'hidden' }),
          })
        }
      }
    }

    // La tipografía del navegador no mide exacto lo mismo que la de
    // Figma: suele dar un 10% más ancha. Medimos cada texto y ajustamos
    // su cuerpo para que ocupe lo mismo que en Figma. Si no, los textos
    // se van encima de las líneas.
    //
    // Se vuelve a medir cuando el navegador terminó de preparar las fuentes.
    let ultima = { avance: 0, vista: null }
    const medir = () => {
      for (const f of fichas) {
        for (const p of f.piezas) {
          const parrafo = p.el.querySelector('p')
          parrafo.style.fontSize = `${p.cuerpoFigma}px`
          const natural = parrafo.offsetWidth
          p.cuerpo = natural > 0 && p.objetivo > 0 ? p.cuerpoFigma * (p.objetivo / natural) : p.cuerpoFigma
        }
      }
      // Re-acomodamos con lo nuevo sin esperar al próximo cuadro.
      if (ultima.vista) aplicar.current(ultima.avance, ultima.vista)
    }
    medir()

    let vivo = true
    if (document.fonts) {
      document.fonts.ready
        .then(() => {
          if (vivo) medir()
        })
        .catch(() => {})
    }

    // Guardamos la última vista para poder re-acomodar al medir.
    const acomodar = aplicar.current
    aplicar.current = (avance, vista) => {
      if (vista) ultima = { avance, vista }
      acomodar(avance, vista)
    }

    aplicar.current(0)

    return () => {
      vivo = false
      aplicar.current = () => {}
      for (const f of fichas) f.entrada.kill()
    }
  }, [capa])

  return aplicar
}
