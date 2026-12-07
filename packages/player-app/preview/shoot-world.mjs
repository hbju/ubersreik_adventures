/**
 * Screenshot the map / reputation / calendar screens of the preview app.
 *   node preview/shoot-world.mjs <outDir> [shotName ...]
 * Needs the preview server running (npm run preview:ui).
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const base = process.env.PREVIEW_URL ?? 'http://localhost:5199'
const [outDir = 'shots', ...only] = process.argv.slice(2)
fs.mkdirSync(outDir, { recursive: true })

const nav = async (page, label) => {
  await page.locator('.app-nav button').filter({ hasText: label }).first().click()
  await page.waitForTimeout(400)
}
const openMap = (page) => nav(page, /Map|Carte/i)

const shots = [
  { name: 'map', act: openMap },
  {
    name: 'map-pin', act: async (page) => {
      await openMap(page)
      const pin = page.locator('[class*="_pin_"]:not([class*="hidden"])').first()
      await pin.click({ force: true })
    },
  },
  {
    name: 'map-list-entry', act: async (page) => {
      await openMap(page)
      await page.locator('[class*="locationItem"]').nth(2).click()
    },
  },
  {
    name: 'map-filter', act: async (page) => {
      await openMap(page)
      await page.locator('[class*="tagCheckbox"]').first().click()
      await page.locator('[class*="searchInput"]').fill('a')
    },
  },
  {
    name: 'map-overlay', act: async (page) => {
      await openMap(page)
      await page.locator('[class*="territoryToggle"]').click()
    },
  },
  {
    name: 'map-context', act: async (page) => {
      await openMap(page)
      await page.mouse.click(700, 450, { button: 'right' })
    },
  },
  {
    name: 'map-pin-modal', act: async (page) => {
      await openMap(page)
      await page.mouse.click(700, 450, { button: 'right' })
      await page.locator('[class*="contextMenuItem"]').first().click()
      await page.locator('[class*="pinInput"]').fill('Meet the fence here')
    },
  },
  {
    name: 'map-user-pin', act: async (page) => {
      await openMap(page)
      await page.mouse.click(700, 450, { button: 'right' })
      await page.locator('[class*="contextMenuItem"]').first().click()
      await page.locator('[class*="pinInput"]').fill('Meet the fence here')
      await page.locator('[class*="confirmButton"]').click()
      await page.waitForTimeout(300)
      const pin = page.locator('[class*="userPin"]').first()
      if (await pin.count()) await pin.hover({ force: true })
    },
  },
  { name: 'reputation', act: (page) => nav(page, /Reputation|Réputation/i) },
  {
    name: 'reputation-bottom', act: async (page) => {
      await nav(page, /Reputation|Réputation/i)
      await page.evaluate(() => {
        for (const el of document.querySelectorAll('[class*="ReputationDisplay"], [class*="_content_"], [class*="_container_"]')) el.scrollTop = 1e6
      })
    },
  },
  { name: 'calendar', act: (page) => nav(page, /Calendar|Calendrier/i) },
  {
    name: 'calendar-day', act: async (page) => {
      await nav(page, /Calendar|Calendrier/i)
      const withEvent = page.locator('[class*="activeCell"]:has([class*="eventDot"])').first()
      if (await withEvent.count()) await withEvent.click()
      else await page.locator('[class*="activeCell"]').nth(10).click()
      await page.locator('textarea').fill('Ask Heske about the missing barge.')
      await page.locator('[class*="saveNoteButton"]').click()
      await page.locator('textarea').fill('Second note in progress')
    },
  },
]

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } })
page.on('pageerror', (e) => console.log('  [pageerror]', e.message.split('\n')[0]))
page.on('dialog', (d) => d.dismiss())
const query = process.env.PREVIEW_QUERY ?? ''
for (const shot of shots) {
  if (only.length && !only.includes(shot.name)) continue
  try {
    await page.goto(base + '/' + query, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    if (shot.act) await shot.act(page)
    await page.waitForTimeout(600)
    await page.screenshot({ path: path.join(outDir, shot.name + '.png') })
    console.log('ok  ', shot.name)
  } catch (e) {
    console.log('FAIL', shot.name, String(e.message).split('\n')[0])
  }
}
await browser.close()
