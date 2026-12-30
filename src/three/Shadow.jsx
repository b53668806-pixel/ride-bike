import { useMemo } from 'react'
import { CanvasTexture } from 'three'
export default function Shadow() {
  const tex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const ctx = c.getContext('2d'),
      g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#000')
    g.addColorStop(0.57, '#000b')
    g.addColorStop(1, '#0000')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
    return new CanvasTexture(c)
  }, [])
  return [
    [0, 2.77, 1.22],
    [-0.74, 0.73, 0.32],
    [0.73, 0.73, 0.32],
  ].map(([x, w, h]) => (
    <mesh key={x} position={[x, -0.004, 0]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} depthWrite={false} transparent />
    </mesh>
  ))
}
