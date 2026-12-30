import { Link } from 'react-router-dom'
import { ArrowUp, ArrowUpRight } from 'lucide-react'
import { nav } from './Header'
import { go } from '../hooks/scroll'
import { projectURL } from '../data/project'
export default function Footer() {
  const url = encodeURIComponent(window.location.href)
  return (
    <footer>
      <div className="footer-links">
        <nav>
          {nav.map(([to, name]) => (
            <Link key={to} to={to} onClick={() => go(0, true)}>
              {name}
            </Link>
          ))}
        </nav>
        <div>
          <span className="label">Контакты</span>
          <a href={projectURL + '/issues'} target="_blank" rel="noreferrer">
            Обратная связь
            <ArrowUpRight size={15} />
          </a>
          <span>Ташкент, Узбекистан</span>
        </div>
        <div>
          <span className="label">Поделиться</span>
          <a href={'https://t.me/share/url?url=' + url} target="_blank" rel="noreferrer">
            Telegram <ArrowUpRight size={15} />
          </a>
          <a href={'https://vk.com/share.php?url=' + url} target="_blank" rel="noreferrer">
            ВКонтакте <ArrowUpRight size={15} />
          </a>
        </div>
        <button className="circle" aria-label="Наверх" onClick={() => go()}>
          <ArrowUp />
        </button>
      </div>
      <Link className="footer-logo" to="/" onClick={() => go(0, true)}>
        RIDECORE
      </Link>
      <div className="legal">
        © 2026 RIDECORE <span>Демонстрационный проект</span>
      </div>
    </footer>
  )
}
