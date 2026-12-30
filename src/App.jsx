import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, MotionConfig, motion, useScroll } from 'framer-motion'
import Header from './components/Header'
import Footer from './components/Footer'
import CustomCursor from './components/CustomCursor'
import Preloader from './components/Preloader'
import PageTransition from './components/PageTransition'
import Home from './pages/Home'
import { reduced, ScrollTrigger } from './hooks/scroll'
const Models = lazy(() => import('./pages/Models'))
const Details = lazy(() => import('./pages/ModelDetails'))
const Configurator = lazy(() => import('./pages/Configurator'))
const About = lazy(() => import('./pages/About'))
const Contacts = lazy(() => import('./pages/Contacts'))
const NotFound = lazy(() => import('./pages/NotFound'))
const titles = {
  models: 'Модели',
  configurator: 'Конфигуратор',
  about: 'О бренде',
  contacts: 'Контакты',
  '': 'Питбайки',
}
export default function App() {
  const location = useLocation()
  const [loading, setLoading] = useState(location.pathname === '/' && !reduced)
  const [ready, setReady] = useState(false)
  const signal = useCallback(() => setReady(true), [])
  const done = useCallback(() => setLoading(false), [])
  const { scrollYProgress } = useScroll()
  useEffect(() => {
    if (location.pathname !== '/') setLoading(false)
    document.title = 'RIDECORE — ' + (titles[location.pathname.split('/')[1]] || '404')
  }, [location.pathname])
  useEffect(() => {
    if (loading) return
    document.fonts.ready.then(() => ScrollTrigger.refresh())
  }, [loading])
  return (
    <MotionConfig reducedMotion="user">
      <Header />
      <motion.div className="progress" style={{ scaleX: scrollYProgress }} />
      <AnimatePresence mode="wait">
        <PageTransition key={location.pathname}>
          <Suspense fallback={<div className="page" />}>
            <Routes location={location}>
              <Route path="/" element={<Home ready={signal} />} />
              <Route path="/models" element={<Models />} />
              <Route path="/models/:id" element={<Details />} />
              <Route path="/configurator" element={<Configurator />} />
              <Route path="/about" element={<About />} />
              <Route path="/contacts" element={<Contacts />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            {location.pathname !== '/configurator' && <Footer />}
          </Suspense>
        </PageTransition>
      </AnimatePresence>
      <CustomCursor />
      <AnimatePresence>{loading && <Preloader ready={ready} done={done} />}</AnimatePresence>
    </MotionConfig>
  )
}
