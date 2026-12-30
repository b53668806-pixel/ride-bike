import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Minus } from 'lucide-react'
import SectionTitle from '../components/SectionTitle'
import { technology } from '../data/bikes'
export default function Technology() {
  const [idx, set] = useState(0)
  const [open, expand] = useState(true)
  return (
    <section className="technology section">
      <div>
        <SectionTitle number="02" caption="Внутри X160" title="Технологии" />
        <div className="tabs">
          {technology.map((tech, i) => (
            <div key={tech.name}>
              <button
                onClick={() => {
                  expand(i !== idx || !open)
                  set(i)
                }}
                aria-expanded={open && idx === i}
              >
                <span>0{i + 1}</span>
                {tech.name}
                {open && idx === i ? <Minus /> : <Plus />}
              </button>
              <AnimatePresence>
                {open && i === idx && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    style={{ overflow: 'hidden' }}
                  >
                    <p>{tech.text}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
      <div className="cutaway">
        <motion.img
          loading="lazy"
          key={idx}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.58 }}
          src={'/images/tech' + idx + '.webp'}
          alt={technology[idx].name}
        />
        <span>{technology[idx].value}</span>
      </div>
    </section>
  )
}
