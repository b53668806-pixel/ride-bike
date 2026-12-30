import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { money } from '../data/bikes'
export default function ModelCard({ bike: b }) {
  return (
    <Link to={'/models/' + b.id} className="model-card">
      <div className="card-name">
        <span className="label">
          <i className="slashes" />
          RIDECORE
        </span>
        <h3>{b.name}</h3>
      </div>
      <img loading="lazy" src={'/images/' + b.id + '.webp'} alt={'Питбайк ' + b.name} />
      <div className="stats">
        <span>{b.cc} см³</span>
        <span>{b.power} л.с.</span>
        <span>{b.weight} кг</span>
      </div>
      <div className="card-bottom">
        <b>{money(b.price)}</b>
        <span>
          Подробнее <ArrowUpRight size={18} />
        </span>
      </div>
    </Link>
  )
}
