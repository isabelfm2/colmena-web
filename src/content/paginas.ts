// ─────────────────────────────────────────────────────────────
//  TEXTOS DE LAS PÁGINAS SIMPLES: Piezas y Resultado
//  Todo lo que dice "[placeholder]" es copy no definitivo.
// ─────────────────────────────────────────────────────────────

// /crear/piezas: la ruleta de configuraciones del kit.
export const piezasTextos = {
  titulo: 'Piezas expositivas',
  bajada: '[placeholder] Las configuraciones del kit y las partes con las que se arma cada una.',
  carrusel: 'Piezas expositivas',
  anterior: 'Pieza anterior',
  siguiente: 'Pieza siguiente',
  ver: (pieza: string) => `Ver ${pieza}`,
  partes: 'Partes que usa',
  cantidad: (n: number) => (n === 1 ? '1 unidad' : `${n} unidades`),
  punto: (parte: string) => `Ver datos: ${parte}`,
  codigo: 'Código',
  medida: 'Medida',
  material: 'Material',
  tipos: {
    barra: 'Barra',
    nexo: 'Nexo',
    base: 'Base',
    luz: 'Luz',
    panel: 'Panel',
    tela: 'Tela',
    mesa: 'Mesa',
  } as Record<string, string>,
}

export const resultado = {
  titulo: 'Tu experiencia',
  bajada: '[placeholder] Bajada de la pantalla de resultado.',
  tusDatos: 'Tus datos',
  vacio: 'Todavía no generaste ninguna experiencia.',
  irAlFormulario: 'Ir al formulario',
  editar: 'Editar mis respuestas',
  generadaEl: (fecha: string) => `Generada el ${fecha}`,
  datos: {
    tema: 'Tema',
    concepto: 'Concepto',
    tipoMemoria: 'Tipo de memoria',
    transmitir: 'Qué transmitir o recordar',
    duracion: 'Duración de la experiencia',
    visitantes: 'Personas por día (estimadas)',
    espacio: 'Sala',
  },

  // Los cuatro bloques de lo que devuelve el formulario.
  recorrido: {
    titulo: 'Recorrido 3D',
    vacio: '[placeholder] Acá va el recorrido 3D de tu sala',
    modeloEsperado: (archivo: string) => `Modelo esperado: ${archivo}`,
    sinModelo: '[placeholder] Esta sala todavía no tiene modelo 3D.',
    noCargo: (archivo: string) => `No se pudo cargar el modelo: ${archivo}`,
    // Controles del visor
    modoRecorrido: 'Recorrido',
    modoPlanta: 'Planta',
    pantallaCompleta: 'Pantalla completa',
    salirPantallaCompleta: 'Salir de pantalla completa',
    ayuda: 'Click para entrar · WASD para moverte · Esc para salir',
    ayudaDentro: 'WASD o flechas · Shift para correr · Esc para salir',
    ayudaPlanta: 'Arrastrá para mover · rueda para zoom',
    verDatos: 'Tus datos',
    ocultarDatos: 'Ocultar datos',
  },
  piezas: {
    titulo: 'Lista de piezas',
    columnas: { pieza: 'Pieza', cantidad: 'Cantidad', funcion: 'Función' },
    nota: '[placeholder] Cantidades provisorias.',
  },
  planta: {
    titulo: 'Distribución en planta',
    descripcion: 'Vista desde arriba de la sala, con las zonas de la experiencia.',
    escala: (m: number) => `Escala: ${m} m`,
    nota: '[placeholder] Distribución provisoria, a escala simple.',
  },
  ficha: {
    titulo: 'Ficha descargable',
    texto: '[placeholder] Una hoja A4 con tus datos, las piezas y la planta.',
    boton: 'Descargar ficha',
    // Vista imprimible
    tituloPagina: 'Ficha de la experiencia',
    imprimir: 'Imprimir o guardar como PDF',
    volver: 'Volver al resultado',
    ayuda: 'En el cuadro de impresión elegí "Guardar como PDF".',
    textoSala: 'Texto de sala',
  },
}
