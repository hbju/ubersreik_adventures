/**
 * Screenshot the combat and table tools of the GM preview.
 *   node preview/shoot-combat.mjs [outDir] [shotName ...]
 * Needs the preview server running (npm run preview:ui).
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const base = process.env.PREVIEW_URL ?? 'http://localhost:5198'
const [outDir = 'C:/Users/milou/AppData/Local/Temp/claude/s/208408017923/scratchpad/gm-combat', ...only] = process.argv.slice(2)
fs.mkdirSync(outDir, { recursive: true })

const menu = async (page, menuLabel, itemLabel) => {
  await page.locator('[class*="categoryButton"]').filter({ hasText: menuLabel }).click()
  await page.locator('[class*="dropUpMenuItem"]').filter({ hasText: itemLabel }).first().click()
}

const search = async (page, text) => {
  await page.locator('[class*="searchInput"]').first().fill(text)
  await page.waitForTimeout(200)
}

const EMPTY_SLOT = '[class*="_slot_"]:has([class*="npcSelect"])'

const openResolver = async (page) => {
  await page.locator('[class*="rosterContainer"] button').filter({ hasText: /^Fight$/ }).click()
  await page.waitForSelector('[class*="resolverContainer"]')
}

const addToCombat = async (page, names) => {
  for (const name of names) {
    await search(page, name)
    await page.locator('[class*="combatBtn"]').first().click()
  }
  await search(page, '')
}

/** Pick an NPC in a slot (0 = attacker, 1 = defender, counted among the empty slots) and click its first action. */
const npcRoll = async (page, slotIndex, name) => {
  const slot = page.locator(EMPTY_SLOT).nth(slotIndex)
  await slot.locator('select').first().selectOption({ label: name })
  await page.waitForTimeout(150)
}

const shots = [
  { name: 'resolver-empty', act: openResolver },
  {
    name: 'resolver-npc-picked', act: async (page) => {
      await openResolver(page)
      await npcRoll(page, 0, 'City Watchman #1')
      await npcRoll(page, 1, 'Rolf Vane')
    },
  },
  {
    name: 'resolver-result', act: async (page) => {
      await addToCombat(page, ['City Watchman #1', 'Rolf Vane'])
      await openResolver(page)
      await npcRoll(page, 0, 'City Watchman #1')
      await page.locator(EMPTY_SLOT).nth(0).locator('[class*="actionBtn"]').first().click()
      await npcRoll(page, 0, 'Rolf Vane')
      await page.locator(EMPTY_SLOT).nth(0).locator('[class*="actionBtn"]').first().click()
      await page.waitForTimeout(300)
      // Nudge the GM modifier so the active state shows.
      await page.locator('[class*="fudgeBtn"]').nth(1).click()
    },
  },
  {
    name: 'resolver-skill-mode', act: async (page) => {
      await openResolver(page)
      await page.locator('[class*="modeToggle"]').click()
      await npcRoll(page, 0, 'Kaspar Schmidt')
      await page.locator(EMPTY_SLOT).nth(0).locator('[class*="actionBtn"]').first().click()
    },
  },
  {
    name: 'tracker', act: async (page) => {
      await addToCombat(page, ['Kaspar Schmidt', 'Pieter Schmidt', 'City Watchman #1', 'City Watchman #2', 'Rolf Vane', 'Ludwig Riemann'])
      await page.locator('[class*="trackerContainer"] button').filter({ hasText: 'Roll Init' }).click()
    },
  },
  {
    name: 'tracker-expanded', act: async (page) => {
      await addToCombat(page, ['Kaspar Schmidt', 'Pieter Schmidt', 'City Watchman #1', 'City Watchman #2', 'Rolf Vane', 'Ludwig Riemann'])
      const tracker = page.locator('[class*="trackerContainer"]')
      await tracker.locator('button').filter({ hasText: 'Roll Init' }).click()
      await tracker.locator('button').filter({ hasText: 'Next Turn' }).click()
      await tracker.locator('button').filter({ hasText: 'End Round' }).click()
      await tracker.locator('[class*="expandBtn"]').nth(1).click()
      const select = tracker.locator('[class*="conditionSelect"]')
      for (const index of [1, 1, 3, 5]) {
        await select.selectOption({ index })
      }
      await tracker.locator('[class*="combatantRow"] input').nth(2).fill('3')
      await tracker.locator('[class*="combatantRow"] input').nth(3).fill('0')
    },
  },
  { name: 'dice', act: async (page) => { await menu(page, /Tools|Outils/, /Dice|Dés/) } },
  {
    name: 'dice-rolled', act: async (page) => {
      await menu(page, /Tools|Outils/, /Dice|Dés/)
      const tray = page.locator('[class*="DiceTray"], [class*="_container_"]').first()
      await tray.locator('form button[type="submit"]').first().click()
      await tray.locator('button').filter({ hasText: /^2d10$/ }).click()
    },
  },
  { name: 'atmosphere', act: async (page) => { await menu(page, /Tools|Outils/, /Atmos|Ambiance/) } },
  {
    name: 'atmosphere-active', act: async (page) => {
      await menu(page, /Tools|Outils/, /Atmos|Ambiance/)
      await page.locator('[class*="AtmospherePanel"] button, [class*="_buttons_"] button').filter({ hasText: 'Tavern' }).click()
      await page.waitForTimeout(800)
    },
  },
  {
    name: 'minion', act: async (page) => {
      await search(page, 'City Watchman #1')
      await page.locator('[class*="openBtn"]').first().click()
    },
  },
  {
    name: 'all-together', act: async (page) => {
      await addToCombat(page, ['Kaspar Schmidt', 'City Watchman #1', 'Rolf Vane'])
      await search(page, 'City Watchman #1')
      await page.locator('[class*="openBtn"]').first().click()
      await search(page, '')
      await menu(page, /Tools|Outils/, /Dice|Dés/)
      await menu(page, /Tools|Outils/, /Atmos|Ambiance/)
      await openResolver(page)
    },
  },
]

const harness = '/combat-harness.html'
shots.push(
  { name: 'harness-queue', url: harness },
  {
    name: 'harness-critical', url: harness, act: async (page) => {
      await page.locator('button[title="Assign as Attacker"]').first().click()
      await page.locator('button[title="Assign as Defender"]').first().click()
    },
  },
  {
    name: 'harness-critical-modal', url: harness, act: async (page) => {
      await page.locator('button[title="Assign as Attacker"]').first().click()
      await page.locator('button[title="Assign as Defender"]').first().click()
      await page.locator('[class*="criticalButton"]').first().click()
    },
  },
  {
    name: 'harness-fumble', url: harness, act: async (page) => {
      // Last card (88 vs 35) is a fumble; second card defends.
      await page.locator('button[title="Assign as Attacker"]').nth(3).click()
      await page.locator('button[title="Assign as Defender"]').nth(1).click()
      await page.locator('[class*="fumbleBadge"]').first().click()
    },
  },
)

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
page.setDefaultTimeout(8000)
page.on('pageerror', (e) => console.log('  [pageerror]', e.message.split('\n')[0]))
for (const shot of shots) {
  if (only.length && !only.includes(shot.name)) continue
  try {
    await page.goto(base + (shot.url ?? '/'), { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(400)
    if (shot.act) await shot.act(page)
    await page.waitForTimeout(600)
    await page.screenshot({ path: path.join(outDir, shot.name + '.png') })
    console.log('ok  ', shot.name)
  } catch (e) {
    console.log('FAIL', shot.name, String(e.message).split('\n')[0])
  }
}
await browser.close()
