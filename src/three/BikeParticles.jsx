import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
export default function BikeParticles({ small }) {
  const dust = useRef()
  const coords = useMemo(
    () =>
      Float32Array.from(
        { length: small ? 105 : 420 },
        (_, i) => Math.sin(37 * i * i + 5) * [2.6, 1.3, 1.1][i % 3] + (i % 3 === 1 ? 0.9 : 0),
      ),
    [small],
  )
  useFrame(({ clock }) => {
    dust.current.rotation.y = clock.elapsedTime * 0.02
    dust.current.position.y = Math.sin(clock.elapsedTime * 0.38) * 0.035
  })
  return (
    <points ref={dust}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[coords, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.007} color="#ffbb88" transparent opacity={0.45} depthWrite={false} />
    </points>
  )
}
