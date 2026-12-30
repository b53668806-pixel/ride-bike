import { useRef, useState, useEffect } from 'react'
import { ArrowLeft, ArrowRight, Maximize2, X } from 'lucide-react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { lenis, reduced } from '../hooks/scroll'
const names = ['В повороте', 'Над трассой', 'Перед стартом', 'В мастерской']
export default function Gallery() {
  const [i, set] = useState(0),
    dialog = useRef(),
    section = useRef()
  const { scrollYProgress } = useScroll({ target: section, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-7%', '7%'])
  function step(d) {
    set((n) => (n + d + 4) % 4)
  }
  useEffect(
    () => () => {
      lenis.start()
    },
    [],
  )
  const controls = (
    <div className="controls">
      <button aria-label="Предыдущий кадр" className="circle" onClick={() => step(-1)}>
        <ArrowLeft />
      </button>
      <button aria-label="Следующий кадр" className="circle" onClick={() => step(1)}>
        <ArrowRight />
      </button>
    </div>
  )
  return (
    <section ref={section} className="gallery">
      <motion.div style={{ y: reduced ? 0 : y }} className="parallax">
        <motion.img
          key={i}
          initial={{ opacity: 0.2, scale: 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65 }}
          loading="lazy"
          src={'/images/mx' + i + '.webp'}
          alt={names[i]}
        />
      </motion.div>
      <span className="label">
        <i className="slashes" />
        03 / Галерея
      </span>
      <button
        aria-label="Увеличить"
        className="circle expand"
        onClick={() => {
          dialog.current.showModal()
          lenis.stop()
        }}
      >
        <Maximize2 size={20} />
      </button>
      <div>
        <span className="label">0{i + 1} / 04</span>
        <h2>{names[i]}</h2>
      </div>
      {controls}
      <dialog
        ref={dialog}
        onClose={() => lenis.start()}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') step(1)
          if (e.key === 'ArrowLeft') step(-1)
        }}
      >
        <button aria-label="Закрыть" className="circle close" onClick={() => dialog.current.close()}>
          <X />
        </button>
        <img src={'/images/mx' + i + '.webp'} loading="lazy" alt={names[i]} />
        {controls}
      </dialog>
    </section>
  )
}
