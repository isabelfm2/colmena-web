// ─────────────────────────────────────────────────────────────
//  TEXTOS GENERALES: marca, navegación y footer
//
//  Todo el copy de la web vive en src/content/. Para cambiar un texto
//  se toca acá y no en los componentes.
//  Lo que dice "[placeholder]" es copy no definitivo.
// ─────────────────────────────────────────────────────────────

import { RUTAS } from '../config/rutas'

export const marca = {
  nombre: 'Colmena',
  nombreCompleto: 'Mente Colmena',
  bajada: '[placeholder] Una frase corta que explique qué es Colmena.',
}

export interface LinkNav {
  etiqueta: string
  ruta: string
}

/** El selector de lado del nav: Explorar | Crear. Cada uno lleva a la home de su lado. */
export const lados: { id: 'explorar' | 'crear'; etiqueta: string; ruta: string }[] = [
  { id: 'explorar', etiqueta: 'Explorar', ruta: RUTAS.explorar },
  { id: 'crear', etiqueta: 'Crear', ruta: RUTAS.crear },
]

/** Los links del nav de cada lado, en el orden en que aparecen. */
export const navExplorar: LinkNav[] = [
  { etiqueta: 'Espacios', ruta: RUTAS.espacios },
]
export const navCrear: LinkNav[] = [
  { etiqueta: 'Cómo trabajamos', ruta: RUTAS.crear },
  { etiqueta: 'Generar una activación', ruta: RUTAS.generar },
  // TODO: acá va "Piezas expositivas" (RUTAS.piezas) cuando se rehaga esa página.
]

/** Los textos fijos del nav. "Ingresar" pasa a "Mi cuenta" cuando hay sesión. */
export const navTextos = {
  inicio: 'Inicio',
  ingresar: 'Ingresar',
  miCuenta: 'Mi cuenta',
  lados: 'Explorar o crear',
}

/** El botón que abre el nav en el celular. */
export const menu = { abrir: 'Menú', cerrar: 'Cerrar' }

/** El footer: columnas de links (cada lado y la cuenta) y el ©. */
export const footer = {
  columnas: [
    { titulo: 'Explorar', links: navExplorar },
    { titulo: 'Crear', links: navCrear },
    {
      titulo: 'Cuenta',
      links: [
        { etiqueta: 'Crear una cuenta', ruta: RUTAS.registro },
        { etiqueta: 'Ingresar', ruta: RUTAS.ingresar },
        { etiqueta: 'Mi cuenta', ruta: RUTAS.cuenta },
      ],
    },
  ],
  derechos: '© Colmena. Proyecto de tesis, UTDT.',
}

/** Las páginas cuya última sección es negra: ahí el footer va en blanco. */
export const PAGINAS_QUE_TERMINAN_OSCURAS = []

export const paginaNoEncontrada = {
  titulo: 'No encontramos esta página',
  texto: '[placeholder] Puede que el link esté mal o que la página se haya movido.',
  volver: 'Volver al inicio',
}
