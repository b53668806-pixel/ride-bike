import * as THREE from 'three'

const surfaces = {
  steel: ['#756b60', 0.38, 0.82],
  rubber: ['#181717', 0.67, 0.085],
  leather: ['#151517', 0.68, 0.02],
  black: ['#111214', 0.43, 0.23],
  graphite: ['#37383a', 0.46, 0.69],
  gunmetal: ['#525256', 0.32, 0.78],
  chrome: ['#d8d9db', 0.24, 0.94],
  alloy: ['#96979a', 0.33, 0.8],
  disc: ['#bdbdc2', 0.27, 0.86],
  titanium: ['#958676', 0.32, 0.8],
  red: ['#bd3213', 0.38, 0.44],
  anodized: ['#ff5100', 0.31, 0.4],
}
function decal(key, color, number, race) {
  const el = document.createElement('canvas')
  el.width = el.height = 768
  const ctx = el.getContext('2d')
  ctx.scale(7.68, 7.68)
  const ink = '#101013',
    white = '#f3f4f5'
  const poly = (fill, ...pts) => {
    ctx.beginPath()
    for (let i = 0; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1])
    ctx.fillStyle = fill
    ctx.closePath()
    ctx.fill()
  }
  const label = (str, x, y, w, h, fill, rot = 0) => {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(rot)
    ctx.transform(1, 0, -0.18, 1, 0, 0)
    ctx.font = '100px Anton, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.scale(w / ctx.measureText(str).width, h / 86)
    ctx.fillStyle = fill
    ctx.fillText(str, 0, 3)
    ctx.restore()
  }
  ctx.fillStyle = key === 'shroud' ? color : ink
  ctx.fillRect(0, 0, 100, 100)
  if (key === 'shroud') {
    poly(ink, 0, 0, 100, 0, 100, 7, 0, 53)
    poly(ink, 0, 57, 76, 22, 51, 41, 100, 23, 0, 89)
    poly(white, 0, 54, 64, 29, 0, 59)
    poly(ink, 100, 35, 43, 91, 100, 57)
    poly(ink, 100, 63, 63, 100, 100, 100)
    label('RIDECORE', 41, 50, 57, 10, white, -0.46)
  } else if (key === 'rearPanel') {
    poly(color, 0, 4, 100, 2, 100, 12, 0, 38)
    poly(color, 100, 66, 100, 82, 0, 100)
    poly(white, 0, 41, 47, 21, 0, 47)
    label(number, 54, 50, 38, 29, white, -0.14)
  } else {
    poly(color, 0, 0, 100, 0, 100, 8, 0, 16)
    poly(color, 0, 84, 100, 95, 100, 100, 0, 100)
    label('RIDECORE', 50, 21, 40, 6, white)
    label(number, 50, 55, 68, 45, white)
  }
  if (race)
    for (let j = 0; j < 5; j++) poly(white, 74 + j * 5, 98, 85 + j * 5, 79, 88 + j * 5, 79, 77 + j * 5, 98)
  const map = new THREE.CanvasTexture(el)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 4
  return map
}
export function applyFinish(group, config) {
  const { color, frame, rim, kit, id } = config
  const paint = {
    ...surfaces,
    plastic: [color, 0.32, 0.09],
    rim: [rim, 0.3, 0.55],
    frame: [frame, 0.32, 0.35],
    anodized: [color, 0.33, 0.32],
  }
  const materials = {}
  group.traverse((obj) => {
    if (!obj.isMesh) return
    const name = obj.material.name
    if (!materials[name]) {
      const [tint, roughness, metalness] = paint[name] || ['#ffffff', 0.46, 0.06]
      const map = paint[name] ? null : decal(name, color, id.replace(/\D/g, ''), kit)
      materials[name] = new THREE.MeshStandardMaterial({
        name,
        color: tint,
        metalness,
        roughness,
        map,
        vertexColors: true,
        side: THREE.DoubleSide,
      })
      materials[name].onBeforeCompile = (shader) => {
        shader.vertexShader =
          'varying vec3 vSurface;\n' +
          shader.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\n vSurface = position;',
          )
        shader.fragmentShader =
          'varying vec3 vSurface;\n' +
          shader.fragmentShader.replace(
            '#include <roughnessmap_fragment>',
            `#include <roughnessmap_fragment>
 vec3 micro=fract(vSurface*191.723);
 micro+=dot(micro,micro.yzx+19.19);
 float grit=fract((micro.x+micro.y)*micro.z);
 roughnessFactor=clamp(roughnessFactor+.19*(grit-.5),.1,1.);
 diffuseColor.rgb*=.85+.23*grit;`,
          )
      }
    }
    obj.material = materials[name]
  })
  let previous = config
  return {
    update(next) {
      for (const key of ['rim', 'frame']) materials[key].color.set(next[key])
      materials.plastic.color.set(next.color)
      materials.anodized.color.set(next.color)
      if (previous.color !== next.color || previous.id !== next.id || previous.kit !== next.kit) {
        for (const key of ['plate', 'rearPanel', 'shroud']) {
          const material = materials[key]
          material.map.dispose()
          material.map = decal(key, next.color, next.id.replace(/\D/g, ''), next.kit)
        }
      }
      previous = next
    },
    dispose() {
      Object.values(materials).forEach((mat) => {
        mat.map?.dispose()
        mat.dispose()
      })
    },
  }
}
