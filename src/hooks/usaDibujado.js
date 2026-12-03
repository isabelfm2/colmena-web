/* oxlint-disable react-hooks/rules-of-hooks --
   El hook se llama "usaDibujado", en español. La regla espera el
   prefijo "use" en inglés. Es solo el nombre. */
import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { PASOS, DIBUJADO } from '../datos/dibujado'
import { viajeHacia } from '../datos/linea-de-tiempo'

/** De "Line 56" a "rev-Line-56", que sirve como id de HTML. */
const comoId = (nombre) => 'rev-' + nombre.replace(/\s+/g, '-')

const limitar = (v) => Math.min(1, Math.max(0, v))

/**
 * Dibuja las líneas de a poco, como si se trazaran con un lápiz.
 *
 * El truco: la textura rugosa de estas líneas NO es un trazo, es un
 * contorno relleno. Por eso no sirve el método clásico de animar el
 * guion del trazo. Lo que hacemos es tapar cada línea con una
 * máscara y correrla: la máscara sí es un trazo común, y al
 * descubrirse va mostrando el contorno rugoso tal cual.
 *
 * Para que vaya fluido, cada línea tiene tres estados y solo el del
 * medio es caro:
 *   - todavía no empezó → el grupo se saca del dibujo (display none)
 *   - trazándose        → con máscara
 *   - terminada         → se le saca la máscara
 * Las máscaras son lo más pesado de dibujar, así que tenerlas solo
 * mientras hacen falta es lo que saca el tironeo en el zoom, donde
 * ya está todo dibujado.
 *
 * Devuelve una función que recibe el avance total (0 a 1) y acomoda
 * todas las líneas. La llama la cámara en cada cuadro.
 */
export function usaDibujado({ svg }) {
  const aplicar = useRef(() => {})

  useEffect(() => {
    if (!svg.current) return
    const raiz = svg.current
    const suavizar = gsap.parseEase(DIBUJADO.suavizado)

    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs')
    raiz.appendChild(defs)

    const registro = []

    for (const paso of PASOS) {
      const n = paso.lineas.length
      // Las líneas de un paso se trazan durante el viaje que
      // lleva hasta ese encuadre.
      const tramo = viajeHacia(paso.alLlegarAlEncuadre)
      const pedazo = 1 / (1 + (n - 1) * (1 - DIBUJADO.solape))
      const corrimiento = pedazo * (1 - DIBUJADO.solape)

      paso.lineas.forEach((nombre, i) => {
        const trazo = raiz.querySelector(`[id="${nombre}"]`)
        if (!trazo) {
          console.warn(`[trama] no encontré la línea "${nombre}"`)
          return
        }

        const largoContorno = trazo.getTotalLength()
        const a = trazo.getPointAtLength(0)
        // El contorno va por un lado de la línea y vuelve por el
        // otro: la mitad del recorrido cae en la punta opuesta.
        const b = trazo.getPointAtLength(largoContorno / 2)
        const largo = Math.hypot(b.x - a.x, b.y - a.y) || 1

        const mascara = document.createElementNS('http://www.w3.org/2000/svg', 'mask')
        mascara.setAttribute('id', comoId(nombre))
        mascara.setAttribute('maskUnits', 'userSpaceOnUse')
        mascara.setAttribute('x', '-400')
        mascara.setAttribute('y', '-400')
        mascara.setAttribute('width', '2400')
        mascara.setAttribute('height', '2000')

        const revelador = document.createElementNS('http://www.w3.org/2000/svg', 'line')
        revelador.setAttribute('x1', a.x)
        revelador.setAttribute('y1', a.y)
        revelador.setAttribute('x2', b.x)
        revelador.setAttribute('y2', b.y)
        revelador.setAttribute('stroke', 'white')
        revelador.setAttribute('stroke-width', String(DIBUJADO.grosorMascara))
        revelador.setAttribute('stroke-linecap', 'butt')
        revelador.setAttribute('stroke-dasharray', `${largo} ${largo}`)
        revelador.setAttribute('stroke-dashoffset', String(largo))
        mascara.appendChild(revelador)
        defs.appendChild(mascara)

        const grupo = document.createElementNS('http://www.w3.org/2000/svg', 'g')
        trazo.parentNode.insertBefore(grupo, trazo)
        grupo.appendChild(trazo)

        const largoTramo = tramo ? tramo.fin - tramo.inicio : 0
        registro.push({
          grupo,
          revelador,
          largo,
          ultimo: -1,
          estado: null,
          siempre: !tramo,
          desde: tramo ? tramo.inicio + i * corrimiento * largoTramo : 0,
          hasta: tramo ? tramo.inicio + (i * corrimiento + pedazo) * largoTramo : 0,
          id: comoId(nombre),
        })
      })
    }

    // Cambia el estado de una línea solo cuando de verdad cambió:
    // tocar el DOM de más es justamente lo que tironea.
    const ponerEstado = (l, nuevo) => {
      if (l.estado === nuevo) return
      l.estado = nuevo
      if (nuevo === 'oculta') {
        l.grupo.style.display = 'none'
        l.grupo.removeAttribute('mask')
      } else if (nuevo === 'trazando') {
        l.grupo.style.display = ''
        l.grupo.setAttribute('mask', `url(#${l.id})`)
      } else {
        l.grupo.style.display = ''
        l.grupo.removeAttribute('mask')
      }
    }

    aplicar.current = (avance) => {
      for (const l of registro) {
        const p = l.siempre
          ? 1
          : suavizar(limitar((avance - l.desde) / (l.hasta - l.desde)))

        if (p <= 0.001) {
          ponerEstado(l, 'oculta')
        } else if (p >= 0.999) {
          ponerEstado(l, 'lista')
        } else {
          ponerEstado(l, 'trazando')
          if (Math.abs(p - l.ultimo) > 0.002) {
            l.revelador.setAttribute('stroke-dashoffset', String(l.largo * (1 - p)))
          }
        }
        l.ultimo = p
      }
    }

    aplicar.current(0)

    return () => {
      aplicar.current = () => {}
      defs.remove()
      for (const l of registro) {
        const trazo = l.grupo.firstChild
        if (trazo) l.grupo.parentNode.insertBefore(trazo, l.grupo)
        l.grupo.remove()
      }
    }
  }, [svg])

  return aplicar
}
