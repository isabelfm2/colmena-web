// ─────────────────────────────────────────────────────────────
//  LA FICHA DE LA EXPERIENCIA
//
//  Junta las respuestas del formulario con los datos del Excel
//  (src/data/excel/, ver scripts/excel-a-json.py).
//
//  El "caso de referencia" es el caso del Excel que más se parece:
//    · tiene que ser del mismo tipo de recuerdo (obligatorio)
//    · suma 4 si dura parecido, 2 si espera una cantidad parecida de personas
//    · suma 1 si es en el mismo espacio que la exhibición
//  Si empatan, gana el que está primero en el Excel.
// ─────────────────────────────────────────────────────────────

import { POR_DEFECTO } from '../config/porDefecto'
import biblioteca from '../data/excel/biblioteca.json'
import casos from '../data/excel/casos.json'
import configuraciones from '../data/excel/configuraciones.json'
import { aprox, falta } from '../lib/dato'
import { tiposMemoria } from '../content/tiposMemoria'
import { datosDeSalas, salasDelCatalogo, salasPorIds, SUPERFICIE_PROMEDIO } from './catalogo'
import { etiquetaDeOpcion } from './formato'
import { elegirExhibicion } from './exhibicion'
import type { Respuestas } from './proyectos'

/** Opción del formulario → cómo está escrito en el Excel. */
const DURACION: Record<string, string[]> = {
  '1-dia': ['1 día'],
  'hasta-1-semana': ['1 semana'],
  'hasta-1-mes': ['Menos de 1 mes'],
  'mas-1-mes': ['1 a 3 meses', '4 a 6 meses', 'Permanente'],
}
const PERSONAS: Record<string, string[]> = {
  '1-50': ['26–50'],
  '51-200': ['51–100', '101–200'],
  '201-500': ['201–500'],
  'mas-500': ['Más de 500'],
}

const COLORES = biblioteca.colores as Record<string, string>
const MATERIALES = biblioteca.materiales as Record<string, string>
const CONFIGURACIONES = configuraciones as Record<
  string,
  { grupo: string; nombre: string; piezas: { pieza: string; cantidad: number }[] }
>

const conMayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

export function armarFicha(r: Respuestas) {
  const exhibicion = elegirExhibicion(r)
  const tipo = tiposMemoria.find((t) => t.id === r.tipoMemoria) ?? tiposMemoria.find((t) => t.familia === 'artistica')!

  const puntos = (c: (typeof casos)[number]) =>
    (DURACION[r.duracion]?.includes(c.duracion) ? 4 : 0) +
    (PERSONAS[r.visitantes]?.some((p) => c.personas.startsWith(p)) ? 2 : 0) +
    (c.espacio === exhibicion.espacio ? 1 : 0)
  const delTipo = casos.filter((c) => c.familia === tipo.familia)
  const caso = (delTipo.length ? delTipo : casos).reduce((mejor, c) => (puntos(c) > puntos(mejor) ? c : mejor))

  // Las salas que eligió la persona; si es un espacio propio, las de la exhibición.
  const elegidas = r.espacio.modo === 'catalogo' ? salasPorIds(r.espacio.salaIds) : []
  const espacio = elegidas[0]?.espacio ?? exhibicion.espacio
  const nombres = elegidas.length ? elegidas.map((x) => x.nombre) : exhibicion.salas

  return {
    titulo: conMayuscula(r.tema.trim()) || caso.tema,
    familia: tipo.familia,
    exhibicion,
    elegido: elegidas.length > 0,
    lugar: `${elegidas.length ? nombres.join(', ') : exhibicion.nombreSalas} · ${espacio}`,
    sala:
      r.espacio.modo === 'propio'
        ? {
            superficie: falta(r.espacio.propio.metros2) ? aprox(`${SUPERFICIE_PROMEDIO} m²`) : `${r.espacio.propio.metros2.trim()} m²`,
            altura: falta(r.espacio.propio.altura) ? aprox(`${POR_DEFECTO.altura} m`) : `${r.espacio.propio.altura.trim()} m`,
            capacidad: '',
            paredUtil: '',
          }
        : datosDeSalas(
            elegidas.length ? elegidas : salasDelCatalogo().filter((s) => s.espacio === espacio && nombres.includes(s.nombre)),
            r.visitantes && etiquetaDeOpcion('visitantes', r.visitantes),
          ),
    /** Lo que escribió la persona, tal cual. */
    concepto: r.concepto.trim(),
    transmitir: r.transmitir.trim(),
    caso,
    configuraciones: exhibicion.configuraciones.flatMap((codigo) =>
      CONFIGURACIONES[codigo] ? [{ codigo, ...CONFIGURACIONES[codigo] }] : [],
    ),
    materiales: caso.materiales.map((nombre) => ({ nombre, detalle: MATERIALES[nombre] ?? '' })),
    paleta: caso.paleta.map((nombre) => ({ nombre, hex: COLORES[nombre] ?? '' })),
  }
}

export type Ficha = ReturnType<typeof armarFicha>
