import SectionTitle from '../components/SectionTitle'
import MagneticButton from '../components/MagneticButton'
import { motion } from 'framer-motion'
export default function AboutSection() {
  return (
    <section className="story section">
      <motion.img
        initial={{ clipPath: 'inset(0 100% 0 0)' }}
        whileInView={{ clipPath: 'inset(0)' }}
        transition={{ duration: 0.85 }}
        viewport={{ once: true }}
        src="/images/mx2.webp"
        alt="Райдер перед стартом"
        loading="lazy"
      />
      <div>
        <SectionTitle number="04" caption="О бренде" title="Люди трассы" />
        <p>
          RIDECORE начался с маленькой мастерской в Ташкенте. После тренировок мы разбирали байки, меняли
          настройки и снова выезжали на грунт. Так появилась серия X.
        </p>
        <MagneticButton to="/about" className="outline">
          Наша история
        </MagneticButton>
      </div>
    </section>
  )
}
