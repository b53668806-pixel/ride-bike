import { configURL, readConfig } from '../data/configLink'
import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Check, RotateCcw, Plus, Minus, Rotate3d, Focus, Bookmark } from 'lucide-react'
import { bikes, defaultConfig, kits, paint, money } from '../data/bikes'
import Viewer from '../three/Viewer'
const storageKey = 'ridecore:configuration:v1'
const fields = [
  ['color', 'Пластик'],
  ['frame', 'Рама'],
  ['rim', 'Обода'],
]
function savedConfig() {
  try {
    const obj = JSON.parse(localStorage.getItem(storageKey))
    if (
      bikes.some((b) => b.id === obj?.id) &&
      Number.isInteger(obj.kit) &&
      kits[obj.kit] &&
      fields.every(([key]) => /^#[0-9a-f]{6}$/i.test(obj[key]))
    )
      return obj
  } catch {
    return null
  }
}
export default function Configurator() {
  const [params] = useSearchParams(),
    controls = useRef()
  const [stored, setStored] = useState(savedConfig)
  const [config, set] = useState(() => readConfig(params, stored))
  async function share() {
    const url = configURL(config)
    try {
      await navigator.clipboard.writeText(url)
      message('Ссылка на сборку скопирована.')
    } catch {
      window.prompt('Скопируйте ссылку на сборку', url)
    }
  }
  const [loaded, setLoaded] = useState(false),
    [failed, setFailed] = useState(false)
  const [status, message] = useState('')
  const bike = bikes.find((b) => b.id === config.id)
  function update(next) {
    set({ ...config, ...next })
    message('')
  }
  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(config))
      setStored(config)
      message('Конфигурация сохранена в этом браузере.')
    } catch {
      message('Браузер не разрешает локальное сохранение.')
    }
  }
  function zoom(factor) {
    controls.current?.zoom(factor)
  }
  return (
    <section className="config">
      <div className="studio preview" data-lenis-prevent>
        <div className="config-title">
          <span className="label">
            <i className="slashes" />
            RIDECORE
          </span>
          <h1>{bike.name}</h1>
        </div>
        <Viewer
          config={config}
          controls={controls}
          onReady={() => setLoaded(true)}
          onFail={() => setFailed(true)}
        />
        {!loaded && <div className="loading-3d label">Загрузка 3D…</div>}
        {failed ? (
          <div className="fallback-note">3D недоступно. Показан базовый вариант модели.</div>
        ) : (
          <div className="viewer-tools">
            <span>
              <Rotate3d size={21} /> Вращайте модель
            </span>
            <div className="controls">
              <button className="circle" aria-label="Отдалить" onClick={() => zoom(1.2)}>
                <Minus size={18} />
              </button>
              <button className="circle" aria-label="Приблизить" onClick={() => zoom(0.8)}>
                <Plus size={18} />
              </button>
              <button
                className="circle"
                aria-label="Вернуть ракурс"
                onClick={() => controls.current?.reset()}
              >
                <Focus size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
      <div className="options" data-lenis-prevent>
        <div className="option-head">
          <h2>Конфигуратор</h2>
          <button
            title="Сбросить настройки"
            aria-label="Сбросить настройки"
            onClick={() => {
              update(defaultConfig(bike))
              controls.current?.reset()
            }}
          >
            <RotateCcw size={18} />
          </button>
        </div>
        <select
          value={bike.id}
          aria-label="Модель"
          onChange={(e) => update(defaultConfig(bikes.find((b) => b.id === e.target.value)))}
        >
          {bikes.map((b) => (
            <option value={b.id} key={b.id}>
              RIDECORE {b.name}
            </option>
          ))}
        </select>
        {fields.map(([key, label]) => (
          <div className="finish" key={key}>
            <div>
              {label}
              <small>{paint.find(([color]) => color === config[key])?.[1] || 'Заводской'}</small>
            </div>
            <div className="colors">
              {paint.map(([hex, name]) => (
                <button
                  style={{ background: hex }}
                  title={name}
                  aria-label={label + ' — ' + name}
                  aria-pressed={config[key] === hex}
                  key={hex}
                  onClick={() => update({ [key]: hex })}
                >
                  {config[key] === hex && (
                    <Check color={['#a6a6a6', '#e8ebed'].includes(hex) ? 'black' : 'white'} size={16} />
                  )}
                </button>
              ))}
            </div>
          </div>
        ))}
        <div className="kits">
          Комплектация
          {kits.map((kit, i) => (
            <button key={kit.name} aria-pressed={config.kit === i} onClick={() => update({ kit: i })}>
              <span>{kit.name}</span>
              <small>{kit.cost ? ' + ' + money(kit.cost) : 'Включено'}</small>
            </button>
          ))}
          <small>{kits[config.kit].info}</small>
        </div>
        <div className="total">
          <small>Демонстрационная цена</small>
          <strong aria-live="polite">{money(bike.price + kits[config.kit].cost)}</strong>
        </div>
        <button className="btn" onClick={save}>
          Сохранить конфигурацию <Bookmark size={17} />
        </button>
        <button className="restore" onClick={share}>
          Скопировать ссылку на сборку
        </button>
        {status && <p role="status">{status}</p>}
        {stored && (
          <button
            className="restore"
            onClick={() => {
              update(stored)
              message('Загружена сохранённая конфигурация.')
            }}
          >
            Загрузить сохранённую · {stored.id.toUpperCase()}
          </button>
        )}
      </div>
    </section>
  )
}
