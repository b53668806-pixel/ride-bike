import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { lenis } from '../hooks/scroll'
export default function Preloader({ ready, done }) {
  const [pct, set] = useState(0),
    [target, setTarget] = useState(6)
  useEffect(() => {
    lenis.stop()
    const assets = { '/models/ridecore.glb': 40, '/textures/studio.hdr': 29, '/images/studio.webp': 10 }
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const key = new URL(entry.name).pathname,
          weight = assets[key]
        if (weight) {
          delete assets[key]
          setTarget((n) => n + weight)
        }
      }
    })
    observer.observe({ type: 'resource', buffered: true })
    document.fonts.ready.then(() => setTarget((n) => n + 9))
    return () => {
      observer.disconnect()
      lenis.start()
    }
  }, [])
  useEffect(() => {
    const end = ready ? 100 : target
    const id = setInterval(
      () => set((p) => Math.min(end, p + Math.max(1, Math.ceil((end - p) * 0.15)))),
      22,
    )
    return () => clearInterval(id)
  }, [target, ready])
  useEffect(() => {
    if (pct === 100) {
      const t = setTimeout(done, 140)
      return () => clearTimeout(t)
    }
  }, [pct, done])
  return (
    <motion.div
      exit={{ clipPath: 'inset(0 0 100% 0)' }}
      transition={{ duration: 0.64, ease: [0.76, 0, 0.24, 1] }}
      className="loader"
    >
      <div>
        {[...'RIDECORE'].map((c, i) => (
          <motion.span
            initial={{ y: '115%' }}
            animate={{ y: 0 }}
            transition={{ delay: i * 0.046, duration: 0.51 }}
            key={i}
          >
            {c}
          </motion.span>
        ))}
      </div>
      <div className="loading label">
        LOADING EXPERIENCE <b>{pct}%</b>
        <i style={{ width: pct + '%' }} />
      </div>
    </motion.div>
  )
}
