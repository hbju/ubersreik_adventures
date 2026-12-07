/**
 * Screenshot the "reading surfaces": journal, quests, notebook, codex, palette.
 *   node preview/shoot-reading.mjs <outDir> [shotName ...]
 * Needs the preview server running (npm run preview:ui).
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const base = process.env.PREVIEW_URL ?? 'http://localhost:5199'
const [outDir = 'shots', ...only] = process.argv.slice(2)
fs.mkdirSync(outDir, { recursive: true })

const nav = (label) => async (page) => {
  await page.locator('.app-nav button').filter({ hasText: label }).first().click()
  await page.waitForTimeout(300)
}
const clickText = (text, nth = 0) => async (page) => {
  await page.getByText(text).nth(nth).click()
  await page.waitForTimeout(300)
}
const seq = (...steps) => async (page) => {
  for (const step of steps) await step(page)
}

const shots = [
  { name: 'journal', act: nav(/Journal/i) },
  {
    name: 'journal-open',
    act: seq(nav(/Journal/i), async (page) => {
      await page.locator('[class*="entryCard"]').nth(0).click()
    }),
  },
  {
    name: 'journal-open-2',
    act: seq(nav(/Journal/i), async (page) => {
      const cards = page.locator('[class*="entryCard"]')
      const n = await cards.count()
      await cards.nth(Math.min(3, n - 1)).click()
    }),
  },
  { name: 'quests', act: nav(/Quests/i) },
  {
    name: 'quests-open',
    act: seq(nav(/Quests/i), async (page) => {
      const cards = page.locator('[class*="questCard"]')
      if (await cards.count()) await cards.first().click()
      else await page.getByText('+ New Quest').click()
    }),
  },
  {
    name: 'quests-edit',
    act: seq(nav(/Quests/i), async (page) => {
      await page.locator('[class*="questCard"]').first().click()
      await page.waitForTimeout(200)
      await page.locator('[class*="questDescriptionInput"]').fill(
        'Find out who has been leaving marked coins at the Red Moon Inn, and why the watch looks the other way. '.repeat(3)
      )
      await page.getByText('+ Add Objective').click()
      await page.waitForTimeout(300)
      const boxes = page.locator('[role="checkbox"]')
      if (await boxes.count()) await boxes.first().click()
      await page.locator('[class*="objectiveText"]').first().focus()
    }),
    clip: { x: 620, y: 20, width: 900, height: 420 },
  },
  {
    name: 'quests-completed-tab',
    act: seq(nav(/Quests/i), async (page) => {
      await page.getByText(/^Completed/).click()
    }),
  },
  { name: 'notebook', act: nav(/Notebook/i) },
  {
    name: 'notebook-preview',
    act: seq(nav(/Notebook/i), async (page) => {
      const btn = page.locator('[class*="previewToggle"]')
      if (await btn.count()) await btn.click()
    }),
  },
  { name: 'codex', act: nav(/Codex/i) },
  {
    name: 'codex-talent',
    act: seq(nav(/Codex/i), async (page) => {
      await page.locator('input[placeholder="Filter…"]').fill('Ambidex')
      await page.locator('[class*="sidebarItem"]').first().click()
    }),
  },
  {
    name: 'codex-career',
    act: seq(nav(/Codex/i), async (page) => {
      await page.locator('input[placeholder="Filter…"]').fill('Apothecary')
      await page.locator('[class*="sidebarItem"]').first().click()
      await page.locator('[class*="bookmarkButton"]').click()
    }),
  },
  {
    name: 'codex-condition',
    act: seq(nav(/Codex/i), async (page) => {
      await page.locator('input[placeholder="Filter…"]').fill('Bleeding')
      await page.locator('[class*="sidebarItem"]').first().click()
    }),
  },
  {
    name: 'palette',
    act: async (page) => {
      await page.keyboard.press('Control+k')
      await page.waitForTimeout(300)
    },
  },
  {
    name: 'palette-results',
    act: async (page) => {
      await page.keyboard.press('Control+k')
      await page.waitForTimeout(300)
      await page.keyboard.type('stri')
    },
  },
  {
    name: 'popup',
    query: '?combat=1&condition=1',
    act: async (page) => {
      const trigger = page.locator('[class*="trigger"][role="button"]').first()
      await trigger.click()
    },
  },
]

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } })
page.on('pageerror', (e) => console.log('  [pageerror]', e.message.split('\n')[0]))
for (const shot of shots) {
  if (only.length && !only.includes(shot.name)) continue
  try {
    await page.goto(base + '/' + (shot.query ?? ''), { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    if (shot.act) await shot.act(page)
    await page.waitForTimeout(500)
    await page.screenshot({ path: path.join(outDir, shot.name + '.png'), clip: shot.clip })
    console.log('ok  ', shot.name)
  } catch (e) {
    console.log('FAIL', shot.name, String(e.message).split('\n')[0])
  }
}
await browser.close()
