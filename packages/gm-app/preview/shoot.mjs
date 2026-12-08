/**
 * Screenshot the GM preview's main screens.
 *   node preview/shoot.mjs <outDir> [shotName ...]
 * Needs the preview server running (npm run preview:ui).
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const base = process.env.PREVIEW_URL ?? 'http://localhost:5198'
const [outDir = 'shots', ...only] = process.argv.slice(2)
fs.mkdirSync(outDir, { recursive: true })

/** Open a footer menu (by its 1-5 shortcut key order) and click an item. */
const menu = (menuLabel, itemLabel) => async (page) => {
  await page.locator('[class*="categoryButton"]').filter({ hasText: menuLabel }).click()
  await page.locator('[class*="dropUpMenuItem"]').filter({ hasText: itemLabel }).first().click()
}

const shots = [
  { name: 'main' },
  { name: 'menu-open', act: async (page) => { await page.locator('[class*="categoryButton"]').filter({ hasText: /World|Monde/ }).click() } },
  { name: 'users', act: menu(/Session/, /Users|Utilisateurs|Joueurs/) },
  { name: 'journal', act: menu(/Journal/, /^.{0,3}Journal/) },
  { name: 'quests', act: menu(/Journal/, /Quests|Quêtes/) },
  { name: 'calendar', act: menu(/Journal/, /Calend/) },
  { name: 'shop', act: menu(/Commerce/, /Shop$|Boutique|Magasin/) },
  { name: 'shop-config', act: menu(/Commerce/, /Config/) },
  { name: 'dice', act: menu(/Tools|Outils/, /Dice|Dés/) },
  { name: 'atmosphere', act: menu(/Tools|Outils/, /Atmos|Ambiance/) },
  { name: 'chat', act: menu(/Tools|Outils/, /Chat/) },
  { name: 'gamelog', act: menu(/Tools|Outils/, /Log|Journal de/) },
  { name: 'factions', act: menu(/World|Monde/, /Factions/) },
  { name: 'reputation', act: menu(/World|Monde/, /Reputation|Réputation/) },
  { name: 'templates', act: menu(/World|Monde/, /Templates|Modèles/) },
  { name: 'dramatis', act: menu(/World|Monde/, /Dramatis/) },
]

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
page.on('pageerror', (e) => console.log('  [pageerror]', e.message.split('\n')[0]))
for (const shot of shots) {
  if (only.length && !only.includes(shot.name)) continue
  try {
    await page.goto(base + '/' + (shot.query ?? ''), { waitUntil: 'networkidle' })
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
