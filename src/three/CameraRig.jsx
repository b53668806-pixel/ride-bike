import { useFrame } from '@react-three/fiber'
import { ramp } from './ExplodedView'
// Scroll, azimuth, elevation, target X/Y, height in metres, horizontal offset
const track = [
  [0, 35, 6, 0.087, 0.647, 1.94, 0],
  [0.055, 45, 8, 0, 0.64, 2, 0.138],
  [0.117, 36, 5, 0, 0.64, 2, 0.143],
  [0.175, 5, 3, 0.08, 0.428, 0.87, 0.19],
  [0.265, -9, 6, 0.09, 0.412, 0.76, 0.19],
  [0.322, 28, 7, 0.546, 0.702, 0.95, 0.18],
  [0.414, 56, 12, 0.52, 0.698, 1, 0.18],
  [0.472, 17, 5, 0.73, 0.347, 0.82, 0.19],
  [0.56, -13, 1, 0.73, 0.347, 0.735, 0.18],
  [0.625, -84, 16, -0.124, 0.6, 1.7, 0.16],
  [0.686, -159, 7, -0.336, 0.51, 1.31, 0.17],
  [0.744, -190, 4, 0, 0.63, 1.98, 0.09],
  [0.808, -204, 18, 0, 0.64, 3.28, 0],
  [0.853, -161, 6, 0, 0.64, 3.24, 0],
  [0.902, -178, 4, 0, 0.64, 1.99, 0],
  [0.952, -306, 11, 0, 0.674, 2.06, 0.16],
  [1, -338, 4, 0.076, 0.623, 2.075, 0.18],
]
// Monotone Hermite interpolation preserves momentum through adjacent shots.
// Tangents flatten at real direction changes, avoiding overshoot on close-ups.
const speed = track.map((k, i) =>
  k.map((value, j) => {
    if (!i || i === track.length - 1) return 0
    const a = track[i - 1],
      b = track[i + 1]
    const entering = (value - a[j]) / (k[0] - a[0])
    const leaving = (b[j] - value) / (b[0] - k[0])
    return entering * leaving > 0 ? (2 * entering * leaving) / (entering + leaving) : 0
  }),
)
function pose(p) {
  let i = 1
  while (i < track.length - 1 && p > track[i][0]) i++
  const a = track[i - 1],
    b = track[i],
    dt = b[0] - a[0]
  const t = (p - a[0]) / dt,
    blend = t * t * (3 - 2 * t)
  return b.map(
    (x, j) => a[j] + (x - a[j]) * blend + dt * t * (1 - t) * ((1 - t) * speed[i - 1][j] - t * speed[i][j]),
  )
}

export default function CameraRig({ progress }) {
  useFrame(({ camera: c, size }) => {
    const p = progress.current
    const [, yaw, pitch, x, y, h, offset] = pose(p)
    const narrow = size.width / size.height < 1.14
    const a = (yaw * Math.PI) / 180,
      b = (pitch * Math.PI) / 180
    const detail = ramp(p, 0.12, 0.175) - ramp(p, 0.69, 0.745)
    const w = (p < 0.13 ? 2.09 + 0.19 * ramp(p, 0, 0.13) : 2.28) + (h - 1.93) * 1.28 + 0.22 * detail
    const height = Math.max(
      h,
      w / c.aspect,
      narrow ? 0 : ((3.54 * offset) / 0.18 / c.aspect) * (1 - detail),
    )
    const distance = height / (2 * Math.tan((c.fov * Math.PI) / 360))
    c.position.set(
      x + Math.sin(a) * Math.cos(b) * distance,
      y + Math.sin(b) * distance,
      Math.cos(a) * Math.cos(b) * distance,
    )
    c.lookAt(x, y, 0)
    const shift = narrow ? 0 : offset
    const top = narrow ? -0.036 - offset * 0.66 - 0.035 * detail + 0.03 * ramp(p, 0.97, 1) : 0
    c.setViewOffset(
      size.width,
      size.height,
      -size.width * shift,
      size.height * top,
      size.width,
      size.height,
    )
  })
  return null
}
