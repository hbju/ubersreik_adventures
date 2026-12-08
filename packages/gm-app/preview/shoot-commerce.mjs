/**
 * Screenshot the GM commerce and character-editing windows.
 *   node preview/shoot-commerce.mjs <outDir> [shotName ...]
 * Needs the preview server running (npm run preview:ui).
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const base = process.env.PREVIEW_URL ?? 'http://localhost:5198'
const [outDir = 'shots', ...only] = process.argv.slice(2)
fs.mkdirSync(outDir, { recursive: true })

const menu = (menuLabel, itemLabel) => async (page) => {
  await page.locator('[class*="categoryButton"]').filter({ hasText: menuLabel }).click()
  await page.locator('[class*="dropUpMenuItem"]').filter({ hasText: itemLabel }).first().click()
  await page.waitForTimeout(300)
}
const openShop = menu(/Commerce/, /Shop$|Boutique|Magasin/)
const openConfig = menu(/Commerce/, /Config/)
const openSheet = async (page) => {
  await page.locator('[class*="openBtn"]').first().click()
  await page.waitForTimeout(400)
}
const openItemSelector = async (page) => {
  await page.locator('.tab-button').filter({ hasText: /Inventory|Inventaire/ }).click()
  await page.locator('.gm-action-btn.add-btn').first().click()
  await page.waitForTimeout(300)
}
const openCareer = async (page) => {
  await page.locator('.gm-header-btn').filter({ hasText: /Career|Carrière/ }).first().click()
  await page.waitForTimeout(300)
}
const harness = (show) => `/commerce-harness.html?show=${show}`

const shots = [
  { name: 'shop', act: openShop },
  { name: 'shop-expanded', act: async (page) => {
    await openShop(page)
    await page.locator('[class*="restockAllButton"]').click()
    const headers = page.locator('[class*="shopHeader"]')
    await headers.nth(0).click()
    await headers.nth(1).click()
    await page.locator('[class*="actionButton"]').first().click()
    await page.locator('[class*="characterLabel"] input').first().click()
    await page.locator('[class*="inventoryItem"]').nth(2).hover()
  } },
  { name: 'shop-config', act: openConfig },
  { name: 'shop-config-edit', act: async (page) => {
    await openConfig(page)
    await page.locator('[class*="shopItem"]').nth(1).click()
    await page.locator('[class*="catalogItem"]').nth(3).hover()
  } },
  { name: 'shop-config-new', act: async (page) => {
    await openConfig(page)
    await page.locator('[class*="createButton"]').click()
    await page.locator('[class*="catalogContainer"] input').fill('ep')
    await page.locator('[class*="addButton"]').first().click()
    await page.locator('[class*="addButton"]').first().click()
  } },
  { name: 'item-selector', act: async (page) => {
    await openSheet(page)
    await openItemSelector(page)
    await page.waitForTimeout(300)
    await page.locator('[class*="itemCard"]').nth(2).hover()
  } },
  { name: 'item-selector-weapons', act: async (page) => {
    await openSheet(page)
    await openItemSelector(page)
    await page.locator('[class*="categoryFilters"] button').nth(2).click()
  } },
  { name: 'talent-selector', act: async (page) => {
    await openSheet(page)
    await page.locator('.gm-action-btn.add-btn').first().click()
    await page.waitForTimeout(300)
    await page.locator('[class*="talentCard"]').nth(1).hover()
  } },
  { name: 'career-manager', act: async (page) => {
    await openSheet(page)
    await openCareer(page)
  } },
  { name: 'career-manager-skills', act: async (page) => {
    await openSheet(page)
    await openCareer(page)
    await page.locator('[class*="careerManager"] [class*="tab"]').filter({ hasText: /^Skills$/ }).click()
    await page.locator('[class*="checkboxLabel"] input').nth(2).click()
    await page.locator('[class*="scrollBody"]').evaluate((el) => { el.scrollTop = 250 })
  } },
  { name: 'career-manager-bottom', act: async (page) => {
    await openSheet(page)
    await openCareer(page)
    await page.locator('[class*="scrollBody"]').evaluate((el) => { el.scrollTop = el.scrollHeight })
  } },
  { name: 'purchase', url: harness('purchase') },
  { name: 'purchase-deny', url: harness('purchase-armor'), act: async (page) => { await page.locator('[class*="denyButton"]').click() } },
  { name: 'career-change', url: harness('career') },
  { name: 'career-change-reject', url: harness('career'), act: async (page) => { await page.locator('[class*="rejectButton"]').click() } },
  { name: 'browser', url: harness('browser') },
  { name: 'browser-empty', url: harness('browser-empty') },
]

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
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(900)
    await page.screenshot({ path: path.join(outDir, shot.name + '.png') })
    console.log('ok  ', shot.name)
  } catch (e) {
    console.log('FAIL', shot.name, String(e.message).split('\n')[0])
  }
}
await browser.close()
