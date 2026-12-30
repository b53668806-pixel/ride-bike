// Convert the connected parts of Tevy Dirt Bike v1 to a named assembly with baked occlusion.
import * as T from 'three'
import { MeshBVH } from 'three-mesh-bvh'
import { Document, NodeIO } from '@gltf-transform/core'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import fs from 'node:fs'
const parts = JSON.parse(fs.readFileSync('output/parts.json'))
const groups = {}
const add = (name, mat, geo) => {
  if (!geo.index) geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i))
  geo.deleteAttribute('uv')
  ;(groups[name] ??= {})[mat] ??= []
  groups[name][mat].push(geo)
}
for (let [i, { mesh, size, center, positions, normals, indices }] of parts.entries()) {
  let [x, y, z] = center
  const is = (...a) => a.includes(i)
  let group = 'chassis',
    mat = 'graphite'
  if (mesh.startsWith('wheel')) {
    const front = mesh.includes('_F'),
      r = Math.hypot(x - (front ? 0.728 : -0.742), y - (front ? 0.347 : 0.34))
    group = front ? 'front' : 'rear'
    mat =
      is(7, 8) || r > 0.285
        ? 'rubber'
        : is(16, 18)
          ? 'rim'
          : is(49, 59, 51)
            ? 'disc'
            : is(187, 189, 190, 191, 192, 200, 201)
              ? 'anodized'
              : r < 0.13 && i > 250
                ? 'black'
                : 'chrome'
  } else if (mesh.startsWith('fork')) {
    group = y < 0.68 ? 'slider' : 'fork'
    if (i === 48) continue
    mat = is(9, 57, 58)
      ? 'plastic'
      : is(22, 23)
        ? 'gunmetal'
        : is(38, 39)
          ? 'chrome'
          : is(206, 207, 212, 213, 50, 252, 253)
            ? 'anodized'
            : is(29, 30, 15, 180, 181, 61) || (i >= 266 && i <= 279)
              ? 'rubber'
              : i === 197
                ? 'red'
                : i === 27 || i === 28
                  ? 'black'
                  : 'alloy'
  } else if (is(0, 3, 12, 13)) {
    group = 'seat'
    mat = i === 0 ? 'leather' : i === 3 ? 'black' : 'plastic'
  } else if (is(14, 20, 21, 25, 26, 33, 149, 150, 229)) {
    group = i === 14 ? 'tail' : z > 0 ? 'right' : 'left'
    mat = is(20, 21) ? 'rearPanel' : is(25, 26) ? 'shroud' : i === 14 ? 'plastic' : 'black'
  } else if (is(1, 2, 4, 5, 6, 36, 37, 41, 42, 56, 66, 250, 251)) {
    mat = 'frame'
  } else if ((i >= 214 && i <= 223) || i === 24) {
    mat = i === 24 ? 'chrome' : 'anodized'
    group = 'spring'
  } else if (
    is(10, 11, 34, 35, 46, 52, 179, 182, 203, 208, 209, 226) ||
    (i >= 505 && z < -0.085 && z > -0.11)
  ) {
    group = 'swing'
    mat = is(10, 11) ? 'gunmetal' : i >= 505 ? 'alloy' : 'graphite'
  } else if (is(19, 17, 31, 45, 53, 54, 204, 205, 247, 414, 227)) {
    group = 'exhaust'
    mat = is(19, 45, 31, 53, 54) ? 'titanium' : is(204, 205) ? 'chrome' : 'graphite'
  } else if (
    is(40, 67, 85, 88, 89, 108, 120, 129, 146, 185, 198, 199, 210, 211, 310) ||
    (i >= 139 && i <= 145) ||
    (x > -0.1 && y < 0.6 && i > 310)
  ) {
    group = 'engine'
    mat = is(85, 120, 40, 67) ? 'gunmetal' : i === 198 ? 'anodized' : 'alloy'
  } else if (y < 0.5 || i > 300) mat = 'alloy'
  else mat = 'black'
  if (i === 9)
    for (let n = 0; n < positions.length; n += 3) positions[n] += 0.37 * Math.max(0, positions[n] - 0.47)
  if (i === 19 || i === 45 || i === 31 || i === 54) mat = 'steel'
  if (i === 20 || i === 21)
    for (let n = 0; n < positions.length; n += 3)
      positions[n] += 0.51 * Math.max(0, 0.95 - positions[n + 1])
  if (i === 49 || i === 59) mat = 'disc'
  if (i === 50) mat = 'black'
  if (i === 7 || i === 8 || (mesh.includes('wheel') && i >= 282 && i < 505))
    for (let n = 2; n < positions.length; n += 3) positions[n] *= 1.17
  if (i === 38 || i === 39) mat = 'chrome'
  if (i === 183 || i === 184) mat = 'gunmetal'
  let g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  g.setIndex(indices)
  add(group, mat, g)
}
// Race number board, trim, rim pinstripes, head bolts and engine case
add(
  'fork',
  'plate',
  new RoundedBoxGeometry(0.034, 0.238, 0.282, 3, 0.016).rotateZ(0.385).translate(0.482, 1.013, 0),
)
function pin(group, mat, r, w, x, y, z, n = 12) {
  add(group, mat, new T.CylinderGeometry(r, r, w, n).rotateX(Math.PI / 2).translate(x, y, z))
}
for (let s of [-1, 1]) {
  for (let [group, x, y, r, z] of [
    ['front', 0.728, 0.347, 0.269, 0.022],
    ['rear', -0.742, 0.34, 0.244, 0.032],
  ]) {
    add(group, 'anodized', new T.TorusGeometry(r, 0.003, 6, 96).translate(x, y, z * s))
    for (let j = 0; j < 36; j++) {
      let a = (j * Math.PI) / 18
      let g = new T.CylinderGeometry(0.005, 0.004, 0.023, 6)
      add(
        group,
        'alloy',
        g.rotateZ(a).translate(x - Math.sin(a) * (r - 0.018), y + Math.cos(a) * (r - 0.018), 0.014 * s),
      )
    }
  }
  pin('engine', 'graphite', 0.088, 0.024, 0.04, 0.3, 0.127 * s, 48)
  pin('engine', 'gunmetal', 0.061, 0.025, 0.04, 0.3, 0.129 * s, 48)
  add('engine', 'alloy', new T.TorusGeometry(0.06, 0.002, 6, 48).translate(0.04, 0.3, 0.142 * s))
  for (let j = 0; j < 9; j++)
    pin(
      'engine',
      'chrome',
      0.006,
      0.017,
      0.04 + Math.sin(j * 0.698) * 0.08,
      0.3 + Math.cos(j * 0.698) * 0.08,
      0.139 * s,
      6,
    )
  if (s === 1)
    for (let i = 0; i < 9; i++)
      add(
        'engine',
        'gunmetal',
        new RoundedBoxGeometry(0.19, 0.007, 0.181, 1, 0.003)
          .rotateZ(-0.2)
          .translate(0.107 + i * 0.003, 0.445 + 0.015 * i, 0),
      )
  for (let i = 0; i < 2; i++)
    pin('right', 'alloy', 0.008, 0.015, i ? 0.146 : 0.383, i ? 0.86 : 0.817, 0.158 * s, 6)
}
for (let [name, x, y, r, z] of [
  ['front', 0.728, 0.347, 0.131, 0.058],
  ['rear', -0.742, 0.34, 0.117, 0.066],
]) {
  for (let j = 0; j < 48; j++) {
    let a = (j * Math.PI) / 24,
      rad = r - (j % 2 ? 0.009 : 0.019)
    pin(name, 'black', 0.0037, 0.006, x + rad * Math.sin(a), y + rad * Math.cos(a), z, 8)
  }
}
// Controls, brake lines and braided hoses
function tube(g, m, r, pts) {
  add(g, m, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), 24, r, 8))
}
for (let s of [-1, 1]) {
  tube('fork', 'graphite', 0.012, [
    [0.294, 1.22, s * 0.077],
    [0.294, 1.204, s * 0.152],
    [0.272, 1.167, s * 0.18],
  ])
  tube('fork', 'black', 0.005, [
    [0.31, 1.18, s * 0.28],
    [0.456, 1.234, s * 0.157],
    [0.482, 1.16, s * 0.057],
    [0.364, 1.05, s * 0.041],
    [0.257, 0.71, s * 0.079],
  ])
  tube('fork', 'graphite', 0.003, [
    [0.29, 1.192, s * 0.27],
    [0.396, 1.248, s * 0.22],
    [0.39, 1.212, s * 0.04],
    [0.232, 1.109, s * 0.026],
    [0.195, 0.91, s * 0.051],
  ])
  tube('fork', 'alloy', 0.006, [
    [0.31, 1.194, s * 0.261],
    [0.358, 1.19, s * 0.29],
    [0.361, 1.18, s * 0.408],
  ])
  for (let i = 0; i < 6; i++) pin('fork', 'black', 0.021, 0.006, 0.267, 1.204, s * (0.308 + 0.014 * i), 20)
  tube('engine', 'black', 0.013, [
    [0.11, 0.6, s * 0.054],
    [0.045, 0.57, s * 0.119],
    [0.069, 0.477, s * 0.111],
    [-0.042, 0.412, s * 0.096],
  ])
  tube('engine', 'rubber', 0.012, [
    [0.29, 0.71, s * 0.066],
    [0.331, 0.533, s * 0.11],
    [0.284, 0.481, s * 0.089],
    [0.193, 0.442, s * 0.11],
  ])
  for (let i = 0; i < 6; i++) pin('engine', 'chrome', 0.008, 0.026, 0.138, 0.46 + i * 0.014, 0.09 * s, 6)
  for (let i = 0; i < 8; i++) {
    let y = 0.699 + i * 0.026
    add(
      'fork',
      i == 1 ? 'anodized' : 'black',
      new T.CylinderGeometry(0.033, 0.033, 0.009, 24)
        .rotateZ(0.472)
        .translate(0.549 - i * 0.0133, y, 0.098 * s),
    )
  }
  for (let i = 0; i < 3; i++)
    pin('slider', 'chrome', 0.008, 0.01, 0.744 - i * 0.029, 0.351 + i * 0.035, 0.13 * s, 6)
  for (let j = 0; j < 11; j++)
    pin('swing', 'graphite', 0.008, 0.013, -0.705 + 0.046 * j, 0.35 + 0.014 * j, 0.142 * s, 6)
  for (let [name, x, y, r, z] of [
    ['front', 0.728, 0.347, 0.131, 0.058],
    ['rear', -0.742, 0.34, 0.117, 0.066],
  ]) {
    for (let j = 0; j < 10; j++) {
      const a = (j * Math.PI) / 5
      pin(name, 'gunmetal', 0.013, 0.021, x + Math.sin(a) * r * 0.53, y + Math.cos(a) * r * 0.53, s * z, 8)
      pin(name, 'chrome', 0.007, 0.024, x + Math.sin(a) * r * 0.53, y + Math.cos(a) * r * 0.53, s * z, 6)
    }
    for (let i = 0; i < 3; i++)
      add(
        name,
        'rubber',
        new T.TorusGeometry((name === 'front' ? 0.289 : 0.263) + i * 0.008, 0.0026, 5, 80).translate(
          x,
          y,
          s * ((name === 'front' ? 0.037 : 0.05) + i * 0.002),
        ),
      )
  }
}
tube('fork', 'rubber', 0.007, [
  [0.317, 1.19, 0.28],
  [0.46, 1.267, 0.16],
  [0.531, 1.162, 0.086],
  [0.485, 0.984, 0.147],
  [0.494, 0.83, 0.161],
  [0.61, 0.56, 0.14],
  [0.64, 0.409, 0.1],
])
tube('fork', 'graphite', 0.004, [
  [0.284, 1.184, -0.247],
  [0.428, 1.283, -0.163],
  [0.48, 1.177, 0.126],
  [0.387, 0.892, 0.117],
])
for (let j = 0; j < 10; j++)
  pin('engine', 'graphite', 0.018, 0.019, -0.01 + j * 0.031, 0.321 + 0.091 * Math.sin(j * 0.205), 0.084, 8)
for (let j = 0; j < 3; j++)
  add(
    'engine',
    'gunmetal',
    new RoundedBoxGeometry(0.114, 0.061, 0.059, 1, 0.004)
      .rotateZ(0.12)
      .translate(0.153 + j * 0.023, 0.273 + j * 0.051, 0.076),
  )
for (let j = 0; j < 2; j++) pin('engine', 'alloy', 0.021, 0.036, 0.229, 0.322 + j * 0.058, 0.102, 8)
for (let i = 0; i < 10; i++)
  add(
    'seat',
    'rubber',
    new RoundedBoxGeometry(0.025, 0.009, 0.199, 1, 0.004).translate(
      -0.565 + i * 0.052,
      1.012 - i * 0.001,
      0,
    ),
  )

const doc = new Document(),
  scene = doc.createScene(),
  buffer = doc.createBuffer()
const materials = {}
const merged = Object.values(groups).flatMap((g) => Object.values(g).flat())
const bvh = new MeshBVH(mergeGeometries(merged))
const ray = new T.Ray(),
  v = new T.Vector3(),
  normal = new T.Vector3()
const samples = Array.from({ length: 48 }, (_, j) => {
  let y = (2 * (j + 0.5)) / 48 - 1,
    d = Math.sqrt(1 - y * y)
  return new T.Vector3(d * Math.sin(j * 2.4), y, d * Math.cos(j * 2.4))
})
function attr(type, array) {
  return doc.createAccessor().setBuffer(buffer).setType(type).setArray(array)
}
for (let [name, mats] of Object.entries(groups)) {
  let mesh = doc.createMesh(name),
    node = doc.createNode(name).setMesh(mesh)
  let origin = name === 'front' ? [0.728, 0.347, 0] : name === 'rear' ? [-0.742, 0.34, 0] : [0, 0, 0]
  node.setTranslation(origin)
  scene.addChild(node)
  for (let [key, batch] of Object.entries(mats)) {
    const g = mergeGeometries(batch),
      { position: p, normal: n } = g.attributes,
      c = new Uint8Array(p.count * 3),
      uv = []
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i)
      normal.fromBufferAttribute(n, i)
      ray.origin.copy(v).addScaledVector(normal, 0.0015)
      let ao = 0,
        total = 0
      for (let sample of samples) {
        let weight = sample.dot(normal)
        if (weight <= 0) continue
        ray.direction.copy(sample)
        const hit = bvh.raycastFirst(ray, T.DoubleSide, 0.0001, 0.19)
        if (hit) ao += weight * (1 - hit.distance / 0.19)
        total += weight
      }
      c.fill(Math.round(255 * Math.max(0.1, 1 - ao / total) ** 1.6), i * 3, i * 3 + 3)
      if (key === 'plate') uv.push(0.5 - v.z / 0.282, 0.5 + (v.y - 1.013) / 0.22)
      else if (key === 'rearPanel')
        uv.push(0.5 + (Math.sign(v.z) * (v.x + 0.339)) / 0.482, (v.y - 0.64) / 0.322)
      else uv.push(0.5 + (Math.sign(v.z) * (v.x - 0.25)) / 0.42, (v.y - 0.6) / 0.402)
    }
    g.translate(...origin.map((x) => -x))
    const prim = doc
      .createPrimitive()
      .setIndices(attr('SCALAR', g.index.array))
      .setAttribute('POSITION', attr('VEC3', p.array))
      .setAttribute('NORMAL', attr('VEC3', n.array))
      .setAttribute('COLOR_0', attr('VEC3', c).setNormalized(true))
    if (['plate', 'rearPanel', 'shroud'].includes(key))
      prim.setAttribute('TEXCOORD_0', attr('VEC2', new Float32Array(uv)))
    prim.setMaterial((materials[key] ??= doc.createMaterial(key)))
    mesh.addPrimitive(prim)
  }
}
await new NodeIO().write('output/assembly.glb', doc)
console.log('assembly ready')
