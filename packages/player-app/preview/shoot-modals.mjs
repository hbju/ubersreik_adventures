/**
 * Screenshot the modals, prompts and chat of the preview app.
 *   node preview/shoot-modals.mjs <outDir> [shotName ...]
 * Needs the preview server running (npm run preview:ui).
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const base = process.env.PREVIEW_URL ?? 'http://localhost:5199'
const [outDir = 'shots', ...only] = process.argv.slice(2)
fs.mkdirSync(outDir, { recursive: true })

const btn = (page, label) => page.locator('button').filter({ hasText: label }).first()
const click = (label) => async (page) => { await btn(page, label).click({ timeout: 5000 }) }
const seq = (...steps) => async (page) => {
  for (const s of steps) { await s(page); await page.waitForTimeout(250) }
}
const key = (k) => async (page) => { await page.keyboard.press(k) }
const css = (sel) => async (page) => { await page.locator(sel).first().click({ timeout: 5000 }) }
const hover = (sel) => async (page) => { await page.locator(sel).first().hover({ timeout: 5000 }); await page.waitForTimeout(500) }

const card = (label, nth = 0) => async (page) => {
  await page.locator('[class*="optionCard"]').filter({ hasText: label }).nth(nth).click({ timeout: 5000 })
}
const toAttributes = [click(/Create Character/i), card(/^Human/), card(/Select Manually/), card(/./, 0)]
const toFate = [...toAttributes, card(/Roll All/), click(/Confirm Attributes/)]
const toSpeciesSkills = [...toFate, click(/^\+$/), click(/^\+$/), click(/^\+$/), click(/Continue/)]
const pick = (n, from) => Array.from({ length: n }, (_, i) => card(/./, from + i))

const H = 'modals-harness.html?show='

const shots = [
  { name: 'roll', query: '', act: css('.char-total') },
  { name: 'roll-result', query: '', act: seq(css('.char-total'), click(/Roll d100/)) },
  { name: 'quick-roll', query: '', act: key('d') },
  { name: 'opposed', query: '?opposed=1' },
  { name: 'opposed-result', query: '?opposed=1', act: click(/Roll d100/) },
  { name: 'chat', query: '?chat=1', act: click(/Chat/i) },
  { name: 'wizard', query: '?nochar=1', act: click(/Create Character/i) },
  { name: 'wizard-career', query: '?nochar=1', act: seq(click(/Create Character/i), css('[class*="optionCard"]:nth-child(2)')) },
  { name: 'wizard-attr-roll', query: '?nochar=1', act: seq(...toAttributes, card(/Roll All/)) },
  { name: 'wizard-attr-assign', query: '?nochar=1', act: seq(...toAttributes, card(/Roll & Assign/), css('[class*="rollChip"]')) },
  { name: 'wizard-attr-buy', query: '?nochar=1', act: seq(...toAttributes, card(/Point Buy/)) },
  { name: 'wizard-fate', query: '?nochar=1', act: seq(...toFate, click(/^\+$/)) },
  { name: 'wizard-species-skills', query: '?nochar=1', act: seq(...toSpeciesSkills, ...pick(3, 0)) },
  { name: 'shop', query: '', act: seq(click(/Inventory|Inventaire/i), click(/Visit Shop|Boutique/i)) },
  { name: 'talents', query: '', act: seq(click(/Advance Character/i), click(/Buy Talents/i)) },
  { name: 'shortcuts', query: '', act: key('Shift+M') },
  { name: 'update', query: '', act: click(/Check update/i) },
  // Components the app cannot reach in the preview: see modals-harness.tsx
  { name: 'h-critical', query: H + 'critical' },
  { name: 'h-critical-missing', query: H + 'critical-missing' },
  { name: 'h-fumble', query: H + 'fumble' },
  { name: 'h-condition', query: H + 'condition' },
  { name: 'h-condition-result', query: H + 'condition', act: seq(click(/^Roll /), click(/Fortune/)) },
  { name: 'h-condition-fail', query: H + 'condition&rnd=0.9', act: click(/^Roll /) },
  { name: 'h-shop', query: H + 'shop' },
  { name: 'h-career', query: H + 'career', act: css('[class*="option_"]') },
  { name: 'h-test', query: H + 'test' },
  { name: 'h-roll', query: H + 'roll' },
  { name: 'h-roll-critical', query: H + 'roll&rnd=0.105', act: click(/Roll d100/) },
  { name: 'h-roll-fumble', query: H + 'roll&rnd=0.985', act: click(/Roll d100/) },
  { name: 'h-log', query: H + 'log' },
  { name: 'h-chat', query: H + 'chat' },
  { name: 'h-shortcuts-settings', query: H + 'shortcuts-settings' },
  { name: 'h-tooltip', query: H + 'tooltip', act: hover('#tip-quality span span') },
  { name: 'h-tooltip-plain', query: H + 'tooltip', act: hover('#tip-plain span') },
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
