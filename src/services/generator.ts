// ─────────────────────────────────────────────────────────────
//  GENERADOR DE LA EXPERIENCIA (lógica aislada)
//
//  generateExperience(respuestas, sala) → { zonas, piezas, layout, ... }
//
//  No toca la interfaz ni el almacenamiento: recibe las respuestas del
//  formulario y la sala, y devuelve datos. /resultado y la ficha
//  imprimible se alimentan de acá; después lo va a consumir el visor 3D.
//
//  REGLAS (todas simples y editables en los objetos de abajo)
//
//  1. VISITANTES POR DÍA → módulos y paneles de sonido.
//     Sale de PERSONAS_POR_DIA (src/config/filtros.ts): a más gente, más módulos y más sonido.
//
//  2. M² Y ALTURA DE LA SALA → tamaño y cantidad de zonas.
//     - La sala es un rectángulo de proporción PROPORCION_SALA con esos m².
//     - Siempre hay una zona "Recibir la memoria" (REPARTO_ZONAS.recibir
//       del ancho) y el resto es "Ejecutar la memoria".
//     - Si la sala tiene M2_PARA_SUBDIVIDIR m² o más, "Ejecutar" se parte
//       en varias zonas (una cada M2_POR_ZONA_EJECUTAR m², hasta MAX_ZONAS).
//     - Si la altura es menor a ALTURA_BAJA, cada módulo lleva un panel menos.
//       Si no hay altura (espacio exterior), se usa ALTURA_POR_DEFECTO.
//     - Si no caben todos los módulos en las zonas, se colocan los que
//       entran y se devuelve un aviso.
//
//  3. TIPO DE MEMORIA → color del hexágono de la experiencia (paleta de
//     marca) y piezas dominantes (se multiplican por FACTOR_DOMINANTE).
//     Ver TIPOS_DE_MEMORIA.
//
//  4. QUÉ QUERÉS TRANSMITIR O RECORDAR → se devuelve tal cual como
//     "textoSala". No se interpreta.
//
//  Las piezas y su regla de cantidad están en src/data/piezas_generador.json
//  (cantidad.por: modulos | sonido | m2 | fija, y cantidad.factor).
//  Las cantidades son provisorias.
//
//  LAYOUT: JSON con posiciones en metros. El origen (0,0) es el centro
//  de la sala; x va a lo ancho y z a lo largo. Cada ítem tiene su pieza,
//  posición x/z, rotación en grados y la zona. Los nexos (herrajes) no
//  se dibujan: solo se cuentan en la lista de piezas.
//  (Ahora sí: los nexos van en torno a la base de cada módulo.)
//  Cada ítem tiene su eje largo en la dirección "rotacion" del plano
//  (0° = a lo largo de x, 90° = a lo largo de z). El layout también lleva
//  la altura de la sala, el color de la experiencia y las zonas, así
//  una sola fuente alimenta la planta SVG y el visor 3D.
//
//  SALAS CON MODELO 3D: si la sala tiene modelo (src/config/viewer.ts),
//  su ancho, fondo y alto salen del interior medido del modelo y no de
//  los m². Los módulos y luces se ubican en una grilla de PASO_MODULOS_M
//  (2,75 m) dentro de las zonas de "Ejecutar".
// ─────────────────────────────────────────────────────────────

import { M2_SIN_DATO, PERSONAS_POR_DIA, personasPorValor } from '../config/filtros'
import piezasJson from '../data/piezas_generador.json'
import { getMemoriaColors, type TipoMemoria as Familia } from '../lib/memoria'
import type { Sala } from './formato'
import type { Respuestas } from './proyectos'

// ── Perillas ────────────────────────────────────────────────

/** Por tipo de memoria: color de la paleta y piezas dominantes. */
export const TIPOS_DE_MEMORIA: Record<string, { familia: Familia; dominantes: string[] }> = {
  'civico-politica': { familia: 'civica', dominantes: ['paneles', 'proyeccion', 'muro-radios'] },
  migratoria: { familia: 'migratoria', dominantes: ['telas', 'luz', 'base'] },
  artistica: { familia: 'artistica', dominantes: ['panel-sonido', 'luz', 'telas'] },
}

export const FACTOR_DOMINANTE = 1.5
export const PROPORCION_SALA = 1.5 // ancho / fondo
export const REPARTO_ZONAS = { recibir: 0.3 } // fracción del ancho
export const M2_PARA_SUBDIVIDIR = 150
export const M2_POR_ZONA_EJECUTAR = 150
export const MAX_ZONAS_EJECUTAR = 4
export const ALTURA_BAJA = 3
export const ALTURA_POR_DEFECTO = 3.5
export const PASO_MODULOS_M = 2.75 // distancia entre módulos (y entre luces del cielorraso)
export const MARGEN_ZONA_M = 0.8

export const NOMBRES_ZONAS = {
  recibir: 'Recibir la memoria',
  ejecutar: 'Ejecutar la memoria',
}

// ── Tipos ───────────────────────────────────────────────────

export interface Zona {
  id: string
  tipo: 'recibir' | 'ejecutar'
  nombre: string
  /** Centro de la zona, en metros desde el centro de la sala. */
  x: number
  z: number
  ancho: number
  fondo: number
}

export interface PiezaCantidad {
  id: string
  nombre: string
  funcion: string
  cantidad: number
  dominante: boolean
}

export interface ItemLayout {
  id: string
  pieza: string
  x: number
  z: number
  /** Grados. */
  rotacion: number
  zona: string
}

/** Colores de la experiencia: referencias a las variables de tokens.css. */
export interface ColorExperiencia {
  tipo: Familia
  principal: string
  texto: string
}

export interface Layout {
  ancho: number
  fondo: number
  alto: number
  alturaPaneles: number
  /** Color de la experiencia según el tipo de memoria (paleta de marca). */
  color: ColorExperiencia
  /** Las zonas, con su centro y medidas en metros. */
  zonas: Zona[]
  items: ItemLayout[]
}

export interface ExperienciaArmada {
  zonas: Zona[]
  piezas: PiezaCantidad[]
  layout: Layout
  /** Colores de la memoria elegida (principal y texto, de tokens.css). */
  color: ColorExperiencia
  dominantes: string[]
  modulos: number
  panelesSonido: number
  /** El texto de "qué querés transmitir o recordar", sin tocar. */
  textoSala: string
  advertencias: string[]
}

interface PiezaBase {
  id: string
  nombre: string
  funcion: string
  cantidad: { por: 'modulos' | 'sonido' | 'm2' | 'fija'; factor: number }
}

const redondear = (n: number, d = 2) => Number(n.toFixed(d))

// ── Generador ───────────────────────────────────────────────

export function generateExperience(respuestas: Respuestas, sala: Sala): ExperienciaArmada {
  const advertencias: string[] = []
  if (sala.m2Estimado) {
    advertencias.push(`El catálogo no trae la superficie de esta sala: la propuesta se armó con ${M2_SIN_DATO} m².`)
  }
  const tipo = TIPOS_DE_MEMORIA[respuestas.tipoMemoria] ?? TIPOS_DE_MEMORIA.artistica
  const colores = getMemoriaColors(tipo.familia)
  const colorExperiencia: ColorExperiencia = { tipo: tipo.familia, principal: colores.principal, texto: colores.texto }
  // Si la sala tiene modelo 3D, la sala ES el rectángulo medido del modelo
  // (src/config/viewer.ts); si no, se arma un rectángulo con los m².
  const alto = sala.interior?.alto ?? sala.alturaM ?? ALTURA_POR_DEFECTO
  const ancho = sala.interior?.ancho ?? redondear(Math.sqrt(sala.m2 * PROPORCION_SALA), 1)
  const fondo = sala.interior?.fondo ?? redondear(sala.m2 / ancho, 1)

  // 2. Zonas
  const anchoRecibir = redondear(ancho * REPARTO_ZONAS.recibir, 1)
  const zonas: Zona[] = [
    {
      id: 'recibir',
      tipo: 'recibir',
      nombre: NOMBRES_ZONAS.recibir,
      x: redondear(-ancho / 2 + anchoRecibir / 2),
      z: 0,
      ancho: anchoRecibir,
      fondo,
    },
  ]
  const cantidadEjecutar =
    sala.m2 >= M2_PARA_SUBDIVIDIR
      ? Math.min(MAX_ZONAS_EJECUTAR, Math.floor(sala.m2 / M2_POR_ZONA_EJECUTAR))
      : 1
  // "Ejecutar" ocupa el resto del ancho y, si se subdivide, se parte a lo
  // largo (apiladas en z), así cada zona queda ancha y legible.
  const anchoEjecutar = redondear(ancho - anchoRecibir, 1)
  const fondoEjecutar = redondear(fondo / cantidadEjecutar, 1)
  for (let i = 0; i < cantidadEjecutar; i++) {
    zonas.push({
      id: `ejecutar-${i + 1}`,
      tipo: 'ejecutar',
      nombre: cantidadEjecutar > 1 ? `${NOMBRES_ZONAS.ejecutar} ${i + 1}` : NOMBRES_ZONAS.ejecutar,
      x: redondear(-ancho / 2 + anchoRecibir + anchoEjecutar / 2),
      z: redondear(-fondo / 2 + fondoEjecutar * (i + 0.5)),
      ancho: anchoEjecutar,
      fondo: fondoEjecutar,
    })
  }
  const zonasEjecutar = zonas.filter((z) => z.tipo === 'ejecutar')

  // 1. Módulos y sonido según visitantes
  const regla = personasPorValor(respuestas.visitantes) ?? PERSONAS_POR_DIA[0]
  const deseados = regla.modulos

  // Celdas disponibles en cada zona de ejecución, intercaladas entre zonas.
  const celdasPorZona = zonasEjecutar.map((z) => {
    const cols = Math.max(0, Math.floor((z.ancho - 2 * MARGEN_ZONA_M) / PASO_MODULOS_M) + 1)
    const filas = Math.max(0, Math.floor((z.fondo - 2 * MARGEN_ZONA_M) / PASO_MODULOS_M) + 1)
    const x0 = z.x - ((cols - 1) * PASO_MODULOS_M) / 2
    const z0 = z.z - ((filas - 1) * PASO_MODULOS_M) / 2
    const celdas: { x: number; z: number; zona: string }[] = []
    for (let f = 0; f < filas; f++) {
      for (let c = 0; c < cols; c++) {
        celdas.push({ x: redondear(x0 + c * PASO_MODULOS_M), z: redondear(z0 + f * PASO_MODULOS_M), zona: z.id })
      }
    }
    return celdas
  })
  // Los módulos se reparten entre las zonas (lo que sobra va a las primeras)
  // y, dentro de cada una, se eligen celdas parejas en toda su superficie.
  const celdas: { x: number; z: number; zona: string }[] = []
  const reparto = celdasPorZona.map((_, i) =>
    Math.floor(deseados / celdasPorZona.length) + (i < deseados % celdasPorZona.length ? 1 : 0),
  )
  let faltan = 0
  celdasPorZona.forEach((lista, i) => {
    const k = Math.min(reparto[i], lista.length)
    faltan += reparto[i] - k
    for (let j = 0; j < k; j++) celdas.push(lista[Math.floor(((j + 0.5) * lista.length) / k)])
  })
  // Si una zona no alcanzó, se completa con celdas libres de las otras.
  for (const lista of celdasPorZona) {
    for (const c of lista) {
      if (faltan <= 0) break
      if (!celdas.includes(c)) {
        celdas.push(c)
        faltan -= 1
      }
    }
  }
  const modulos = celdas.length
  if (modulos < deseados) {
    advertencias.push(`En esta sala entran ${modulos} de los ${deseados} módulos que pide la cantidad de visitantes.`)
  }
  const panelesSonido = Math.min(regla.panelesSonido, modulos)

  // 3. Piezas
  const piezas: PiezaCantidad[] = (piezasJson as PiezaBase[]).map((p) => {
    const factor = p.id === 'paneles' && alto < ALTURA_BAJA ? p.cantidad.factor - 1 : p.cantidad.factor
    const base =
      p.cantidad.por === 'modulos'
        ? modulos * factor
        : p.cantidad.por === 'sonido'
          ? panelesSonido * factor
          : p.cantidad.por === 'm2'
            ? Math.max(1, Math.ceil(sala.m2 * factor))
            : factor
    const dominante = tipo.dominantes.includes(p.id)
    return {
      id: p.id,
      nombre: p.nombre,
      funcion: p.funcion,
      cantidad: Math.ceil(dominante ? base * FACTOR_DOMINANTE : base),
      dominante,
    }
  })
  const cantidadDe = (id: string) => piezas.find((p) => p.id === id)?.cantidad ?? 0

  // Layout
  const items: ItemLayout[] = []
  const agregar = (pieza: string, x: number, z: number, rotacion: number, zona: string) =>
    items.push({ id: `${pieza}-${items.length + 1}`, pieza, x: redondear(x), z: redondear(z), rotacion, zona })

  celdas.forEach((c) => {
    agregar('base', c.x, c.z, 0, c.zona)
    agregar('luz', c.x, c.z, 0, c.zona)
  })
  // Nexos en torno a la base de cada módulo.
  const totalNexos = cantidadDe('nexos')
  const nexosPorModulo = modulos ? Math.ceil(totalNexos / modulos) : 0
  for (let j = 0; j < totalNexos && modulos; j++) {
    const c = celdas[j % modulos]
    const angulo = (Math.floor(j / modulos) * 360) / nexosPorModulo + 30
    const rad = (angulo * Math.PI) / 180
    agregar('nexos', c.x + Math.cos(rad) * 0.5, c.z + Math.sin(rad) * 0.5, 0, c.zona)
  }
  // Paneles alrededor de cada módulo.
  const totalPaneles = cantidadDe('paneles')
  const porModulo = modulos ? Math.ceil(totalPaneles / modulos) : 0
  for (let j = 0; j < totalPaneles && modulos; j++) {
    const c = celdas[j % modulos]
    const angulo = (Math.floor(j / modulos) * 360) / porModulo
    const rad = (angulo * Math.PI) / 180
    agregar('paneles', c.x + Math.cos(rad) * 0.9, c.z + Math.sin(rad) * 0.9, redondear(angulo + 90, 0), c.zona)
  }
  // Paneles de sonido sobre los primeros módulos.
  for (let j = 0; j < cantidadDe('panel-sonido') && modulos; j++) {
    const c = celdas[j % modulos]
    agregar('panel-sonido', c.x, c.z - 0.5, 0, c.zona)
  }
  // Zona de recibir: proyección, muro de radios y telas.
  const zr = zonas[0]
  const repartir = (n: number, desde: number, hasta: number) =>
    Array.from({ length: n }, (_, i) => desde + ((hasta - desde) * (i + 0.5)) / n)
  repartir(cantidadDe('proyeccion'), zr.x - zr.ancho / 4, zr.x + zr.ancho / 4).forEach((x) =>
    agregar('proyeccion', x, fondo / 2 - 0.2, 180, zr.id),
  )
  repartir(cantidadDe('muro-radios'), -fondo / 4, fondo / 4).forEach((z) =>
    agregar('muro-radios', -ancho / 2 + 0.2, z, 90, zr.id),
  )
  repartir(Math.min(cantidadDe('telas'), 12), -fondo / 2 + 1, fondo / 2 - 1).forEach((z) =>
    agregar('telas', zr.x + zr.ancho / 2, z, 90, zr.id),
  )

  return {
    zonas,
    piezas,
    layout: {
      ancho,
      fondo,
      alto,
      alturaPaneles: redondear(Math.min(3, alto - 0.3), 1),
      color: colorExperiencia,
      zonas,
      items,
    },
    color: colorExperiencia,
    dominantes: tipo.dominantes,
    modulos,
    panelesSonido,
    textoSala: respuestas.transmitir,
    advertencias,
  }
}
