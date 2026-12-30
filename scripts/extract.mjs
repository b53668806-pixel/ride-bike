import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import fs from 'node:fs'
fs.mkdirSync('output', { recursive: true })
const b = fs.readFileSync('assets/tevy-v1.glb')
const g = JSON.parse(b.toString('utf8', 20, 20 + b.readUInt32LE(12)))
delete g.images
delete g.textures
g.materials = g.materials.map(({ name }) => ({ name }))
g.buffers[0].uri =
  'data:application/octet-stream;base64,' + b.subarray(28 + b.readUInt32LE(12)).toString('base64')
global.ProgressEvent = class {}
let { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(JSON.stringify(g), '')
scene.updateMatrixWorld()
let parts = []
scene.traverse((m) => {
  if (!m.isMesh) return
  let geo = m.geometry,
    pos = geo.attributes.position,
    ind = geo.index.array
  let vertices = Array.from({ length: pos.count }, (_, i) =>
    new T.Vector3()
      .fromBufferAttribute(pos, i)
      .applyMatrix4(m.matrixWorld)
      .applyAxisAngle(new T.Vector3(0, 1, 0), Math.PI / 2),
  )
  let parent = [],
    seen = new Map()
  function root(i) {
    return parent[i] === i ? i : (parent[i] = root(parent[i]))
  }
  for (let i = 0; i < vertices.length; i++) {
    let key = vertices[i]
      .toArray()
      .map((x) => Math.round(x * 1e5))
      .join()
    parent[i] = seen.get(key) ?? i
    seen.set(key, i)
  }
  for (let i = 0; i < ind.length; i += 3)
    for (let j = 1; j < 3; j++) parent[root(ind[i + j])] = root(ind[i])
  let map = new Map()
  for (let i of ind) {
    let r = root(i)
    if (!map.has(r)) map.set(r, [])
    map.get(r).push(i)
  }
  let norm = geo.attributes.normal
  for (let arr of map.values()) {
    let box = new T.Box3().setFromPoints(arr.map((i) => vertices[i]))
    let size = box.getSize(new T.Vector3()).toArray()
    let center = box.getCenter(new T.Vector3()).toArray()
    let ids = [...new Set(arr)]
    parts.push({
      mesh: m.name,
      mat: m.material.name,
      size,
      center,
      positions: ids.flatMap((i) => vertices[i].toArray()),
      normals: ids.flatMap((i) =>
        new T.Vector3()
          .fromBufferAttribute(norm, i)
          .transformDirection(m.matrixWorld)
          .applyAxisAngle(new T.Vector3(0, 1, 0), Math.PI / 2)
          .toArray(),
      ),
      indices: arr.map((i) => ids.indexOf(i)),
    })
  }
})
parts.sort((a, b) => Math.max(...b.size) - Math.max(...a.size))
fs.writeFileSync('output/parts.json', JSON.stringify(parts))
let lines = parts.map(({ mesh, mat, size, center, indices }, i) =>
  [i, mesh, mat, indices.length / 3, ...[...center, ...size].map((x) => Math.round(x * 1000))].join(' '),
)
fs.writeFileSync('output/list.txt', lines.join('\n'))
console.log(lines.length)
