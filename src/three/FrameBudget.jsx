import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'

// Measure during actual movement, never lower resolution for idle pauses or tab switches.
export default function FrameBudget({ progress, onLimit }) {
  const stats = useRef({ last: 0, samples: 0, slow: 0 })
  useFrame((_, delta) => {
    const stat = stats.current
    const distance = Math.abs(progress.current - stat.last)
    stat.last = progress.current
    if (distance < 0.00001 || delta > 0.2 || delta <= 0) return
    stat.samples++
    if (delta > 0.025) stat.slow++
    if (stat.samples === 42) {
      if (stat.slow > 19) onLimit((dpr) => Math.max(0.9, dpr - 0.2))
      stat.samples = stat.slow = 0
    }
  })
  return null
}
