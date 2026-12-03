// ─────────────────────────────────────────────────────────────
//  REGISTRO, LOGIN Y CUENTA
//
//  El pedido original quedó cortado en el punto 7, después de "nombre
//  de la institución". Por eso el registro tiene solo estos cuatro
//  campos. Para sumar otros se agrega un elemento a CAMPOS_REGISTRO y
//  el formulario y la cuenta lo muestran solos.
// ─────────────────────────────────────────────────────────────

export interface CampoCuenta {
  id: 'nombre' | 'mail' | 'password' | 'institucion' | 'ubicacion'
  etiqueta: string
  tipo: 'text' | 'email' | 'password'
  autoComplete: string
  placeholder?: string
  requerido: boolean
  /** Si es false, el campo no se muestra en "Tu cuenta". */
  visibleEnCuenta: boolean
}

export const CAMPOS_REGISTRO: CampoCuenta[] = [
  { id: 'nombre', etiqueta: 'Nombre', tipo: 'text', autoComplete: 'name', requerido: true, visibleEnCuenta: true },
  { id: 'mail', etiqueta: 'Mail', tipo: 'email', autoComplete: 'email', requerido: true, visibleEnCuenta: true },
  {
    id: 'password',
    etiqueta: 'Contraseña',
    tipo: 'password',
    autoComplete: 'new-password',
    requerido: true,
    visibleEnCuenta: false,
  },
  {
    id: 'institucion',
    etiqueta: 'Nombre de la institución',
    tipo: 'text',
    autoComplete: 'organization',
    requerido: true,
    visibleEnCuenta: true,
  },
  // Ubicación de la institución: un campo simple de texto, sin selector de provincias.
  {
    id: 'ubicacion',
    etiqueta: 'Ubicación de la institución',
    tipo: 'text',
    autoComplete: 'off',
    placeholder: 'Barrio o localidad',
    requerido: false,
    visibleEnCuenta: true,
  },
]

export const registro = {
  titulo: 'Crear una cuenta',
  bajada: '[placeholder] Con tu cuenta guardás proyectos y activás tu exposición.',
  boton: 'Crear cuenta',
  yaTenesCuenta: '¿Ya tenés cuenta?',
  irALogin: 'Ingresá',
}

export const login = {
  titulo: 'Ingresar',
  bajada: '[placeholder] Entrá con tu mail y tu contraseña.',
  boton: 'Iniciar sesión',
  noTenesCuenta: '¿No tenés cuenta?',
  irARegistro: 'Registrate',
  olvidaste: '¿Olvidaste tu contraseña?',
  olvidasteAviso: '[placeholder] Todavía no se puede recuperar la contraseña.',
}

export const cuenta = {
  titulo: 'Tu cuenta',
  proyectosTitulo: 'Tus proyectos',
  proyectosVacio: 'Todavía no guardaste ningún proyecto.',
  proyectoSinTitulo: 'Proyecto sin título',
  guardadoEl: (fecha: string) => `Guardado el ${fecha}`,
  continuar: 'Continuar este proyecto',
  eliminar: 'Eliminar',
  nuevo: 'Empezar un proyecto nuevo',
  salir: 'Cerrar sesión',
  // Página "Tu cuenta" rediseñada
  datos: { nombre: 'Nombre', mail: 'Mail', institucion: 'Institución', ubicacion: 'Ubicación' },
  continuarCorto: 'Continuar proyecto',
  temas: { civica: 'Cívico-política', migratoria: 'Migratoria', artistica: 'Artística', ninguno: 'Sin tema todavía' },
  confirmarEliminar: {
    pregunta: '¿Eliminar este proyecto?',
    si: 'Sí, eliminar',
    no: 'Cancelar',
    avisoEliminado: 'Proyecto eliminado',
  },
  vacio: 'Todavía no guardaste ningún proyecto.',
  avisoMock:
    'Por ahora tu cuenta y tus proyectos se guardan solo en este navegador.',
}

export const erroresCuenta = {
  requerido: 'Completá este campo.',
  mail: 'Ingresá un mail válido.',
  passwordCorta: 'La contraseña debe tener al menos 8 caracteres.',
  mailEnUso: 'Ya hay una cuenta con ese mail.',
  credenciales: 'El mail o la contraseña no coinciden.',
}

/** El panel de acceso que se abre encima del formulario de "Generar una activación". */
export const panelAcceso = {
  tituloGenerar: 'Entrá para generar tu activación',
  tituloGuardar: 'Entrá para guardar tu proyecto',
  bajada: 'Usamos los datos de tu cuenta para armar la propuesta. Tus respuestas no se pierden.',
  pestanas: { ingresar: 'Ingresar', registro: 'Crear cuenta' },
  cerrar: 'Cerrar',
}
