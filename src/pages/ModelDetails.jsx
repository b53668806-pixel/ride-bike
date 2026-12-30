import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { bikes, money } from '../data/bikes'
import NotFound from './NotFound'
import MagneticButton from '../components/MagneticButton'
import { gsap, reduced } from '../hooks/scroll'
function Counter({ value }) {
  const ref = useRef()
  useEffect(() => {
    const item = { n: 0 }
    const tween = gsap.to(item, {
      n: value,
      duration: reduced ? 0 : 1.3,
      onUpdate: () => {
        if (ref.current) ref.current.textContent = Math.round(item.n)
      },
    })
    return () => tween.kill()
  }, [value])
  return <b ref={ref}>{value}</b>
}
export default function ModelDetails() {
  const { id } = useParams(),
    b = bikes.find((item) => item.id === id)
  if (!b) return <NotFound />
  const next = bikes[(bikes.indexOf(b) + 1) % bikes.length]
  return (
    <section className="details">
      <div className="product studio">
        <Link to="/models" className="back">
          <ArrowLeft size={17} /> Все модели
        </Link>
        <div>
          <div className="label">
            <i className="slashes" />
            RIDECORE
          </div>
          <h1>{b.name}</h1>
          <p>{b.description}</p>
          <strong>{money(b.price)}</strong>
          <MagneticButton to={'/configurator?model=' + id}>Настроить в 3D</MagneticButton>
        </div>
        <img src={'/images/' + id + '.webp'} alt={'RIDECORE ' + b.name} />
      </div>
      <div className="section specs">
        <h2>Характеристики</h2>
        <dl>
          {[
            ['Объём двигателя', b.cc, 'см³'],
            ['Мощность', b.power, 'л.с.'],
            ['Сухая масса', b.weight, 'кг'],
            ['Высота седла', b.seat, 'мм'],
            ['Колёса', b.wheels, 'дюймов'],
            ['Передачи', b.gears, 'ступ.'],
          ].map(([name, val, unit]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>
                {typeof val === 'number' ? <Counter value={val} /> : val} {unit}
              </dd>
            </div>
          ))}
        </dl>
        <div className="section-head">
          <small className="note">Демонстрационные данные</small>
          <Link to={'/models/' + next.id} className="back">
            {next.name}
            <ArrowRight />
          </Link>
        </div>
      </div>
    </section>
  )
}
