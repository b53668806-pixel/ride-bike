import ScrollExperience from '../three/ScrollExperience'
import ModelsSection from '../sections/ModelsSection'
import Technology from '../sections/Technology'
import Gallery from '../sections/Gallery'
import AboutSection from '../sections/AboutSection'
import MagneticButton from '../components/MagneticButton'
export default function Home({ ready }) {
  return (
    <>
      <ScrollExperience ready={ready} />
      <ModelsSection />
      <Technology />
      <div className="marquee" aria-hidden>
        <div>
          {Array.from({ length: 8 }, (_, i) => (
            <span key={i}>
              RIDECORE <i>✳</i> BORN TO RIDE <i>✳</i>{' '}
            </span>
          ))}
        </div>
      </div>
      <Gallery />
      <AboutSection />
      <section className="banner">
        <h2>Собери свой байк</h2>
        <MagneticButton to="/configurator">В конфигуратор</MagneticButton>
      </section>
    </>
  )
}
