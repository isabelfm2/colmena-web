// ─────────────────────────────────────────────────────────────
//  NOSOTRAS: "¿Cómo trabajamos?" y sus cuatro pasos
//
//  Cada paso ocupa más o menos una pantalla; a su lado, el gráfico de
//  hexágonos se va armando (componentes/nosotras/GraficoConstruccion.jsx,
//  perillas en src/config/nosotras.ts).
// ─────────────────────────────────────────────────────────────

export interface PasoNosotras {
  numero: string
  titulo: string
  subtitulo: string
  texto: string
}

export const nosotrasIntro = {
  /** Nombre de la pestaña del navegador. */
  pestana: 'Cómo trabajamos',
  titulo: '¿Cómo trabajamos?',
}

export const pasos: PasoNosotras[] = [
  {
    numero: '01',
    titulo: 'Punto de partida',
    subtitulo: 'La idea',
    texto:
      'Todo comienza con una necesidad, un espacio y una memoria que se quiere activar. El usuario define el contexto inicial: qué quiere contar, para quién y con qué intención.',
  },
  {
    numero: '02',
    titulo: 'Conceptualización',
    subtitulo: 'La propuesta',
    texto:
      'A partir del sistema metodológico, traducimos esa información en un concepto de experiencia: definimos el relato, el recorrido, las acciones del visitante y los recursos que mejor responden al proyecto.',
  },
  {
    numero: '03',
    titulo: 'Desarrollo',
    subtitulo: 'El proyecto toma forma',
    texto:
      'El concepto se lleva a una escala concreta. Se desarrollan espacialidad, módulos, piezas, contenidos, materiales, iluminación, sonido e interacción, adaptándolos a las condiciones reales del lugar.',
  },
  {
    numero: '04',
    titulo: 'Materialización',
    subtitulo: 'La experiencia',
    texto:
      'La propuesta se convierte en un proyecto ejecutable: renders finales, planos, especificaciones y piezas listas para producir, montar y activar en el espacio.',
  },
]

export const nosotrasTextos = {
  graficoDescripcion:
    'Una grilla de hexágonos que se va construyendo: primero unas aristas sueltas, después hexágonos que se cierran y toman color, y al final un panal abierto e irregular.',
  /** El botón de la pantalla final. A dónde lleva: src/config/contacto.js. */
  colaborar: 'Quiero colaborar con ustedes',
}

/** La pausa antes de Configuraciones (componentes/nosotras/IntroPiezas.jsx). */
export const introPiezas = {
  etiqueta: 'Las piezas',
  titulo: 'Pocas piezas, muchas exhibiciones',
  texto:
    'Colmena trabaja con un sistema de piezas modulares (barras, bases, nexos, paneles y telas) que se combinan de distintas maneras. Con las mismas piezas se arman recorridos, laberintos, túneles y salas distintas, adaptadas a cada comunidad y a cada espacio.',
}
