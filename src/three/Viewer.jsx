import { Component, lazy, Suspense, useEffect, useState } from 'react'
const Scene = lazy(() => import('./BikeScene'))
const webgl = !!document.createElement('canvas').getContext('webgl2')
class Boundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.fail()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}
export default function Viewer({ onReady, onFail, ...props }) {
  const [failed, set] = useState(!webgl)
  const [rendered, show] = useState(false)
  useEffect(() => {
    if (failed) {
      onReady?.()
      onFail?.()
    }
  }, [failed, onReady, onFail])
  const fail = () => set(true)
  if (failed)
    return (
      <img className="still" src={'/images/' + props.config.id + '.webp'} alt="RIDECORE — статичный вид" />
    )
  return (
    <>
      {props.still && !rendered && <img className="still" src={`/images/${props.config.id}.webp`} alt="" />}
      <Boundary fail={fail}>
        <Suspense fallback={null}>
          <Scene
            {...props}
            onReady={() => {
              show(true)
              onReady?.()
            }}
            onLost={fail}
          />
        </Suspense>
      </Boundary>
    </>
  )
}
