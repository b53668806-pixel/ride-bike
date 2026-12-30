import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowDown, ChevronsRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { gsap, reduced, go, bindIntro, introLength } from '../hooks/scroll'
import { bikes, technology } from '../data/bikes'
import MagneticButton from '../components/MagneticButton'
import Viewer from './Viewer'
const stops = [0, 0.212, 0.365, 0.512, 0.685, 0.82, 0.947]
const titles = ['Знакомство', ...technology.map((t) => t.name), 'Разборка', 'Финал']
export default function ScrollExperience({ ready }) {
  const ref = useRef(),
    progress = useRef(reduced ? 1 : 0),
    trigger = useRef()
  const lastScene = useRef(0)
  const [index, set] = useState(0),
    [fallback, setFallback] = useState(false)
  const simple = fallback || reduced
  useLayoutEffect(() => {
    const el = ref.current
    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray('.chapter')
      if (simple) {
        progress.current = 1
        gsap.set('.giant,.hud', { autoAlpha: 0 })
        gsap.set('.hero-copy', { autoAlpha: 1 })
        return
      }
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: () => '+=' + Math.round(innerHeight * introLength),
          pin: true,
          scrub: 0.58,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })
      trigger.current = timeline.scrollTrigger
      const release = bindIntro(trigger.current)
      timeline
        .to(
          progress,
          {
            current: 1,
            duration: 1,
            onUpdate: () => {
              const p = progress.current
              const current = Math.min(6, Math.floor(p / 0.15))
              if (lastScene.current !== current) {
                lastScene.current = current
                set(current)
              }
            },
          },
          0,
        )
        .to('.shade', { autoAlpha: 1, duration: 0.046 }, 0.119)
        .to('.shade', { autoAlpha: 0, duration: 0.04 }, 0.702)
        .to('.giant', { autoAlpha: 0, scale: 1.14, duration: 0.048 }, 0.002)
        .to('.model-stamp', { autoAlpha: 0, y: 30, duration: 0.036 }, 0)
        .to('.scroll-hint', { autoAlpha: 0, duration: 0.022 }, 0.017)
        .to('.hud', { autoAlpha: 0, duration: 0.014 }, 0.966)
        .to('.hero-copy', { autoAlpha: 1, duration: 0.028 }, 0.972)
      panels.forEach((item, i) => {
        const start = i === 0 ? 0.042 : i === 6 ? 0.909 : 0.15 * i + 0.003
        const end = i === 6 ? 0.954 : (i + 1) * 0.15 - 0.025
        timeline
          .fromTo(item, { y: 36, autoAlpha: 0 }, { autoAlpha: 1, y: 0, duration: 0.017 }, start)
          .to(item, { y: -26, autoAlpha: 0, duration: 0.017 }, end)
        if (i > 0 && i < 5)
          timeline.fromTo(
            item.querySelectorAll('li'),
            { opacity: 0, x: -24 },
            { opacity: 1, x: 0, stagger: 0.007, duration: 0.018 },
            start + 0.011,
          )
      })
      return release
    }, ref)
    return () => ctx.revert()
  }, [simple])
  function jump(p) {
    const st = trigger.current
    if (!st) return
    go(st.start + (st.end - st.start) * p, p === 1)
    if (p === 1) {
      st.update()
      st.getTween()?.progress(1)
    }
  }
  return (
    <section
      className={'stage ' + (simple ? 'simple' : '')}
      ref={ref}
      aria-label="Презентация RIDECORE X160"
    >
      <div className="giant" aria-hidden>
        RIDECORE
      </div>
      <Viewer
        config={bikes[2]}
        progress={progress}
        onReady={ready}
        onFail={() => setFallback(true)}
        still={simple}
      />
      <div className="shade" />
      <div className="hud">
        <Link className="model-stamp" to="/models/x160">
          <span className="label">
            <i className="slashes" /> PIT BIKE
          </span>
          <strong>X160</strong>
          <span className="stamp-spec">
            160 см³ <em /> 17 л.с. <em /> 76 кг
          </span>
        </Link>
        <button className="scroll-hint label" onClick={() => jump(0.078)}>
          <span className="mouse" />
          <span>SCROLL TO EXPLORE</span>
          <ArrowDown size={14} />
        </button>
        <button className="skip" onClick={() => jump(1)}>
          Пропустить интро{' '}
          <span>
            <ChevronsRight size={18} />
          </span>
        </button>
        <aside className="rail">
          <b>0{index + 1}</b>
          {stops.map((p, i) => (
            <button
              key={p}
              onClick={() => jump(p)}
              className={index === i ? 'current' : ''}
              aria-current={index === i ? 'step' : undefined}
              aria-label={'Сцена ' + (i + 1) + ' — ' + titles[i]}
            />
          ))}
          <span>07</span>
        </aside>
      </div>
      <div className="chapter slogan">
        BORN TO
        <br />
        RIDE<span>.</span>
      </div>
      {technology.map((tech, i) => (
        <div key={tech.name} className="chapter technical">
          <span className="label">
            <i className="slashes" /> 0{i + 2} / {tech.label}
          </span>
          <strong>{tech.value}</strong>
          <ul>
            {tech.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      ))}
      <div className="chapter explode-title">
        <span className="label">
          <i className="slashes" /> 06 / Конструкция
        </span>
        EXPLODED VIEW
      </div>
      <div className="chapter slogan final">
        UNLEASH
        <br />
        THE POWER<span>.</span>
      </div>
      <div className="hero-copy">
        <div className="label">
          <i className="slashes" />
          RIDECORE / X160
        </div>
        <h1>
          РАЗБУДИ <br />
          СВОЙ
          <br />
          <span>ХАРАКТЕР.</span>
        </h1>
        <MagneticButton to="/models">Выбрать модель</MagneticButton>
        <MagneticButton to="/configurator" className="outline" arrow={false}>
          Конфигуратор
        </MagneticButton>
      </div>
    </section>
  )
}
