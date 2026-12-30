import { ArrowUpRight } from 'lucide-react'
import { projectURL } from '../data/project'
export default function Contacts() {
  return (
    <section className="contacts page">
      <div>
        <span className="label">
          <i className="slashes" />
          RIDECORE / UZ
        </span>
        <h1>
          Контакты<span>.</span>
        </h1>
        <p>Ташкент, Узбекистан</p>
        <div className="address">
          <a href={projectURL + '/issues'} target="_blank" rel="noreferrer">
            Обратная связь <ArrowUpRight />
          </a>
        </div>
        <p className="note">
          RIDECORE — демонстрационный проект. Предложения и сообщения об ошибках принимаем через GitHub
          Issues. Обсуждения открыты для всех.
        </p>
      </div>
      <img src="/images/mx2.webp" alt="Райдер RIDECORE" />
    </section>
  )
}
