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
    tipoMemoria: 'Tipo de recuerdo',
    transmitir: 'Qué transmitir o recordar',
    duracion: 'Duración de la experiencia',
    visitantes: 'Personas por día (estimadas)',
    espacio: 'Sala',
  },

  // Los cuatro bloques de lo que devuelve el formulario.
  recorrido: {
    titulo: 'Recorrido 3D',
    vacio: 'El recorrido 3D de esta sala está en preparación.',
    modeloEsperado: (archivo: string) => `Modelo esperado: ${archivo}`,
    sinModelo: '[placeholder] Esta sala todavía no tiene modelo 3D.',
    noCargo: (archivo: string) => `No se pudo cargar el modelo: ${archivo}`,
    soloSala: 'Por ahora se ve la sala vacía: la exhibición está en preparación.',
    // Controles del visor
    modoAerea: 'Vista aérea',
    modoRecorrido: 'Recorrido',
    salir: 'Salir',
    minimapa: 'Planta de la sala con tu posición',
    modoPlanta: 'Planta',
    pantallaCompleta: 'Pantalla completa',
    salirPantallaCompleta: 'Salir de pantalla completa',
    ayudaAerea: 'Arrastrá para girar · rueda para zoom · botón derecho para desplazar',
    ayuda: 'Arrastrá o hacé click para mirar · WASD para moverte · Esc para salir',
    ayudaDentro: 'WASD o flechas · Shift para correr · Esc para salir',
    ayudaPlanta: 'Arrastrá para mover · rueda para zoom',
    norte: 'Norte',
    ilustrativo:
      'Este modelo es ilustrativo: no representa el espacio real elegido, sino una de las exhibiciones diseñadas por Colmena a modo de ejemplo.',
    verDatos: 'Tus datos',
    ocultarDatos: 'Ocultar datos',
  },
  /** El rótulo de la planta: el modelo es un ejemplo, no el espacio elegido. */
  salaDeEjemplo: (nombre: string) => `Sala de ejemplo: ${nombre}`,
  /** La hoja A4 descargable. */
  hoja: {
    cabecera: 'FICHA DE LA EXPERIENCIA',
    planta: 'PLANTA DE LA SALA',
    cargandoPlanta: 'Dibujando la planta…',
    numeros: 'EN NÚMEROS',
    superficie: 'SUPERFICIE',
    altura: 'ALTURA',
    personas: 'PERSONAS',
    duracion: 'DURACIÓN',
    espacio: 'ESPACIO',
    transmitir: 'QUÉ TRANSMITIR',
    configuraciones: 'CONFIGURACIONES',
    materiales: 'MATERIALES',
    paleta: 'PALETA',
    referencia: 'REFERENCIA',
    lema: 'Recordar es construir en conjunto',
  },
  datosFicha: {
    brief: 'Brief',
    transmitir: 'Lo que querés transmitir:',
    referencia: (tema: string) => `Una referencia, «${tema}»:`,
    espacio: 'Espacio sugerido',
    espacioElegido: 'Espacio elegido',
    superficie: 'Superficie',
    altura: 'Altura',
    capacidad: 'Capacidad',
    personas: (n: string) => `${n} personas`,
    pared: 'Pared útil',
    configuraciones: 'Configuraciones',
    materiales: 'Materiales',
    paleta: 'Paleta',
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
    texto: 'La experiencia en una hoja A4, para imprimir o guardar como PDF.',
    boton: 'Descargar ficha',
    // Vista imprimible
    tituloPagina: 'Ficha de la experiencia',
    imprimir: 'Imprimir o guardar como PDF',
    volver: 'Volver al resultado',
    ayuda: 'En el cuadro de impresión elegí "Guardar como PDF".',
    textoSala: 'Texto de sala',
  },
}
