// ─────────────────────────────────────────────────────────────
//  ENCUADRES DE CÁMARA
//
//  La trama es UN SOLO dibujo (el "Group 838" de Figma) y la cámara
//  es una ventana que se mueve y hace zoom sobre él. Los encuadres
//  salen de dónde está parado ese grupo en cada frame, así que son
//  exactos: no hay nada aproximado.
//
//  Un encuadre es la ventana que se ve del dibujo:
//    x, y   → esquina superior izquierda
//    ancho  → qué tan ancha es la ventana (más chica = más zoom)
//    alto   → qué tan alta
//
//  PARA AJUSTAR UN ENCUADRE a ojo, abrí la web con ?encuadres al
//  final de la dirección: arrastrás, acercás, y te da los números.
// ─────────────────────────────────────────────────────────────

// Tamaño del lienzo completo (lo genera scripts/armar-trama.mjs).
export const TRAMA = { ancho: 1440, alto: 2566 }

// La vista de lejos: la trama entera. La usan los frames 1, 2, 3,
// 7 y 8.
const DE_LEJOS = { x: 0, y: 0, ancho: 1440, alto: 1024 }

// Los primeros planos de los frames 4, 5 y 6: 3,79 aumentos.
const ANCHO_CERCA = 380.4
const ALTO_CERCA = 270.5

export const ENCUADRES = [
  { id: 'landing-1', nombre: 'El trazo inicial', ...DE_LEJOS },
  { id: 'landing-2', nombre: 'Se arma el logo', ...DE_LEJOS },
  { id: 'landing-3', nombre: 'Se dibuja la trama', ...DE_LEJOS },
  {
    id: 'landing-4',
    nombre: 'Zoom al hexágono',
    x: 309.7,
    y: 95.1,
    ancho: ANCHO_CERCA,
    alto: ALTO_CERCA,
  },
  {
    id: 'landing-5',
    nombre: 'La cámara recorre',
    x: 583.2,
    y: 390.1,
    ancho: ANCHO_CERCA,
    alto: ALTO_CERCA,
  },
  {
    id: 'landing-6',
    nombre: 'La cámara sigue',
    x: -28.7,
    y: 516.7,
    ancho: ANCHO_CERCA,
    alto: ALTO_CERCA,
  },
  { id: 'landing-7', nombre: 'Se aleja', ...DE_LEJOS },
  { id: 'landing-8', nombre: 'Trama completa', ...DE_LEJOS },
]

// ─── Duración de cada transición ─────────────────────────────
// Una unidad = una pantalla de scroll. Subí el número para que esa
// transición se sienta más larga y lenta.
export const TRANSICIONES = [
  { de: 1, a: 2, duracion: 1 }, // se arma el logo
  { de: 2, a: 3, duracion: 1 }, // se dibuja más la trama
  { de: 3, a: 4, duracion: 1.4 }, // zoom al hexágono
  { de: 4, a: 5, duracion: 1 }, // recorre
  { de: 5, a: 6, duracion: 1 }, // recorre
  { de: 6, a: 7, duracion: 1.4 }, // se aleja
  { de: 7, a: 8, duracion: 1 }, // se termina de dibujar (falta LANDING 8)
]

// ─── Pausa al llegar a cada encuadre ─────────────────────────
// Cuando la cámara llega a un encuadre se queda quieta un rato,
// aunque sigas scrolleando, para que dé tiempo a leer el texto.
// El número son pantallas de scroll: 0.7 es como un segundo
// scrolleando normal. Poné 0 para que no frene en ese encuadre.
export const PAUSAS = {
  porDefecto: 0.7,
  1: 0, // el primero no necesita: todavía no pasó nada
  7: 0.3, // el 7 no tiene texto, con una pausa corta alcanza
}

// ─── Ajustes generales ───────────────────────────────────────
export const CAMARA = {
  // Qué hacer cuando la pantalla tiene otra proporción que Figma
  // (Figma es 1440 × 1024, o sea 1,41 de ancho por 1 de alto):
  //
  //   'llenar' → el encuadre ocupa toda la pantalla. Se ve grande,
  //              igual que en Figma, pero si tu pantalla es más
  //              ancha se recorta un poco arriba y abajo.
  //   'entero' → se ve el encuadre completo, sin recortar nada,
  //              pero queda aire de más a los costados.
  ajuste: 'entero',

  // Cómo encadena la cámara un encuadre con el siguiente:
  //   'suave'  → pasa por cada encuadre sin frenar, de largo. Es lo
  //              que hace que el recorrido se sienta continuo.
  //   'parada' → frena en cada encuadre y arranca de nuevo. Más
  //              marcado, pero se siente a tirones.
  curva: 'suave',

  // Solo se usa con curva 'parada': cómo arranca y frena cada tramo.
  // "none" (mecánico), "power1.inOut", "power2.inOut", "power3.inOut".
  suavizado: 'power2.inOut',

  // Cuánto tarda la cámara en alcanzar al scroll, en segundos. Es
  // lo que amortigua los saltos de la rueda del mouse. Más alto =
  // más suave y más "pesado". 0 = pegada al scroll.
  inercia: 0.9,

  // Mostrar el cartelito con el número de encuadre (para revisar).
  mostrarIndicador: true,
}
