import { useState } from 'react'
import { ArrowUpRight, Copy, Check } from 'lucide-react'
import { email } from '../components/Footer'
export default function Contacts() {
  const [copied, setCopied] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      window.prompt('Скопируйте адрес', email)
    }
  }
  return (
    <section className="contacts page">
      <div>
        <span className="label">
          <i className="slashes" /> RIDECORE / UZ
        </span>
        <h1>
          Контакты<span>.</span>
        </h1>
        <p>Ташкент, Узбекистан</p>
        <div className="address">
          <a href={'mailto:' + email}>
            {email} <ArrowUpRight />
          </a>
          <button aria-label="Скопировать адрес" onClick={copy}>
            {copied ? <Check /> : <Copy />}
          </button>
        </div>
        <p className="note">
          Демонстрационный адрес. Письмо откроется в вашей почтовой программе. Этот домен не принимает
          сообщения.
        </p>
      </div>
      <img src="/images/mx2.webp" alt="Райдер RIDECORE" />
    </section>
  )
}
