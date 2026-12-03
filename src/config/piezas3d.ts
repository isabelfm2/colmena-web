// ─────────────────────────────────────────────────────────────
//  PERILLAS DEL VISOR DE PIEZAS 3D
//  (componentes/nosotras/VisorPieza.jsx y lib/materialesPiezas.js)
// ─────────────────────────────────────────────────────────────

export const VISOR_PIEZAS = {
  /** Cuánto antes de llegar a la sección empieza a cargarse el visor (px). */
  adelanto: 300,
  /** Radio al que se escala cada pieza (todas quedan del mismo "tamaño"). */
  radio: 1.5,
  /** Campo de visión de la cámara (grados). */
  campoVision: 30,
  /** Qué tan lejos queda la cámara (1 = la pieza central justo entra de alto). */
  margen: 1.12,
  /** Altura de la cámara: cuánto se mira la pieza desde arriba (0 = de frente). */
  altura: 0.28,
  /** Ángulo en que descansa cada pieza (radianes; 0 = de frente). */
  anguloReposo: -0.6,

  /** LA RULETA */
  ruleta: {
    /** Duración del paso de una pieza a otra (ms). */
    duracion: 500,
    /** Tamaño de las vecinas respecto de la central. */
    escalaVecinas: 0.6,
    /** Hacia atrás que quedan las vecinas (en radios de pieza). */
    fondoVecinas: 2.2,
    /** Dónde quedan las vecinas a lo ancho (1 = contra el borde del visor). */
    anchoVecinas: 0.74,
    /** Cuánto gira la que entra antes de quedar en su ángulo (radianes). */
    giroEntrada: 0.7,
    /** Cuánto tarda ese giro de entrada (ms). */
    duracionGiro: 600,
    /** Qué tan claras se ven las vecinas (0 = igual que la central, 1 = blancas). */
    claridadVecinas: 0.65,
  },

  /** Giro automático de la pieza central. Apagado: gira solo al arrastrarla.
   *  Poné true para volver al giro lento (consume batería: dibuja todo el tiempo). */
  giroAutomatico: false,
  /** Velocidad de ese giro: radianes por segundo. */
  velocidadGiro: 0.18,
  /** Inercia al soltar un arrastre: más alto = frena antes. */
  frenado: 4,
  /** Arrastre: radianes por píxel. */
  sensibilidad: 0.008,
  /** Un arrastre más rápido que esto (ms) y más largo que "deslizar" (px) pasa de pieza. */
  rapido: 300,
  deslizar: 60,
  /** Parte del ancho (a cada lado) donde arrastrar o tocar pasa de pieza. */
  costados: 0.22,

  /** Resolución máxima de pantalla (2 = retina). 1.5 alcanza y cuesta mucho menos. */
  dprMaximo: 1.5,
  /** Suavizado de bordes. Sin él las barras finas (cf17) se ven escalonadas, y el costo es casi el mismo. */
  antialias: true,
  /** Cuántos workers decodifican los .glb fuera del hilo principal. */
  workers: 2,
  /** Resolución del paso extra que dibuja lo que se ve a través del acrílico (1 = completa). */
  resolucionTransmision: 0.5,
  /** Luz del ambiente (reflejos de los metales y el acrílico). */
  ambiente: 0.9,
  luzDireccional: 1.2,
  /** Cuántas veces se repite cada textura por metro (los .glb están en metros).
   *  Más alto = relieve más fino. Cada relieve multiplica esto en lib/materialesPiezas.js. */
  repeticionTextura: 1,
}

/**
 * EL ESTADO INICIAL de la personalización (lo que vuelve con "Restablecer").
 * Los colores salen de cómo vienen los .glb.
 */
export const PERSONALIZACION_INICIAL = {
  barras: { color: '#b0b2b4', terminacion: 'semimate' },
  nexos: { color: '#3a3a3e', terminacion: 'semimate' },
  paneles: { material: 'chapa', color: '#e6e0d4', terminacion: 'semimate' },
  telas: { tipo: 'gasa', color: '#f5f5f0' },
  unica: { color: '#c7bfb0', terminacion: 'semimate' },
}

/** Cómo se ve cada terminación sobre chapa (metal). */
export const CHAPA = {
  pulido: { metalness: 0.9, roughness: 0.2 },
  semimate: { metalness: 0.75, roughness: 0.5 },
  texturado: { metalness: 0.6, roughness: 0.8, relieve: 0.6 },
}

/** Impresión 3D (nexos): plástico, sin metal. */
export const IMPRESION = {
  pulido: { roughness: 0.25, clearcoat: 0.6 },
  semimate: { roughness: 0.55 },
  texturado: { roughness: 0.8, relieve: 0.5 },
}

/** En las vecinas el acrílico no usa transmisión (es caro): transparencia simple. */
export const ACRILICO_VECINA = { opacidad: 0.4 }

/** Acrílicos de los paneles (en la pieza central). */
export const ACRILICO = {
  acrilicoTransparente: { transmission: 0.9, roughness: 0.05, thickness: 0.05 },
  acrilicoEsmerilado: { transmission: 0.7, roughness: 0.75, thickness: 0.05 },
  acrilicoTexturado: { transmission: 0.6, roughness: 0.3, thickness: 0.05, relieve: 0.9 },
  acrilicoAcanalado: { transmission: 0.75, roughness: 0.15, thickness: 0.05, relieve: 1.6 },
}

/**
 * Telas. Un tipo nuevo de src/content/piezas3d.ts necesita su línea acá.
 *   opacity → menos de 1 = translúcida · sheen → brillo de tela (0–1)
 *   sheenRoughness → qué tan concentrado es ese brillo · brilloClaro → cuánto más claro que la tela es el brillo
 */
export const TELAS: Record<string, { opacity?: number; roughness: number; sheen?: number; sheenRoughness?: number; brilloClaro?: number }> = {
  gasa: { opacity: 0.35, roughness: 0.9 },
  lona: { roughness: 0.92 },
  tusor: { roughness: 0.5, sheen: 0.45, sheenRoughness: 0.3, brilloClaro: 0.25 },
}
