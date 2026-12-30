import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import MagneticButton from './MagneticButton'
import { go, lenis } from '../hooks/scroll'
export const nav = [
  ['/', 'Главная'],
  ['/models', 'Модели'],
  ['/configurator', 'Конфигуратор'],
  ['/about', 'О бренде'],
  ['/contacts', 'Контакты'],
]
export function Logo({ onClick }) {
  return (
    <Link to="/" onClick={onClick} className="logo" aria-label="Ridecore — главная">
      <img alt="" src="/mark.svg" />
      RIDECORE
    </Link>
  )
}
export default function Header() {
  const [open, setOpen] = useState(false),
    [state, setState] = useState('')
  const { pathname } = useLocation()
  useEffect(() => {
    setState('')
    setOpen(false)
    let prev = window.scrollY
    const update = () => {
      let y = window.scrollY
      if (y > 8 && Math.abs(prev - y) < 5) return
      setState(y < 12 ? '' : y > prev && y > 85 ? 'away' : 'solid')
      prev = y
    }
    window.addEventListener('scroll', update)
    return () => window.removeEventListener('scroll', update)
  }, [pathname])
  useEffect(() => {
    if (!open) return
    lenis.stop()
    const close = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', close)
    return () => {
      lenis.start()
      window.removeEventListener('keydown', close)
    }
  }, [open])
  function jump() {
    setOpen(false)
    go(0, true)
  }
  return (
    <>
      <header className={open ? 'solid' : state}>
        <Logo onClick={jump} />
        <nav>
          {nav.map(([to, name]) => (
            <NavLink key={to} to={to} onClick={pathname === to ? jump : undefined}>
              {name}
            </NavLink>
          ))}
        </nav>
        <MagneticButton
          to="/models"
          className="head-btn"
          onClick={pathname === '/models' ? jump : undefined}
        >
          Выбрать модель
        </MagneticButton>
        <button
          className="burger"
          aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </header>
      <AnimatePresence>
        {open && (
          <motion.nav
            className="mobile-nav"
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={{ duration: 0.45, ease: [0.75, 0, 0.2, 1] }}
          >
            {nav.map(([to, name], i) => (
              <NavLink to={to} key={to} onClick={jump}>
                <small>0{i + 1}</small>
                {name}
              </NavLink>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  )
}
