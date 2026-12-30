import { motion } from 'framer-motion'
import { useLayoutEffect } from 'react'
import { go, ScrollTrigger } from '../hooks/scroll'
export default function PageTransition({ children }) {
  useLayoutEffect(() => {
    go(0, true)
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => cancelAnimationFrame(raf)
  }, [])
  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.26 }}
    >
      {children}
    </motion.main>
  )
}
