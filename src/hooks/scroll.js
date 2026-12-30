import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })
export const introLength = 8.7
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

// Only damp input while the bike is pinned. A burst of high-resolution
// wheel events should never queue several scenes after the gesture ends.
let intro,
  lastWheel = 0,
  direction = 0,
  allowance = 0
export function bindIntro(trigger) {
  intro = trigger
  direction = 0
  return () => {
    if (intro === trigger) {
      intro = null
      lenis.options.syncTouch = false
    }
  }
}
function shapeGesture(data) {
  const { event, deltaY } = data
  if (!intro || reduced || event.ctrlKey || event.touches?.length > 1) return
  const height = (intro.end - intro.start) / introLength
  const pos = lenis.animatedScroll
  const inside = pos >= intro.start - 1 && pos < intro.end - 1
  if (event.type === 'touchstart') {
    // Keep the gesture in the same mode through touchend, even across the pin.
    lenis.options.syncTouch = inside
    return
  }
  if (event.type !== 'wheel' || !deltaY || Math.abs(data.deltaX) > Math.abs(deltaY)) return
  const sign = Math.sign(deltaY)
  if (!inside && !(pos <= intro.end + 1 && sign < 0)) return
  const now = performance.now()
  const dt = (now - lastWheel) / 1000
  const reversing = direction !== sign
  const capacity = height * 0.31
  allowance = reversing || dt > 0.21 ? capacity : Math.min(capacity, allowance + height * dt * 0.88)
  direction = sign
  lastWheel = now
  const magnitude = Math.min(Math.abs(deltaY) * 0.56, height * 0.12, allowance)
  allowance -= magnitude
  const pending = lenis.targetScroll - pos
  // Reverse immediately instead of paying off the previous wheel momentum.
  const carry = sign * pending < 0 ? 0 : pending
  data.deltaY = gsap.utils.clamp(-capacity, capacity, carry + sign * magnitude) - pending
  if (!data.deltaY) {
    if (event.cancelable) event.preventDefault()
    return false
  }
}
export const lenis = new Lenis({
  lerp: reduced ? 1 : 0.078,
  smoothWheel: !reduced,
  touchMultiplier: 0.85,
  touchInertiaExponent: 1.16,
  syncTouchLerp: 0.1,
  virtualScroll: shapeGesture,
  stopInertiaOnNavigate: true,
  allowNestedScroll: true,
})
lenis.on('scroll', ScrollTrigger.update)
const tick = (time) => lenis.raf(time * 1000)
gsap.ticker.add(tick)
if (import.meta.hot)
  import.meta.hot.dispose(() => {
    gsap.ticker.remove(tick)
    lenis.destroy()
  })
export function go(y = 0, immediate = false) {
  lenis.resize()
  lenis.scrollTo(y, {
    immediate: immediate || reduced,
    force: true,
    duration: 1.15,
    easing: (t) => t * t * (3 - 2 * t),
  })
}
export { gsap, ScrollTrigger }
