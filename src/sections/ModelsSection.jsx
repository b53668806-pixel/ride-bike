import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import ModelCard from '../components/ModelCard'
import SectionTitle from '../components/SectionTitle'
import { bikes } from '../data/bikes'
import { reduced } from '../hooks/scroll'
export default function ModelsSection() {
  const track = useRef(),
    [edge, setEdge] = useState(-1)
  const move = (d) =>
    track.current.scrollBy({
      left: d * (track.current.children[1].offsetLeft - track.current.children[0].offsetLeft),
      behavior: reduced ? 'instant' : 'smooth',
    })
  return (
    <section className="collection section">
      <div className="section-head">
        <SectionTitle number="01" caption="Линейка" title="Модели" />
        <div className="controls">
          <button
            aria-label="Предыдущая модель"
            className="circle"
            disabled={edge === -1}
            onClick={() => move(-1)}
          >
            <ArrowLeft />
          </button>
          <button
            aria-label="Следующая модель"
            className="circle"
            disabled={edge === 1}
            onClick={() => move(1)}
          >
            <ArrowRight />
          </button>
        </div>
      </div>
      <div
        className="track"
        ref={track}
        onScroll={(e) => {
          const t = e.currentTarget
          setEdge(t.scrollLeft < 3 ? -1 : t.scrollLeft + t.clientWidth >= t.scrollWidth - 4 ? 1 : 0)
        }}
      >
        {bikes.map((b) => (
          <ModelCard key={b.id} bike={b} />
        ))}
      </div>
      <small className="note">Характеристики и цены приведены для демонстрации.</small>
    </section>
  )
}
