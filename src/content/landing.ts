// ─────────────────────────────────────────────────────────────
//  TEXTOS DE LA LANDING (/)
// ─────────────────────────────────────────────────────────────

// ── HERO: la frase puesta es "Recordar es construir en conjunto, pieza por pieza." ──
// Antes se probaron estas tres (por si se quiere volver a alguna):
//
//  A) Una memoria, / un espacio, / una activación.
//     Una institución nos cuenta qué quiere recordar. Colmena propone cómo
//     activarlo en un espacio cultural del catálogo.
//
//  B) Del pedido / a la sala.
//     Colmena es un sistema: toma el pedido de una institución y lo convierte
//     en una activación de memoria para un espacio cultural del catálogo.
//
//  C) Recordar / ocupa / un lugar.
//     A partir del pedido de una institución, Colmena propone una activación
//     de memoria pensada para una sala concreta del catálogo.
//
// Para cambiarla, se reemplazan "hero.titulo" (una sola frase) y
// "datos.frase" (la frase explicativa, que va junto a los dos datos).

export const landing = {
  hero: {
    /** Una sola frase: el ancho de la pantalla decide dónde corta. */
    titulo: 'Recordar es construir en conjunto, pieza por pieza.',
    texto:
      'La identidad de una comunidad no está guardada en un solo lugar: vive en lo que sus integrantes comparten, en sus historias, sus costumbres, sus lugares y sus formas de nombrarse, y se sostiene mientras alguien la cuenta. Colmena parte de esa idea. Cuando una institución nos dice qué quiere recordar, proponemos cómo armarlo en una sala, pieza por pieza, para que lo comparta quien la visite.',
    /** El rótulo, alineado a la derecha, sobre las tres franjas. */
    rotulo: 'Exposiciones',
    /** Las tres franjas, de arriba abajo. "id" es el nombre en el sistema de color. */
    categorias: [
      { id: 'civica', titulo: 'Cívico-Política' },
      { id: 'migratoria', titulo: 'Migratoria' },
      { id: 'artistica', titulo: 'Artística' },
    ],
  },

  foto: {
    titulo: 'Los recuerdos de una comunidad solo se heredan si alguien los transmite.',
    texto: 'Colmena es un sistema que convierte esos recuerdos en exposiciones.',
    descripcion: 'Dos personas bailan en la calle, rodeadas de gente.',
  },

  /** El cierre: la frase explicativa, las dos acciones y los dos datos. */
  datos: {
    titulo: 'Qué hace Colmena',
    frase:
      'Una institución nos cuenta qué quiere recordar. Colmena propone cómo activarlo en un espacio cultural del catálogo.',
    espacios: 'espacios culturales',
    salas: 'salas',
    /** El botón único del cierre (lleva a la página de espacios). */
    verEspacios: 'Ver los espacios',
  },
}
