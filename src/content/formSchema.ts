// ─────────────────────────────────────────────────────────────
//  ESQUEMA DEL FORMULARIO
//
//  El formulario (/formulario) se arma leyendo esta lista: cada
//  elemento de PASOS es una pantalla. Para reordenar preguntas, cambiar
//  un texto o una opción, o sacar un paso, se edita acá y no hay que
//  tocar ningún componente.
//
//  TIPOS DE PASO
//    texto      → una línea de texto
//    textoLargo → varias líneas
//    hexagonos  → opciones con forma de hexágono (tipos de memoria)
//    opciones   → una opción entre varias, en botones
//    espacio    → el espacio: del catálogo o propio
//    resumen    → el repaso final; siempre va último
//
//  VALIDACIÓN
//    requerido      → no se puede avanzar con el campo vacío
//    minCaracteres  → mínimo de letras
//    mensaje        → el texto del error, si querés uno propio
// ─────────────────────────────────────────────────────────────

import { DURACIONES, PERSONAS_POR_DIA } from '../config/filtros'
import { tiposMemoria } from './tiposMemoria'

export type TipoPaso =
  | 'texto'
  | 'textoLargo'
  | 'hexagonos'
  | 'opciones'
  | 'espacio'
  | 'resumen'

export interface Validacion {
  requerido?: boolean
  minCaracteres?: number
  mensaje?: string
}

export interface Opcion {
  valor: string
  etiqueta: string
  descripcion?: string
}

export interface Paso {
  /** Clave de la respuesta dentro del borrador. */
  id: string
  tipo: TipoPaso
  /** La pregunta, tal como se muestra. */
  titulo: string
  /** Nombre corto: se usa en el resumen. */
  etiquetaCorta: string
  ayuda?: string
  placeholder?: string
  opciones?: Opcion[]
  validacion?: Validacion
}

/** Un campo de la pantalla "Espacio propio". */
export interface CampoEspacio {
  id: 'tipo' | 'metros2' | 'altura' | 'direccion'
  etiqueta: string
  tipo: 'opciones' | 'numero' | 'texto'
  placeholder?: string
  opciones?: Opcion[]
  min?: number
}

export const PASOS: Paso[] = [
  {
    id: 'tema',
    tipo: 'texto',
    etiquetaCorta: 'Tema',
    titulo: '¿Sobre qué tema es la activación?',
    ayuda: '[placeholder] Una frase corta alcanza.',
    placeholder: '[placeholder] Escribí el tema',
    validacion: { requerido: true, minCaracteres: 3 },
  },
  {
    id: 'concepto',
    tipo: 'textoLargo',
    etiquetaCorta: 'Concepto',
    titulo: '¿Qué querés activar?',
    ayuda: 'El eje general: de qué trataría la exposición.',
    placeholder: '[placeholder] Contanos de qué trataría',
    validacion: { requerido: true, minCaracteres: 10 },
  },
  {
    id: 'tipoMemoria',
    tipo: 'hexagonos',
    etiquetaCorta: 'Tipo de memoria',
    titulo: '¿Con qué tipo de memoria trabaja tu proyecto?',
    ayuda: '[placeholder] Elegí la que más se acerque.',
    opciones: tiposMemoria.map((t) => ({
      valor: t.id,
      etiqueta: t.nombre,
      descripcion: t.descripcion,
    })),
    validacion: { requerido: true, mensaje: 'Elegí un tipo de memoria para seguir.' },
  },
  {
    id: 'transmitir',
    tipo: 'textoLargo',
    etiquetaCorta: 'Qué transmitir o recordar',
    titulo: '¿Qué querés transmitir o recordar?',
    ayuda: '[placeholder] Tomate el tiempo que necesites.',
    placeholder: '[placeholder] Escribí lo que querés que las personas se lleven',
    validacion: { requerido: true, minCaracteres: 10 },
  },
  {
    id: 'duracion',
    tipo: 'opciones',
    etiquetaCorta: 'Duración de la experiencia',
    titulo: '¿Cuánto dura la experiencia?',
    ayuda: 'El tiempo que va a estar montada en la sala.',
    opciones: DURACIONES,
    validacion: { requerido: true, mensaje: 'Elegí una duración para seguir.' },
  },
  {
    id: 'visitantes',
    tipo: 'opciones',
    etiquetaCorta: 'Personas por día (estimadas)',
    titulo: '¿Cuántas personas esperás por día?',
    ayuda: 'Una estimación alcanza. Con esto te mostramos las salas que pueden recibirlas.',
    opciones: PERSONAS_POR_DIA,
    validacion: { requerido: true, mensaje: 'Elegí un rango para seguir.' },
  },
  {
    id: 'espacio',
    tipo: 'espacio',
    etiquetaCorta: 'Espacio',
    titulo: '¿En qué espacio sería?',
    ayuda: 'Elegí una sala del catálogo o contanos cómo es tu espacio.',
  },
  {
    id: 'resumen',
    tipo: 'resumen',
    etiquetaCorta: 'Resumen',
    titulo: 'Revisá tu proyecto',
    ayuda: '[placeholder] Podés editar cualquier respuesta antes de generar.',
  },
]

// ── Paso "Espacio" ──────────────────────────────────────────
// [campos tentativos] Se pueden sacar, sumar o cambiar de lugar.

export const ESPACIO = {
  modos: [
    { valor: 'catalogo', etiqueta: 'Del catálogo' },
    { valor: 'propio', etiqueta: 'Un espacio propio' },
  ],
  /** Textos del selector del catálogo. */
  espacioEtiqueta: 'Espacio',
  salaEtiqueta: 'Sala',
  elegir: 'Elegir',
  capacidad: 'Capacidad',
  superficie: 'Superficie',
  personas: (n: number) => `${n.toLocaleString('es-AR')} personas`,
  ocultas: (n: number, minimo: number) =>
    `${n === 1 ? 'No se muestra 1 sala' : `No se muestran ${n} salas`} con capacidad menor a ${minimo} personas.`,
  quedaChica: (minimo: number) => `Para esa cantidad de personas por día conviene una sala de ${minimo} personas o más.`,
  catalogoVacio: 'Elegí un espacio y una sala para seguir.',
  modoVacio: 'Elegí si es del catálogo o un espacio propio.',
  camposPropios: [
    {
      id: 'tipo',
      etiqueta: 'Tipo de espacio',
      tipo: 'opciones',
      opciones: [
        { valor: 'interior', etiqueta: 'Interior' },
        { valor: 'exterior', etiqueta: 'Exterior' },
        { valor: 'mixto', etiqueta: 'Mixto' },
      ],
    },
    { id: 'metros2', etiqueta: 'Superficie (m²)', tipo: 'numero', min: 1, placeholder: '[placeholder] 120' },
    { id: 'altura', etiqueta: 'Altura (m)', tipo: 'numero', min: 0.5, placeholder: '[placeholder] 3,5' },
    {
      id: 'direccion',
      etiqueta: 'Dirección o barrio',
      tipo: 'texto',
      placeholder: '[placeholder] Dirección o barrio de CABA',
    },
  ] as CampoEspacio[],
  /** Cómo se llama el espacio propio en el resumen y en /resultado. */
  nombrePropio: 'Espacio propio',
}

// ── Textos de la interfaz del formulario ────────────────────

export const TEXTOS_FORMULARIO = {
  tituloPagina: 'Generar una activación',
  guardarProyecto: 'Guardar proyecto',
  proyectoGuardado: 'Proyecto guardado',
  volver: 'Volver al paso anterior',
  siguiente: 'Siguiente',
  generar: 'Generar mi experiencia',
  editar: 'Editar',
  sinRespuesta: 'Sin completar',
  borradorRecuperado: 'Recuperamos tu borrador.',
  empezarDeNuevo: 'Empezar de nuevo',
  progreso: (actual: number, total: number) => `Paso ${actual} de ${total}`,
  errores: {
    requerido: 'Este campo es obligatorio.',
    minCaracteres: (n: number) => `Escribí al menos ${n} caracteres.`,
    numero: 'Ingresá un número mayor a cero.',
    pasosIncompletos: 'Todavía hay respuestas sin completar. Revisalas antes de generar.',
  },
}
