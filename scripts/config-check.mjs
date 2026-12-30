import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
fs.mkdirSync('output/playwright', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  for (const width of [1007, 390]) {
    const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 582 } })
    const errors = []
    page.on('pageerror', (e) => {
      console.log(e.message)
      errors.push(e.message)
    })
    page.on('console', (m) => {
      if (m.type() === 'error') console.log(m.text().slice(0, 180))
    })
    await page.goto((process.argv[2] || 'http://localhost:5173') + '/configurator')
    const viewer = page.locator('canvas')
    await viewer.waitFor({ timeout: 16000 })
    await page.locator('.loading-3d').waitFor({ state: 'hidden' })
    const view = async () => {
      await page.waitForTimeout(450)
      return viewer.screenshot()
    }
    const first = await view()
    await page.getByLabel('Рама — Синий').click()
    const second = await view()
    assert.ok(!first.equals(second), 'frame')
    await page.getByLabel('Обода — Белый').click()
    const third = await view()
    assert.ok(!third.equals(second), 'rims')
    await page.getByLabel('Пластик — Красный').click()
    await page.locator('.kits button').last().click()
    await page.locator('.options .btn').click()
    await page.reload()
    await page.getByLabel('Пластик — Красный').waitFor()
    assert.equal(await page.getByLabel('Пластик — Красный').getAttribute('aria-pressed'), 'true')
    await page.locator('.loading-3d').waitFor({ state: 'hidden' })
    await view()
    await page.screenshot({ path: 'output/playwright/config' + width + '.png' })
    const a = await view()
    await page.mouse.move(width * 0.32, 200)
    await page.mouse.down()
    await page.mouse.move(width * 0.58, 195, { steps: 10 })
    await page.mouse.up()
    const b = await view()
    assert.ok(!a.equals(b), 'drag')
    await page.mouse.wheel(0, -150)
    assert.ok(!(await view()).equals(b), 'zoom')
    await page.getByLabel('Сбросить настройки').click()
    assert.equal(await page.getByLabel('Рама — Синий').getAttribute('aria-pressed'), 'false')
    assert.equal(errors.length, 0)
    console.log('Passed', width)
    await page.close()
  }
} finally {
  await browser.close()
}
