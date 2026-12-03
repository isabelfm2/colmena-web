// ─────────────────────────────────────────────────────────────
//  CUENTAS (MOCK)
//
//  Registro, ingreso y sesión guardados en localStorage. No hay
//  servidor: la contraseña se guarda con un hash (SHA-256 con sal)
//  para no dejarla a la vista, pero ESTO NO ES SEGURIDAD REAL. Sirve
//  para armar y probar el flujo; cuando haya backend se reemplaza
//  este archivo y las páginas no cambian.
//
//  El contrato (lo que las páginas usan) es: registrar, ingresar,
//  salir, usuarioActual y suscribir.
// ─────────────────────────────────────────────────────────────

import { borrar, escribir, leer, nuevoId } from './storage'
import { adoptarProyectosDeInvitado } from './proyectos'

export interface Usuario {
  id: string
  nombre: string
  mail: string
  institucion: string
  /** Barrio o localidad de la institución (texto libre, opcional). */
  ubicacion?: string
}

interface UsuarioGuardado extends Usuario {
  sal: string
  hash: string
}

export interface DatosRegistro {
  nombre: string
  mail: string
  password: string
  institucion: string
  ubicacion?: string
}

export type Resultado =
  | { ok: true; usuario: Usuario }
  | { ok: false; error: 'mailEnUso' | 'credenciales' }

const CLAVE_USUARIOS = 'usuarios'
const CLAVE_SESION = 'sesion'
const EVENTO = 'colmena:sesion'

async function hashear(password: string, sal: string): Promise<string> {
  const texto = `${sal}:${password}`
  if (window.crypto?.subtle) {
    const bytes = new TextEncoder().encode(texto)
    const resumen = await window.crypto.subtle.digest('SHA-256', bytes)
    return Array.from(new Uint8Array(resumen))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
  }
  // Sin crypto.subtle (página sin https): queda al menos ofuscada.
  return btoa(unescape(encodeURIComponent(texto)))
}

const sinClave = ({ sal: _sal, hash: _hash, ...usuario }: UsuarioGuardado): Usuario => usuario

const normalizarMail = (mail: string) => mail.trim().toLowerCase()

export async function registrar(datos: DatosRegistro): Promise<Resultado> {
  const usuarios = leer<UsuarioGuardado[]>(CLAVE_USUARIOS, [])
  const mail = normalizarMail(datos.mail)
  if (usuarios.some((u) => u.mail === mail)) return { ok: false, error: 'mailEnUso' }

  const sal = nuevoId('sal')
  const guardado: UsuarioGuardado = {
    id: nuevoId('usr'),
    nombre: datos.nombre.trim(),
    mail,
    institucion: datos.institucion.trim(),
    ubicacion: (datos.ubicacion ?? '').trim(),
    sal,
    hash: await hashear(datos.password, sal),
  }
  escribir(CLAVE_USUARIOS, [...usuarios, guardado])
  iniciarSesion(guardado.id)
  return { ok: true, usuario: sinClave(guardado) }
}

export async function ingresar(mail: string, password: string): Promise<Resultado> {
  const usuarios = leer<UsuarioGuardado[]>(CLAVE_USUARIOS, [])
  const encontrado = usuarios.find((u) => u.mail === normalizarMail(mail))
  if (!encontrado || (await hashear(password, encontrado.sal)) !== encontrado.hash) {
    return { ok: false, error: 'credenciales' }
  }
  iniciarSesion(encontrado.id)
  return { ok: true, usuario: sinClave(encontrado) }
}

export function salir(): void {
  borrar(CLAVE_SESION)
  avisar()
}

function iniciarSesion(id: string) {
  escribir(CLAVE_SESION, id)
  // Lo que se armó sin cuenta pasa a ser de esta cuenta.
  adoptarProyectosDeInvitado(id)
  avisar()
}

// ── Sesión actual, con caché para que React no vea un objeto nuevo
//    en cada lectura. ──────────────────────────────────────────

let cacheId: string | null | undefined
let cacheUsuario: Usuario | null = null

export function usuarioActual(): Usuario | null {
  const id = leer<string | null>(CLAVE_SESION, null)
  if (id !== cacheId) {
    cacheId = id
    const guardado = leer<UsuarioGuardado[]>(CLAVE_USUARIOS, []).find((u) => u.id === id)
    cacheUsuario = guardado ? sinClave(guardado) : null
  }
  return cacheUsuario
}

function avisar() {
  window.dispatchEvent(new Event(EVENTO))
}

/** Avisa cada vez que alguien entra o sale (también desde otra pestaña). */
export function suscribir(alCambiar: () => void): () => void {
  window.addEventListener(EVENTO, alCambiar)
  window.addEventListener('storage', alCambiar)
  return () => {
    window.removeEventListener(EVENTO, alCambiar)
    window.removeEventListener('storage', alCambiar)
  }
}
