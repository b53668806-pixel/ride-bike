import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { gsap, reduced } from '../hooks/scroll'
export default function MagneticButton({ to, children, className = '', arrow = true, ...props }) {
  const Element = to ? Link : 'button'
  function move(e) {
    if (reduced || e.pointerType !== 'mouse') return
    const el = e.currentTarget,
      r = el.getBoundingClientRect()
    gsap.to(el, {
      x: (e.clientX - r.left - r.width / 2) * 0.1,
      y: (e.clientY - r.top - r.height / 2) * 0.17,
      duration: 0.3,
      overwrite: true,
    })
  }
  return (
    <Element
      {...props}
      to={to}
      className={'btn ' + className}
      onPointerMove={move}
      onPointerLeave={(e) => gsap.to(e.currentTarget, { x: 0, y: 0, overwrite: true })}
    >
      {children}
      {arrow && <ArrowUpRight size={19} strokeWidth={2.3} />}
    </Element>
  )
}
