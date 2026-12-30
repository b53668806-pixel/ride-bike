import { useState } from 'react'
import ModelCard from '../components/ModelCard'
import SectionTitle from '../components/SectionTitle'
import { bikes } from '../data/bikes'
export default function Models() {
  const [order, set] = useState('asc')
  return (
    <section className="page catalog">
      <div className="section-head">
        <SectionTitle number="01" caption="RIDECORE" title="Все модели" />
        <select aria-label="Сортировка моделей" value={order} onChange={(e) => set(e.target.value)}>
          <option value="asc">Сначала дешевле</option>
          <option value="desc">Сначала дороже</option>
        </select>
      </div>
      <div className="grid">
        {[...bikes]
          .sort((a, b) => (a.price - b.price) * (order === 'asc' ? 1 : -1))
          .map((b) => (
            <ModelCard key={b.id} bike={b} />
          ))}
      </div>
      <p className="note">
        Цены и характеристики демонстрационные. Для всей линейки использована общая 3D-геометрия.
      </p>
    </section>
  )
}
