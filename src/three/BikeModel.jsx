import { useLayoutEffect, useMemo, useRef } from 'react'
import { useGLTF, RoundedBox } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { applyFinish } from './finish'
import { explode } from './ExplodedView'
export default function BikeModel({ config, progress }) {
  const { scene } = useGLTF('/models/ridecore.glb', false, true)
  const bike = useMemo(() => scene.clone(true), [scene])
  const animate = useMemo(() => explode(bike), [bike])
  const finish = useRef()
  const invalidate = useThree((s) => s.invalidate)
  useLayoutEffect(() => {
    finish.current = applyFinish(bike, config)
    return () => finish.current.dispose()
  }, [bike])
  useLayoutEffect(() => {
    finish.current.update(config)
    invalidate()
  }, [config, invalidate])
  useFrame(() => animate(progress?.current || 0))
  return (
    <group>
      <primitive object={bike} dispose={null} />
      {!!config.kit && (
        <>
          {[-1, 1].map((d) => (
            <RoundedBox
              key={d}
              args={[0.08, 0.102, 0.257]}
              radius={0.028}
              smoothness={2}
              position={[0.36, 1.203, 0.325 * d]}
              rotation={[0, -0.3 * d, 0.18]}
            >
              <meshStandardMaterial color={config.color} />
            </RoundedBox>
          ))}
          <RoundedBox args={[0.42, 0.065, 0.29]} radius={0.02} position={[0.121, 0.119, 0]}>
            <meshStandardMaterial color="#777" metalness={0.8} roughness={0.27} />
          </RoundedBox>
        </>
      )}
    </group>
  )
}
