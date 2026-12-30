import { bikes, defaultConfig, paint, kits } from './bikes'
export function readConfig(params, stored) {
  if (!params.has('model') && stored) return stored
  const config = defaultConfig(bikes.find((b) => b.id === params.get('model')) || bikes[2])
  for (const key of ['color', 'frame', 'rim']) {
    const color = '#' + params.get(key)
    if (paint.some(([hex]) => hex === color)) config[key] = color
  }
  const kit = Number(params.get('kit'))
  if (Number.isInteger(kit) && kits[kit]) config.kit = kit
  return config
}
export function configURL({ id, color, frame, rim, kit }) {
  const url = new URL('/configurator', window.location.origin)
  url.search = new URLSearchParams({
    model: id,
    color: color.slice(1),
    frame: frame.slice(1),
    rim: rim.slice(1),
    kit,
  })
  return url.href
}
