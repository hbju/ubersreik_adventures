/**
 * Screenshot the lore and faction tools of the GM preview.
 *   node preview/shoot-lore.mjs [outDir] [shotName ...]
 * Needs the preview server running (npm run preview:ui).
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const base = process.env.PREVIEW_URL ?? 'http://localhost:5198'
const [outDir = 'shots-lore', ...only] = process.argv.slice(2)
fs.mkdirSync(outDir, { recursive: true })

const menu = (menuLabel, itemLabel) => async (page) => {
  await page.locator('[class*="categoryButton"]').filter({ hasText: menuLabel }).click()
  await page.locator('[class*="dropUpMenuItem"]').filter({ hasText: itemLabel }).first().click()
  await page.waitForTimeout(400)
}
const world = (item) => menu(/World|Monde/, item)
const openDramatis = world(/Dramatis/)
const openLore = async (page, nth = 0) => {
  await openDramatis(page)
  await page.locator('[class*="loreCard"]').nth(nth).click()
  await page.waitForTimeout(400)
}
const loreTab = (n) => async (page) => {
  await openLore(page)
  await page.locator('[class*="loreEditor"] [class*="tabs"] button').nth(n).click()
}

/** Open the first roster character's Notes tab, add an entry and start editing it. */
const openSecrets = async (page, where) => {
  await page.locator('[class*="openBtn"]').first().click()
  await page.waitForTimeout(500)
  await page.locator('.tab-button').filter({ hasText: 'Notes' }).first().click()
  await page.waitForTimeout(300)
  const sm = page.locator('[class*="secretsManager"]').first()
  await sm.locator('select').first().selectOption('Dark Secret')
  await sm.locator('[class*="entryContentInput"]').fill('Owes a blood debt to the Hooks; has been passing them the watch rota for months.')
  await sm.locator('[class*="addButton"]').click()
  await sm.locator('select').first().selectOption('Custom')
  await sm.locator('[class*="editBtn"]').last().click()
  await sm.locator('[class*="playerCheckbox"] input').last().check()
  if (where === 'top') {
    await page.locator('.secrets-panel .panel-title').evaluate((el) => el.scrollIntoView({ block: 'start' }))
  } else {
    await sm.locator('[class*="entryCard"]').last().evaluate((el) => el.scrollIntoView({ block: 'center' }))
  }
}

const shots = [
  { name: 'factions', act: world(/Factions/) },
  {
    name: 'factions-selected', act: async (page) => {
      await world(/Factions/)(page)
      await page.locator('[class*="factionItem"]').nth(1).click()
    },
  },
  {
    name: 'factions-new', act: async (page) => {
      await world(/Factions/)(page)
      await page.locator('[class*="createButton"]').click()
    },
  },
  { name: 'reputation', act: world(/Reputation|Réputation/) },
  {
    name: 'reputation-matrix', act: async (page) => {
      await world(/Reputation|Réputation/)(page)
      await page.locator('[class*="viewButton"]').nth(1).click()
    },
  },
  { name: 'dramatis', act: openDramatis },
  {
    name: 'dramatis-search', act: async (page) => {
      await openDramatis(page)
      await page.locator('[class*="filterChip"]').nth(2).click()
    },
  },
  {
    name: 'dramatis-empty', act: async (page) => {
      await openDramatis(page)
      await page.locator('[class*="dramatisPersonae"] [class*="searchInput"]').fill('zzzzzz')
    },
  },
  {
    name: 'graph', act: async (page) => {
      await openDramatis(page)
      await page.locator('[class*="graphButton"]').click()
      await page.waitForTimeout(1200)
    },
  },
  {
    name: 'graph-focus', act: async (page) => {
      await openDramatis(page)
      await page.locator('[class*="graphButton"]').click()
      await page.waitForTimeout(1200)
      await page.locator('.react-flow__node').first().click()
      await page.waitForTimeout(1200)
    },
  },
  { name: 'lore-identity', act: (page) => openLore(page) },
  { name: 'lore-psychology', act: loreTab(1) },
  {
    name: 'lore-relationships', act: async (page) => {
      await loreTab(2)(page)
      const selects = page.locator('[class*="selectInput"]')
      await selects.nth(0).selectOption({ index: 2 })
      await page.locator('[class*="addRelActions"] button').click()
      await selects.nth(0).selectOption({ index: 3 })
    },
  },
  { name: 'secrets', act: (page) => openSecrets(page, 'top') },
  { name: 'secrets-entry', act: (page) => openSecrets(page, 'entry') },
]

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
page.on('pageerror', (e) => console.log('  [pageerror]', e.message.split('\n')[0]))
for (const shot of shots) {
  if (only.length && !only.includes(shot.name)) continue
  try {
    await page.goto(base + '/', { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(400)
    if (shot.act) await shot.act(page)
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(800)
    await page.screenshot({ path: path.join(outDir, shot.name + '.png') })
    console.log('ok  ', shot.name)
  } catch (e) {
    console.log('FAIL', shot.name, String(e.message).split('\n')[0])
  }
}
await browser.close()
