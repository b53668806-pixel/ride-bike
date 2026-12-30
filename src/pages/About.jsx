import MagneticButton from '../components/MagneticButton'
import SectionTitle from '../components/SectionTitle'
export default function About() {
  return (
    <>
      <section className="photo-page about">
        <div>
          <span className="label">
            <i className="slashes" />О бренде
          </span>
          <h1>
            BORN TO
            <br />
            RIDE<span>.</span>
          </h1>
        </div>
      </section>
      <section className="story section">
        <div>
          <SectionTitle number="01" caption="История RIDECORE" title="Из мастерской на трассу" />
          <p>
            Всё началось с гаража на окраине Ташкента. По выходным мы встречались на грунтовой трассе за
            городом, а вечерами обсуждали, как сделать байк легче и отзывчивее.
          </p>
          <p>
            Первую раму мы собрали для себя. Потом сделали ещё две для друзей. Из этих прототипов выросла
            серия X — пять моделей от лёгкого X125 до PRO 250.
          </p>
        </div>
        <img loading="lazy" src="/images/mx3.webp" alt="Работа над двигателем в мастерской" />
      </section>
      <section className="story section">
        <img loading="lazy" src="/images/mx1.webp" alt="Прыжок на закате" />
        <div>
          <SectionTitle number="02" caption="Наш подход" title="Проверка грунтом" />
          <p>
            На трассе сразу слышно, как работает двигатель в подъём, и чувствуется каждый миллиметр хода
            вилки. Поэтому настройка нового байка у нас всегда заканчивается выездом.
          </p>
          <MagneticButton to="/models">Смотреть модели</MagneticButton>
        </div>
      </section>
    </>
  )
}
