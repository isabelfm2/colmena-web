import { useEffect, useRef } from 'react'
import { Construccion } from '../lib/construccion'

/**
 * CONSTRUCCIÓN CANVAS — la animación de hexágonos que se construyen y
 * reaccionan al cursor, como fondo de un bloque (hoy, el hero del landing).
 *
 * Ocupa todo el ancho y alto del contenedor, detrás del contenido
 * (position absolute, z-index bajo). Tiene pointer-events: none, así que el
 * texto, el nav y los botones siguen siendo clickeables; el mouse se escucha
 * con pointermove en window. La lógica está en src/lib/construccion.ts
 * (sin React); acá solo está el ciclo de vida.
 *
 *  - No oculta el cursor del sistema.
 *  - Se pausa si el bloque no se ve (IntersectionObserver) y si la pestaña
 *    está oculta. Limpia listeners y requestAnimationFrame al desmontar.
 *  - Resize: reconstruye. DPR máximo 2.
 *  - prefers-reduced-motion: dibuja el estado final estático.
 *  - Con el dedo, la grilla sigue al dedo; sin puntero hace un paseo lento.
 *  - Los colores salen de los tokens (--ink y --marca) y se actualizan si
 *    cambia el tema claro/oscuro.
 */
function leerColores() {
  const css = getComputedStyle(document.documentElement)
  const v = (n) => css.getPropertyValue(n).trim()
  return { ink: v('--ink'), marca: v('--marca') }
}

export default function ConstruccionCanvas({ className = '' }) {
  const canvas = useRef(null)

  useEffect(() => {
    const cv = canvas.current
    const contenedor = cv?.parentElement
    if (!cv || !contenedor) return undefined
    const ctx = cv.getContext('2d')
    if (!ctx) return undefined

    const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const sim = new Construccion({ reducido })
    sim.setColores(leerColores())

    // Estado del ciclo de vida (un objeto, porque se modifica fuera del render).
    const e = { visible: true, raf: 0, ultimo: 0, corriendo: false }

    const medir = () => {
      const r = contenedor.getBoundingClientRect()
      const W = Math.max(1, Math.round(r.width))
      const H = Math.max(1, Math.round(r.height))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      cv.width = W * dpr
      cv.height = H * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      sim.resize(W, H)
      if (reducido) {
        sim.construirEstatico()
        sim.draw(ctx)
      }
    }

    const cuadro = (t) => {
      const dt = Math.min(0.05, (t - e.ultimo) / 1000)
      e.ultimo = t
      sim.update(dt)
      sim.draw(ctx)
      e.raf = requestAnimationFrame(cuadro)
    }
    const arrancar = () => {
      if (e.corriendo || reducido || !e.visible || document.hidden) return
      e.corriendo = true
      e.ultimo = performance.now()
      e.raf = requestAnimationFrame(cuadro)
    }
    const frenar = () => {
      e.corriendo = false
      cancelAnimationFrame(e.raf)
    }

    // Puntero (mouse o dedo): coordenadas relativas al canvas. Sin puntero, la grilla hace su paseo sola.
    const apuntar = (clientX, clientY) => {
      const r = cv.getBoundingClientRect()
      const x = clientX - r.left
      const y = clientY - r.top
      sim.setMouse(x, y, x >= 0 && y >= 0 && x <= r.width && y <= r.height)
    }
    const alMover = (ev) => apuntar(ev.clientX, ev.clientY)
    const alTocar = (ev) => {
      const dedo = ev.touches[0]
      if (dedo) apuntar(dedo.clientX, dedo.clientY)
    }
    const alSalir = () => sim.setMouse(sim.mouse.x, sim.mouse.y, false)
    const alSoltar = (ev) => ev.pointerType === 'touch' && alSalir()
    if (!reducido) {
      window.addEventListener('pointermove', alMover)
      window.addEventListener('pointerdown', alMover)
      window.addEventListener('pointerup', alSoltar)
      window.addEventListener('pointercancel', alSoltar)
      window.addEventListener('touchmove', alTocar, { passive: true })
      window.addEventListener('touchend', alSalir)
      document.documentElement.addEventListener('pointerleave', alSalir)
      window.addEventListener('blur', alSalir)
    }

    const alCambiarVisibilidad = () => (document.hidden ? frenar() : arrancar())
    document.addEventListener('visibilitychange', alCambiarVisibilidad)

    const observadorVista = new IntersectionObserver(([entrada]) => {
      e.visible = entrada.isIntersecting
      if (e.visible) arrancar()
      else frenar()
    })
    observadorVista.observe(contenedor)

    // Resize: reconstruye desde cero.
    const observadorTam = new ResizeObserver(() => medir())
    observadorTam.observe(contenedor)

    // Cambio de tema: se vuelven a leer los colores de los tokens.
    const observadorTema = new MutationObserver(() => {
      sim.setColores(leerColores())
      if (reducido) sim.draw(ctx)
    })
    observadorTema.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

    medir()
    arrancar()

    return () => {
      frenar()
      window.removeEventListener('pointermove', alMover)
      window.removeEventListener('pointerdown', alMover)
      window.removeEventListener('pointerup', alSoltar)
      window.removeEventListener('pointercancel', alSoltar)
      window.removeEventListener('touchmove', alTocar)
      window.removeEventListener('touchend', alSalir)
      document.documentElement.removeEventListener('pointerleave', alSalir)
      window.removeEventListener('blur', alSalir)
      document.removeEventListener('visibilitychange', alCambiarVisibilidad)
      observadorVista.disconnect()
      observadorTam.disconnect()
      observadorTema.disconnect()
    }
  }, [])

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 h-full w-full ${className}`}
    />
  )
}
