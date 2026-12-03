// ─────────────────────────────────────────────────────────────
//  CONTACTO — a dónde lleva el botón "Quiero colaborar con ustedes"
//  (la pantalla final de Nosotras).
// ─────────────────────────────────────────────────────────────

export const CONTACTO = {
  /** [placeholder] Reemplazar por el mail real. */
  email: 'hola@colmena.example',
  /** El asunto con el que se abre el mail. */
  asunto: 'Quiero colaborar con Colmena',
  /**
   * Si se completa con una dirección (un formulario, Instagram…), el botón va
   * ahí en lugar de abrir el mail. Ejemplo: 'https://forms.gle/…'
   */
  link: '',
}

export const enlaceContacto = () =>
  CONTACTO.link || `mailto:${CONTACTO.email}?subject=${encodeURIComponent(CONTACTO.asunto)}`
