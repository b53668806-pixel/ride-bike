import { ContactShadows } from '@react-three/drei'
import { useLoader, useFrame, useThree } from '@react-three/fiber'
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js'
import { EquirectangularReflectionMapping } from 'three'
import { useRef, useLayoutEffect } from 'react'
import { ramp } from './ExplodedView'
import Shadow from './Shadow'

export default function BikeLighting({ progress, small }) {
  const rim = useRef(),
    shadow = useRef(),
    key = useRef(),
    fill = useRef()
  const studio = useLoader(HDRLoader, '/textures/studio.hdr'),
    scene = useThree((s) => s.scene)
  useLayoutEffect(() => {
    studio.mapping = EquirectangularReflectionMapping
    scene.environment = studio
    return () => {
      scene.environment = null
    }
  }, [scene, studio])
  useFrame(() => {
    const p = progress?.current || 0
    const light = 1 + (ramp(p, 0, 0.067) - ramp(p, 0.085, 0.15)) * 0.23
    scene.environmentIntensity = 0.79 * light
    key.current.intensity = 1.27 * light
    fill.current.intensity = 2.1 * light
    rim.current.intensity = 1.12 + 5 * (ramp(p, 0.45, 0.49) - ramp(p, 0.56, 0.6))
    shadow.current.visible = p < 0.75 || p > 0.9
  })
  return (
    <>
      <directionalLight ref={key} position={[4, 6, 3]} />
      <directionalLight ref={fill} position={[-4, 3, -2]} />
      <directionalLight ref={rim} color="#ff621e" position={[-1, 1, -4]} />
      <group ref={shadow}>
        <Shadow />
        <ContactShadows
          frames={1}
          resolution={small ? 256 : 512}
          scale={3.9}
          far={0.83}
          opacity={1}
          blur={2.7}
          position={[0, -0.003, 0]}
        />
      </group>
    </>
  )
}
