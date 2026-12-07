/**
 * Screenshot the preview app's main screens.
 *   node preview/shoot.mjs <outDir> [shotName ...]
 * Needs the preview server running (npm run preview:ui).
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const base = process.env.PREVIEW_URL ?? 'http://localhost:5199'
const [outDir = 'shots', ...only] = process.argv.slice(2)
fs.mkdirSync(outDir, { recursive: true })

const nav = (label) => async (page) => {
  await page.locator('.app-nav__item').filter({ hasText: label }).first().click()
}
const tab = (label) => async (page) => {
  await page.locator('button').filter({ hasText: label }).first().click()
}

const shots = [
  { name: 'login', query: '?login=1' },
  { name: 'waiting', query: '?nochar=1' },
  { name: 'character', query: '' },
  { name: 'character-combat', query: '?combat=1', act: tab(/^(Combat|⚔️? ?Combat)/i) },
  { name: 'character-inventory', query: '', act: tab(/Inventory|Inventaire/i) },
  { name: 'character-notes', query: '', act: tab(/^.{0,3}Notes/i) },
  { name: 'notebook', query: '', act: nav(/Notebook|Carnet/i) },
  { name: 'map', query: '', act: nav(/Map|Carte/i) },
  { name: 'journal', query: '', act: nav(/Journal/i) },
  { name: 'quests', query: '', act: nav(/Quests|Quêtes/i) },
  { name: 'reputation', query: '', act: nav(/Reputation|Réputation/i) },
  { name: 'calendar', query: '', act: nav(/Calendar|Calendrier/i) },
  { name: 'chat', query: '?chat=1&combat=1', act: async (page) => { await page.locator('.app-nav__item', { hasText: 'Chat' }).click() } },
  { name: 'opposed', query: '?opposed=1' },
]

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } })
page.on('pageerror', (e) => console.log('  [pageerror]', e.message.split('\n')[0]))
for (const shot of shots) {
  if (only.length && !only.includes(shot.name)) continue
  try {
    await page.goto(base + '/' + shot.query, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    if (shot.act) await shot.act(page)
    await page.waitForTimeout(500)
    await page.screenshot({ path: path.join(outDir, shot.name + '.png') })
    console.log('ok  ', shot.name)
  } catch (e) {
    console.log('FAIL', shot.name, String(e.message).split('\n')[0])
  }
}
await browser.close()
