import { chromium } from 'playwright'
import sharp from 'sharp'
import assert from 'node:assert/strict'
import fs from 'node:fs'
fs.mkdirSync('output/playwright', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, hasTouch: true })
const errors = []
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
  if (m.type() === 'warning') console.log(m.text())
})
page.on('pageerror', (e) => errors.push(e.message))
const wait = (ms) => page.waitForTimeout(ms)
const read = () => page.evaluate(() => [scrollY, document.querySelector('.rail b')?.textContent])
const snap = async (id) => {
  let buf = await page.screenshot()
  await sharp(buf)
    .resize(820)
    .png()
    .toFile('output/playwright/check-' + id + '.png')
}
try {
  await page.goto('http://localhost:5173/')
  await page.waitForSelector('.loader', { state: 'detached' })
  await page.mouse.move(430, 450)
  await page.mouse.wheel(0, 120)
  await wait(1200)
  console.log('single', await read())
  await page.mouse.wheel(0, 4500)
  await wait(1100)
  console.log('large delta', await read())
  let before = (await read())[0]
  await Promise.all(Array.from({ length: 16 }, () => page.mouse.wheel(0, 800)))
  await wait(1250)
  let after = (await read())[0]
  console.log('16 burst', after - before, await read())
  assert.ok(after - before < 768, 'Fast wheel input should stay in one chapter')
  await snap('burst')
  await page.mouse.wheel(0, -3500)
  await wait(1100)
  console.log('reversed', await read())
  assert.ok((await read())[0] < after)
  await page.locator('.rail button').nth(1).click()
  await wait(2100)
  await snap('engine')
  console.log('chapter', await read())
  await page.locator('.skip').click()
  await wait(1100)
  await snap('end')
  console.log('skip', await read())
  assert.equal((await read())[1], '07')
  await page.mouse.wheel(0, 600)
  await wait(1400)
  console.log('after intro', await read())
  await page.setViewportSize({ width: 390, height: 844 })
  await wait(1000)
  await page.evaluate(() => window.scrollTo(0, 0))
  await wait(1700)
  console.log('before fling', await read())
  const cd = await page.context().newCDPSession(page)
  async function touch(type, y) {
    await cd.send('Input.dispatchTouchEvent', { type, touchPoints: y ? [{ x: 183, y }] : [] })
  }
  await touch('touchStart', 748)
  for (let y = 730; y > 50; y -= 39) await touch('touchMove', y)
  await touch('touchEnd')
  await wait(1500)
  console.log('fling', await read())
  await snap('fling')
  assert.ok((await read())[0] < 1000)
  console.log('errors', errors)
  assert.equal(errors.length, 0)
} finally {
  await browser.close()
}
