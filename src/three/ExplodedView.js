import { MathUtils } from 'three'
const offsets = {
  front: [0.62, -0.12, 0],
  rear: [-0.64, -0.12, 0],
  fork: [0.45, 0.39, 0],
  slider: [0.53, 0.14, 0],
  left: [0.06, 0.36, -0.46],
  right: [0.06, 0.36, 0.46],
  seat: [-0.22, 0.71, 0],
  tail: [-0.5, 0.42, 0],
  chassis: [0, 0.07, 0],
  engine: [0.06, -0.43, 0.02],
  exhaust: [-0.3, -0.18, 0.54],
  spring: [-0.38, 0.05, -0.29],
  swing: [-0.37, -0.28, -0.08],
}
export const ramp = (p, a, b) => MathUtils.smoothstep(p, a, b)
export function explode(scene) {
  const parts = scene.children.map((obj) => ({ obj, base: obj.position.clone(), delta: offsets[obj.name] }))
  return (p) => {
    const t = ramp(p, 0.75, 0.811) - ramp(p, 0.842, 0.899)
    const load = (ramp(p, 0.33, 0.367) - ramp(p, 0.367, 0.408)) * 0.12
    const rotation = -Math.PI * 3 * ramp(p, 0.444, 0.625)
    for (let { obj, base, delta } of parts) {
      if (!delta) continue
      obj.position.set(base.x + delta[0] * t, base.y + delta[1] * t, base.z + delta[2] * t)
      if (obj.name === 'front' || obj.name === 'slider') {
        obj.position.y += load * 0.89
        obj.position.x -= load * 0.454
      }
      if (obj.name === 'front' || obj.name === 'rear') obj.rotation.z = rotation
    }
  }
}
