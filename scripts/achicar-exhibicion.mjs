/**
 * Achica los .glb de las exhibiciones que salen de Rhino (cientos de MB) para la web.
 *
 *   node scripts/achicar-exhibicion.mjs
 *
 * Lee public/models/<sala>-exhibicion.glb y escribe public/models/exhibicion-<sala>.glb:
 *   · junta las miles de mallas en una por material
 *   · suelda vértices y simplifica (perillas: TRIANGULOS y ERROR_M)
 *   · centra la sala en (0, 0) con el piso en y = 0
 *   · calcula normales con aristas vivas y nombra cada material con su capa de Rhino
 *   · comprime con Meshopt
 * Al final imprime las medidas: van en src/config/viewer.ts (MODELOS).
 * Los originales no se tocan y no se suben al repo (.gitignore).
 */
import fs from 'node:fs'
import { createRequire } from 'node:module'
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'

const SALAS = ['proa', 'cronopios']
const TRIANGULOS = 350000 // presupuesto aproximado por sala
const ERROR_M = 0.01 // cuánto puede moverse una superficie al simplificar (metros)

const draco = await createRequire(import.meta.url)('draco3d').createDecoderModule()
await MeshoptEncoder.ready
await MeshoptSimplifier.ready

function leerGlb(ruta) {
  const b = fs.readFileSync(ruta)
  const largoJson = b.readUInt32LE(12)
  return { json: JSON.parse(b.subarray(20, 20 + largoJson)), bin: b.subarray(28 + largoJson) }
}

const multiplicar = (a, b) => {
  const r = new Array(16).fill(0)
  for (let c = 0; c < 4; c++) for (let f = 0; f < 4; f++) for (let k = 0; k < 4; k++) r[c * 4 + f] += a[k * 4 + f] * b[c * 4 + k]
  return r
}
const local = (n) => {
  if (n.matrix) return n.matrix
  const [x, y, z, w] = n.rotation ?? [0, 0, 0, 1]
  const s = n.scale ?? [1, 1, 1]
  const t = n.translation ?? [0, 0, 0]
  return [
    (1 - 2 * (y * y + z * z)) * s[0], 2 * (x * y + w * z) * s[0], 2 * (x * z - w * y) * s[0], 0,
    2 * (x * y - w * z) * s[1], (1 - 2 * (x * x + z * z)) * s[1], 2 * (y * z + w * x) * s[1], 0,
    2 * (x * z + w * y) * s[2], 2 * (y * z - w * x) * s[2], (1 - 2 * (x * x + y * y)) * s[2], 0,
    t[0], t[1], t[2], 1,
  ]
}

/** Posiciones e índices de una primitiva de triángulos (Draco o sin comprimir). */
function geometria(json, bin, p) {
  const ext = p.extensions?.KHR_draco_mesh_compression
  if (ext) {
    const vista = json.bufferViews[ext.bufferView]
    const inicio = vista.byteOffset ?? 0
    const datos = new Int8Array(bin.buffer, bin.byteOffset + inicio, vista.byteLength)
    const dec = new draco.Decoder()
    const malla = new draco.Mesh()
    const estado = dec.DecodeArrayToMesh(datos, datos.length, malla)
    if (!estado.ok()) throw new Error(estado.error_msg())
    const nv = malla.num_points()
    const ni = malla.num_faces() * 3
    const atributo = dec.GetAttributeByUniqueId(malla, ext.attributes.POSITION)
    const pp = draco._malloc(nv * 12)
    dec.GetAttributeDataArrayForAllPoints(malla, atributo, draco.DT_FLOAT32, nv * 12, pp)
    const posiciones = new Float32Array(draco.HEAPF32.buffer, pp, nv * 3).slice()
    const pi = draco._malloc(ni * 4)
    dec.GetTrianglesUInt32Array(malla, ni * 4, pi)
    const indices = new Uint32Array(draco.HEAPU32.buffer, pi, ni).slice()
    draco._free(pp)
    draco._free(pi)
    draco.destroy(malla)
    draco.destroy(dec)
    return { posiciones, indices }
  }
  const leer = (i) => {
    const a = json.accessors[i]
    const v = json.bufferViews[a.bufferView]
    const Tipo = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[a.componentType]
    const n = a.count * (a.type === 'VEC3' ? 3 : 1)
    const desde = bin.byteOffset + (v.byteOffset ?? 0) + (a.byteOffset ?? 0)
    return new Tipo(bin.buffer.slice(desde, desde + n * Tipo.BYTES_PER_ELEMENT))
  }
  const posiciones = leer(p.attributes.POSITION)
  const indices = p.indices == null ? Uint32Array.from({ length: posiciones.length / 3 }, (_, i) => i) : Uint32Array.from(leer(p.indices))
  return { posiciones, indices }
}

/** Todo el modelo en coordenadas del mundo, agrupado por material. */
function juntar({ json, bin }) {
  const grupos = new Map()
  const recorrer = (i, padre) => {
    const nodo = json.nodes[i]
    const m = multiplicar(padre, local(nodo))
    if (nodo.mesh != null) {
      for (const p of json.meshes[nodo.mesh].primitives) {
        if ((p.mode ?? 4) !== 4) continue // líneas y puntos no se llevan
        const { posiciones, indices } = geometria(json, bin, p)
        const g = grupos.get(p.material) ?? { pos: [], ind: [], capas: {} }
        grupos.set(p.material, g)
        // La capa de Rhino viaja en el nombre del nodo o de la malla: con eso el visor elige el material.
        const capa = (json.meshes[nodo.mesh].name || nodo.name || '').replace(/[\s\d_.]+$/, '')
        g.capas[capa] = (g.capas[capa] ?? 0) + indices.length
        const base = g.pos.length / 3
        for (let k = 0; k < posiciones.length; k += 3) {
          const [x, y, z] = [posiciones[k], posiciones[k + 1], posiciones[k + 2]]
          g.pos.push(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14])
        }
        for (let k = 0; k < indices.length; k++) g.ind.push(base + indices[k])
      }
    }
    for (const h of nodo.children ?? []) recorrer(h, m)
  }
  for (const i of json.scenes[json.scene ?? 0].nodes) recorrer(i, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])
  return grupos
}

/** Une los vértices que están a menos de medio milímetro. */
function soldar({ pos, ind }) {
  const vistos = new Map()
  const unicos = []
  const nuevo = new Uint32Array(pos.length / 3)
  for (let i = 0; i < nuevo.length; i++) {
    const clave = `${Math.round(pos[i * 3] * 2000)},${Math.round(pos[i * 3 + 1] * 2000)},${Math.round(pos[i * 3 + 2] * 2000)}`
    let j = vistos.get(clave)
    if (j === undefined) {
      j = unicos.length / 3
      vistos.set(clave, j)
      unicos.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2])
    }
    nuevo[i] = j
  }
  return { pos: Float32Array.from(unicos), ind: Uint32Array.from(ind, (i) => nuevo[i]) }
}

/** El piso: la altura con más superficie horizontal en el metro y medio de abajo. */
function alturaDelPiso(grupos) {
  const area = new Map()
  let minimo = Infinity
  for (const { pos } of grupos) for (let i = 1; i < pos.length; i += 3) minimo = Math.min(minimo, pos[i])
  for (const { pos, ind } of grupos) {
    for (let t = 0; t < ind.length; t += 3) {
      const [a, b, c] = [ind[t] * 3, ind[t + 1] * 3, ind[t + 2] * 3]
      const y = pos[a + 1]
      if (y > minimo + 2.5 || Math.abs(pos[b + 1] - y) > 0.005 || Math.abs(pos[c + 1] - y) > 0.005) continue
      const s = Math.abs((pos[b] - pos[a]) * (pos[c + 2] - pos[a + 2]) - (pos[c] - pos[a]) * (pos[b + 2] - pos[a + 2])) / 2
      const k = Math.round(y * 100) / 100
      area.set(k, (area.get(k) ?? 0) + s)
    }
  }
  return [...area].sort((a, b) => b[1] - a[1])[0]?.[0] ?? minimo
}

/**
 * La arquitectura sale de Rhino en negro puro (y así no se ve nada). Se reconoce por
 * eso y por tener paños enormes; se separa en piso, muros y techo con grises claros.
 */
function aclararArquitectura(grupos, materiales, piso) {
  return grupos.flatMap((g) => {
    const color = materiales[g.material]?.pbrMetallicRoughness?.baseColorFactor ?? [1, 1, 1]
    if (color[0] + color[1] + color[2] > 0.01) return [g]
    const partes = { piso: [], muros: [], techo: [] }
    let mayor = 0
    for (let t = 0; t < g.ind.length; t += 3) {
      const [a, b, c] = [g.ind[t] * 3, g.ind[t + 1] * 3, g.ind[t + 2] * 3]
      const u = [0, 1, 2].map((d) => g.pos[b + d] - g.pos[a + d])
      const v = [0, 1, 2].map((d) => g.pos[c + d] - g.pos[a + d])
      mayor = Math.max(mayor, Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2)
      const ys = [g.pos[a + 1] - piso, g.pos[b + 1] - piso, g.pos[c + 1] - piso]
      const parte = Math.max(...ys) < 0.05 ? 'piso' : Math.min(...ys) > 3.6 ? 'techo' : 'muros'
      partes[parte].push(g.ind[t], g.ind[t + 1], g.ind[t + 2])
    }
    if (mayor < 20) return [g] // piezas negras chicas (barras, parlantes): quedan negras
    return Object.entries(partes).map(([nombre, ind]) => ({ ...g, ind: Uint32Array.from(ind), arquitectura: nombre }))
  })
}

/**
 * Un punto despejado para arrancar el recorrido: sobre el piso, sin nada a menos
 * de 1,2 m y con la mayor cantidad de exhibición adelante (hacia −z).
 */
function puntoDePartida(grupos, origen) {
  const C = 0.25 // lado de la celda (m)
  const piso = new Set()
  const cosas = new Set()
  const celda = (x, z) => `${Math.round(x / C)},${Math.round(z / C)}`
  for (const g of grupos) {
    for (let t = 0; t < g.ind.length; t += 3) {
      const v = [0, 1, 2].map((k) => [0, 1, 2].map((d) => g.pos[g.ind[t + k] * 3 + d] - origen[d]))
      const lado = Math.max(Math.hypot(v[1][0] - v[0][0], v[1][2] - v[0][2]), Math.hypot(v[2][0] - v[0][0], v[2][2] - v[0][2]))
      const n = Math.min(300, Math.ceil(lado / (C / 2)) || 1)
      for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) {
        const [x, y, z] = [0, 1, 2].map((d) => v[0][d] + ((v[1][d] - v[0][d]) * i + (v[2][d] - v[0][d]) * j) / n)
        if (y < 0.05 && y > -0.6) piso.add(celda(x, z))
        else if (y > 0.4 && y < 2.1) cosas.add(celda(x, z))
      }
    }
  }
  const puntos = [...cosas].map((k) => k.split(',').map((n) => n * C))
  let mejor = { x: 0, z: 0, valor: -1 }
  for (const k of piso) {
    const [x, z] = k.split(',').map((n) => n * C)
    let libre = true
    let adelante = 0
    for (const [px, pz] of puntos) {
      const [dx, dz] = [px - x, pz - z]
      if (dx * dx + dz * dz < 1.44) { libre = false; break }
      if (dz < -2 && dz > -10 && Math.abs(dx) < -dz * 0.7) adelante++
    }
    if (libre && adelante > mejor.valor) mejor = { x, z, valor: adelante }
  }
  return { x: mejor.x, z: mejor.z }
}

/**
 * Normales con aristas vivas: los tubos quedan redondos y los cantos, marcados.
 * Donde las caras de un vértice forman más de ANGULO_ARISTA, el vértice se duplica.
 */
const ANGULO_ARISTA = 40
function conNormales({ pos, ind }) {
  const limite = Math.cos((ANGULO_ARISTA * Math.PI) / 180)
  const porVertice = new Map() // vértice → grupos de caras parecidas
  const nuevos = []
  const salida = new Uint32Array(ind.length)
  for (let t = 0; t < ind.length; t += 3) {
    const [a, b, c] = [ind[t] * 3, ind[t + 1] * 3, ind[t + 2] * 3]
    const u = [0, 1, 2].map((d) => pos[b + d] - pos[a + d])
    const v = [0, 1, 2].map((d) => pos[c + d] - pos[a + d])
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
    const largo = Math.hypot(...n) || 1
    const [x, y, z] = n.map((k) => k / largo)
    for (let k = 0; k < 3; k++) {
      const vert = ind[t + k]
      let lista = porVertice.get(vert)
      if (!lista) porVertice.set(vert, (lista = []))
      let g = lista.find((g) => g.cara[0] * x + g.cara[1] * y + g.cara[2] * z >= limite)
      if (!g) lista.push((g = { id: nuevos.push({ vert, suma: [0, 0, 0] }) - 1, cara: [x, y, z] }))
      const suma = nuevos[g.id].suma
      suma[0] += n[0]
      suma[1] += n[1]
      suma[2] += n[2]
      salida[t + k] = g.id
    }
  }
  const p = new Float32Array(nuevos.length * 3)
  const normales = new Float32Array(nuevos.length * 3)
  nuevos.forEach(({ vert, suma }, i) => {
    const largo = Math.hypot(...suma) || 1
    for (let d = 0; d < 3; d++) {
      p[i * 3 + d] = pos[vert * 3 + d]
      normales[i * 3 + d] = suma[d] / largo
    }
  })
  return { pos: p, ind: salida, normales }
}

function escribirGlb(ruta, json, partes) {
  const bin = Buffer.concat(partes)
  const texto = Buffer.from(JSON.stringify(json))
  const j = Buffer.concat([texto, Buffer.alloc((4 - (texto.length % 4)) % 4, 0x20)])
  const cabecera = (n, tipo) => {
    const b = Buffer.alloc(8)
    b.writeUInt32LE(n, 0)
    b.writeUInt32LE(tipo, 4)
    return b
  }
  const inicio = Buffer.alloc(12)
  inicio.writeUInt32LE(0x46546c67, 0)
  inicio.writeUInt32LE(2, 4)
  inicio.writeUInt32LE(12 + 8 + j.length + 8 + bin.length, 8)
  fs.writeFileSync(ruta, Buffer.concat([inicio, cabecera(j.length, 0x4e4f534a), j, cabecera(bin.length, 0x004e4942), bin]))
}

for (const sala of SALAS) {
  const entrada = `public/models/${sala}-exhibicion.glb`
  if (!fs.existsSync(entrada)) {
    console.log(`${sala}: no está ${entrada}, se saltea`)
    continue
  }
  const original = leerGlb(entrada)
  const crudos = [...juntar(original)].map(([material, g]) => ({
    material,
    capa: Object.entries(g.capas).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '',
    ...soldar(g),
  }))
  const total = crudos.reduce((n, g) => n + g.ind.length / 3, 0)
  let grupos = crudos.map((g) => {
    const meta = Math.min(g.ind.length, Math.max(300, Math.round((g.ind.length / 3) * Math.min(1, TRIANGULOS / total)) * 3))
    const [ind] = MeshoptSimplifier.simplify(g.ind, g.pos, 3, meta, ERROR_M, ['ErrorAbsolute', 'Prune'])
    return { ...g, ind }
  })

  // Centro y piso.
  const min = [Infinity, Infinity, Infinity]
  const max = [-Infinity, -Infinity, -Infinity]
  for (const g of grupos) for (const i of g.ind) for (let d = 0; d < 3; d++) {
    min[d] = Math.min(min[d], g.pos[i * 3 + d])
    max[d] = Math.max(max[d], g.pos[i * 3 + d])
  }
  const origen = [(min[0] + max[0]) / 2, alturaDelPiso(grupos), (min[2] + max[2]) / 2]
  grupos = aclararArquitectura(grupos, original.json.materials, origen[1])
  const paso = Math.max(max[0] - min[0], max[2] - min[2], (max[1] - min[1]) * 2) / 2 / 32000 // metros por unidad de int16

  const partes = []
  let largo = 0
  let sinComprimir = 0
  const out = {
    asset: { version: '2.0', generator: 'achicar-exhibicion' },
    extensionsUsed: ['KHR_mesh_quantization', 'EXT_meshopt_compression'],
    extensionsRequired: ['KHR_mesh_quantization', 'EXT_meshopt_compression'],
    scene: 0,
    scenes: [{ nodes: [] }],
    nodes: [],
    meshes: [],
    materials: [],
    accessors: [],
    bufferViews: [],
    buffers: [],
  }
  const vista = (datos, count, stride, mode, target) => {
    const comprimido = Buffer.from(MeshoptEncoder.encodeGltfBuffer(new Uint8Array(datos.buffer), count, stride, mode))
    const relleno = Buffer.alloc((4 - (comprimido.length % 4)) % 4)
    out.bufferViews.push({
      buffer: 1,
      byteOffset: sinComprimir,
      byteLength: count * stride,
      ...(mode === 'ATTRIBUTES' ? { byteStride: stride } : {}),
      target,
      extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: largo, byteLength: comprimido.length, byteStride: stride, count, mode } },
    })
    partes.push(comprimido, relleno)
    largo += comprimido.length + relleno.length
    sinComprimir += Math.ceil((count * stride) / 4) * 4
    return out.bufferViews.length - 1
  }

  for (const grupo of grupos) {
    if (!grupo.ind.length) continue
    const g = { ...grupo, ...conNormales(grupo) }
    const indices = g.ind.slice()
    const [remap, nv] = MeshoptEncoder.reorderMesh(indices, true, true)
    const pos = new Int16Array(nv * 4)
    const nor = new Int8Array(nv * 4)
    const qmin = [32767, 32767, 32767]
    const qmax = [-32768, -32768, -32768]
    remap.forEach((nuevo, viejo) => {
      if (nuevo === 0xffffffff) return
      for (let d = 0; d < 3; d++) nor[nuevo * 4 + d] = Math.round(g.normales[viejo * 3 + d] * 127)
      for (let d = 0; d < 3; d++) {
        const q = Math.round((g.pos[viejo * 3 + d] - origen[d]) / paso)
        pos[nuevo * 4 + d] = q
        qmin[d] = Math.min(qmin[d], q)
        qmax[d] = Math.max(qmax[d], q)
      }
    })
    const vp = vista(pos, nv, 8, 'ATTRIBUTES', 34962)
    const vn = vista(nor, nv, 4, 'ATTRIBUTES', 34962)
    const vi = vista(indices, indices.length, 4, 'TRIANGLES', 34963)
    const a = out.accessors.push({ bufferView: vp, componentType: 5122, count: nv, type: 'VEC3', min: qmin, max: qmax }) - 1
    const c = out.accessors.push({ bufferView: vn, componentType: 5120, normalized: true, count: nv, type: 'VEC3' }) - 1
    const b = out.accessors.push({ bufferView: vi, componentType: 5125, count: indices.length, type: 'SCALAR' }) - 1

    const m = original.json.materials[g.material] ?? {}
    const color = [...(m.pbrMetallicRoughness?.baseColorFactor ?? [0.7, 0.7, 0.7, 1])]
    const traslucido = (m.extensions?.KHR_materials_transmission?.transmissionFactor ?? 0) > 0 || m.alphaMode === 'BLEND'
    if (traslucido) color[3] = Math.min(color[3], 0.4)
    const gris = { piso: 0.75, muros: 0.9, techo: 0.95 }[g.arquitectura]
    const material = out.materials.push(gris ? { name: g.arquitectura, doubleSided: true, pbrMetallicRoughness: { baseColorFactor: [gris, gris, gris, 1], metallicFactor: 0, roughnessFactor: 0.95 } } : {
      name: g.capa || m.name,
      doubleSided: true,
      ...(traslucido ? { alphaMode: 'BLEND' } : {}),
      pbrMetallicRoughness: {
        baseColorFactor: color,
        metallicFactor: Math.min(m.pbrMetallicRoughness?.metallicFactor ?? 0, 0.3),
        roughnessFactor: m.pbrMetallicRoughness?.roughnessFactor ?? 0.8,
      },
      ...(m.emissiveFactor ? { emissiveFactor: m.emissiveFactor } : {}),
    }) - 1
    const malla = out.meshes.push({ primitives: [{ attributes: { POSITION: a, NORMAL: c }, indices: b, material }] }) - 1
    out.scenes[0].nodes.push(out.nodes.push({ mesh: malla, scale: [paso, paso, paso] }) - 1)
  }
  out.buffers = [{ byteLength: largo }, { byteLength: sinComprimir, extensions: { EXT_meshopt_compression: { fallback: true } } }]

  const salida = `public/models/exhibicion-${sala}.glb`
  escribirGlb(salida, out, partes)
  console.log(`${sala}: inicio del recorrido`, puntoDePartida(grupos, origen))
  console.log(
    `${sala}: ${Math.round(total)} → ${Math.round(grupos.reduce((n, g) => n + g.ind.length / 3, 0))} triángulos, ${(fs.statSync(salida).size / 1e6).toFixed(1)} MB`,
    `| ancho ${(max[0] - min[0]).toFixed(2)} fondo ${(max[2] - min[2]).toFixed(2)} alto ${(max[1] - origen[1]).toFixed(2)}`,
  )
}
