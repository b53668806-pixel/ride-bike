import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, AdaptiveDpr } from '@react-three/drei'
import { Suspense, useEffect, useRef, useState } from 'react'
import { NeutralToneMapping } from 'three'
import FrameBudget from './FrameBudget'
import CameraRig from './CameraRig'
import BikeModel from './BikeModel'
import BikeLighting from './BikeLighting'
import BikeParticles from './BikeParticles'
function Ready({ onReady }) {
  const once = useRef(false)
  useFrame(() => {
    if (!once.current) {
      once.current = true
      requestAnimationFrame(() => onReady?.())
    }
  })
  return null
}
function Orbit({ controls }) {
  const orbit = useRef()
  const zoomTarget = useRef(null)
  const { camera, size, gl, invalidate } = useThree()
  const d = Math.max(4.85, (6.22 * size.height) / size.width)
  useEffect(() => {
    const ctrl = orbit.current
    const reset = () => {
      zoomTarget.current = null
      ctrl.target.set(0, 0.64, 0)
      camera.position.set(d * 0.46, 0.64 + d * 0.095, d * 0.89)
      ctrl.update()
      invalidate()
    }
    const zoom = (factor) => {
      const current = zoomTarget.current ?? camera.position.distanceTo(ctrl.target)
      zoomTarget.current = Math.max(d * 0.45, Math.min(d * 1.45, current * factor))
      invalidate()
    }
    const wheel = (e) => {
      e.preventDefault()
      e.stopImmediatePropagation()
      const pixels = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? size.height : 1)
      zoom(Math.exp(Math.max(-0.18, Math.min(0.18, pixels * 0.0012))))
    }
    const cancel = () => {
      zoomTarget.current = null
    }
    controls.current = { zoom, reset }
    reset()
    const canvas = gl.domElement
    canvas.addEventListener('wheel', wheel, { passive: false, capture: true })
    canvas.addEventListener('pointerdown', cancel)
    return () => {
      controls.current = null
      canvas.removeEventListener('wheel', wheel, true)
      canvas.removeEventListener('pointerdown', cancel)
    }
  }, [camera, controls, d, gl, invalidate, size.height])
  useFrame((_, dt) => {
    if (zoomTarget.current === null) return
    const target = orbit.current.target
    const distance = camera.position.distanceTo(target)
    const end = zoomTarget.current
    const done = Math.abs(distance - end) < 0.002
    camera.position
      .sub(target)
      .setLength(done ? end : distance + (end - distance) * (1 - Math.exp(-15 * dt)))
      .add(target)
    orbit.current.update()
    if (done) zoomTarget.current = null
    else invalidate()
  })
  return (
    <OrbitControls
      ref={orbit}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.14}
      rotateSpeed={0.62}
      minDistance={d * 0.45}
      maxDistance={d * 1.45}
      minPolarAngle={0.4}
      maxPolarAngle={Math.PI * 0.495}
    />
  )
}

export default function BikeScene({ config, progress, onReady, controls, still = false, onLost }) {
  const small = matchMedia('(max-width: 760px)').matches
  const [dpr, setDpr] = useState(Math.min(devicePixelRatio, small ? 1.35 : 1.75))
  const ref = useRef()
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const obs = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])
  return (
    <div className="scene" ref={ref}>
      <Canvas
        dpr={dpr}
        frameloop={visible ? (progress && !still ? 'always' : 'demand') : 'never'}
        camera={{ position: [1.6, 1, 3], fov: 23, near: 0.035, far: 25 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.toneMapping = NeutralToneMapping
          gl.toneMappingExposure = 0.88
          gl.domElement.addEventListener('webglcontextlost', onLost, { once: true })
          if (gl.capabilities.maxTextureSize < 8192) setDpr(1)
        }}
      >
        <Suspense fallback={null}>
          <BikeLighting progress={progress} small={small} />
          <BikeModel config={config} progress={progress} />
          {progress ? <CameraRig progress={progress} /> : <Orbit controls={controls} />}
          {progress && !still && <BikeParticles small={small} />}
          <Ready onReady={onReady} />
          {progress && !still ? <FrameBudget progress={progress} onLimit={setDpr} /> : <AdaptiveDpr />}
        </Suspense>
      </Canvas>
    </div>
  )
}
