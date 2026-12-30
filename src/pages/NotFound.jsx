import MagneticButton from '../components/MagneticButton'
export default function NotFound() {
  return (
    <section className="notfound photo-page">
      <div>
        <span className="label">
          <i className="slashes" /> Вне трассы
        </span>
        <h1>404</h1>
        <p>Здесь трасса обрывается. Вернёмся к старту?</p>
        <MagneticButton to="/">На главную</MagneticButton>
      </div>
    </section>
  )
}
