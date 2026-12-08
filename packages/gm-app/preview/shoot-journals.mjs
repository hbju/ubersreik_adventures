/**
 * Screenshot the journals / calendar / users / map-selector group.
 *   node preview/shoot-journals.mjs [shotName ...]
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const base = process.env.PREVIEW_URL ?? 'http://localhost:5198'
const outDir = process.env.OUT_DIR ?? 'C:/Users/milou/AppData/Local/Temp/claude/s/208408017923/scratchpad/gm-journals'
const only = process.argv.slice(2)
fs.mkdirSync(outDir, { recursive: true })

const menu = (menuLabel, itemLabel) => async (page) => {
  await page.locator('[class*="categoryButton"]').filter({ hasText: menuLabel }).click()
  await page.locator('[class*="dropUpMenuItem"]').filter({ hasText: itemLabel }).first().click()
  await page.waitForTimeout(400)
}
const openJournal = menu(/Journal/, /^.{0,3}Journal/)
const openQuests = menu(/Journal/, /Quests|Quêtes/)
const openCalendar = menu(/Journal/, /Calend/)
const openUsers = menu(/Session/, /Users|Utilisateurs|Joueurs/)
const openMaps = async (page) => { await page.locator('.gm-map__name').click(); await page.waitForTimeout(400) }

const shots = [
  { name: 'users', act: openUsers },
  { name: 'users-filled', act: async (p) => {
      await openUsers(p)
      await p.locator('input[placeholder="Enter username"]').fill('Gunther')
      await p.locator('input[placeholder="Enter password"]').fill('secret')
      await p.locator('[class*="togglePassword"]').click()
      await p.locator('[class*="userCard"]').first().hover()
  } },
  { name: 'journal', act: openJournal },
  { name: 'journal-entry', act: async (p) => { await openJournal(p); await p.locator('[class*="entryItem"]').first().click() } },
  { name: 'journal-entry-image', act: async (p) => {
      await openJournal(p)
      const items = p.locator('[class*="entryItem"]')
      const n = await items.count()
      for (let i = 0; i < n; i++) {
        await items.nth(i).click()
        if (await p.locator('[class*="previewImage"]').count()) break
      }
      await p.locator('[class*="JournalManager"][class*="page"]').first().evaluate((el) => { el.scrollTop = el.scrollHeight }).catch(() => {})
  } },
  { name: 'journal-new', act: async (p) => { await openJournal(p); await p.locator('[class*="createButton"]').click() } },
  { name: 'quests', act: openQuests },
  { name: 'quests-selected', act: async (p) => {
      await openQuests(p)
      for (let i = 0; i < 3 && !(await p.locator('[class*="questCard"]').count()); i++) {
        await p.locator('[class*="statusTab"]').nth(i).click()
      }
      const c = p.locator('[class*="questCard"]')
      if (await c.count()) await c.first().click()
  } },
  { name: 'quests-done', act: async (p) => {
      await openQuests(p)
      await p.locator('[class*="statusTab"]').nth(1).click()
      const c = p.locator('[class*="questCard"]')
      if (await c.count()) await c.first().click()
  } },
  { name: 'calendar', act: openCalendar },
  { name: 'calendar-weather', act: async (p) => {
      await openCalendar(p)
      await p.locator('[class*="weatherButton"]').click()
      await p.locator('[class*="tagFilter"]').first().click()
      await p.locator('[class*="activeCell"]').nth(12).hover()
  } },
  { name: 'calendar-event-new', act: async (p) => {
      await openCalendar(p)
      await p.locator('[class*="activeCell"]').nth(20).click()
      await p.waitForTimeout(300)
      await p.locator('[class*="tagButton"]').first().click()
  } },
  { name: 'calendar-event-edit', act: async (p) => {
      await openCalendar(p)
      const ev = p.locator('[class*="eventItem"]')
      if (await ev.count()) await ev.first().click()
      else {
        // walk back through the months until a day with an event shows up
        for (let i = 0; i < 12 && !(await p.locator('[class*="eventDot"]').count()); i++) {
          await p.locator('[class*="navButton"]').first().click()
        }
        const dot = p.locator('[class*="eventDot"]')
        if (await dot.count()) await dot.first().click()
      }
  } },
  { name: 'calendar-prev-months', act: async (p) => {
      await openCalendar(p)
      for (let i = 0; i < 12 && !(await p.locator('[class*="eventDot"]').count()); i++) {
        await p.locator('[class*="navButton"]').first().click()
      }
  } },
  { name: 'calendar-setdate', act: async (p) => { await openCalendar(p); await p.locator('[class*="timeButtonSecondary"]').click() } },
  { name: 'maps', act: openMaps },
  { name: 'maps-confirm', act: async (p) => {
      await openMaps(p)
      const b = p.locator('[class*="activateButton"]')
      if (await b.count()) await b.first().click()
  } },
]

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
page.setDefaultTimeout(5000)
page.setDefaultNavigationTimeout(90000)
page.on('pageerror', (e) => console.log('  [pageerror]', e.message.split('\n')[0]))
for (const shot of shots) {
  if (only.length && !only.includes(shot.name)) continue
  try {
    await page.goto(base + '/', { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(400)
    await shot.act(page)
    await page.waitForTimeout(600)
    await page.screenshot({ path: path.join(outDir, shot.name + '.png') })
    console.log('ok  ', shot.name)
  } catch (e) {
    console.log('FAIL', shot.name, String(e.message).split('\n')[0])
  }
}
await browser.close()
