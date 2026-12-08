/**
 * Screenshot the "generators and audio" group of the GM preview.
 *   node preview/shoot-generators.mjs <outDir> [shotName ...]
 * Needs the preview server running (npm run preview:ui).
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const base = process.env.PREVIEW_URL ?? 'http://localhost:5198'
const [outDir = 'shots', ...only] = process.argv.slice(2)
fs.mkdirSync(outDir, { recursive: true })

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
page.on('pageerror', (e) => console.log('  [pageerror]', e.message.split('\n')[0]))
page.on('dialog', (d) => d.dismiss())

const snap = async (name) => {
  await page.waitForTimeout(700)
  await page.screenshot({ path: path.join(outDir, name + '.png') })
  console.log('ok  ', name)
}
const open = async (url = '/') => {
  await page.goto(base + url, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(400)
}
const cls = (name) => page.locator(`[class*="${name}"]`)

const groups = {
  templates: async () => {
    await open()
    await cls('categoryButton').filter({ hasText: /World|Monde/ }).click()
    await cls('dropUpMenuItem').filter({ hasText: /Templates|Modèles/ }).first().click()
    await snap('templates-1-empty')
    await cls('templateCard').first().click()
    await snap('templates-2-preview')
    await page.getByRole('button', { name: 'Edit Template' }).click()
    await snap('templates-3-edit-basic')
    for (const [i, tab] of ['Skills', 'Talents', 'Trappings'].entries()) {
      await cls('_tab_').filter({ hasText: tab }).click()
      await snap(`templates-${4 + i}-edit-${tab.toLowerCase()}`)
    }
  },
  wizard: async () => {
    await open()
    await page.getByRole('button', { name: 'Detailed NPC' }).click()
    await snap('wizard-1-origin')
    await cls('randomizeBtn').click()
    await page.getByRole('button', { name: 'Generate Base Character' }).click()
    await snap('wizard-2-career')
    const selects = cls('careerSelector').locator('select')
    await selects.nth(1).selectOption({ index: 5 })
    await snap('wizard-3-preview')
    await page.getByRole('button', { name: /Simulate Level/ }).click()
    await snap('wizard-4-result')
    await page.getByRole('button', { name: /Advance to/ }).click()
    await page.getByRole('button', { name: /Simulate Level/ }).click()
    await snap('wizard-5-second')
  },
  audio: async () => {
    await open()
    await page.locator('button[title="Audio Controls"], button[title="Contrôles audio"]').first().click()
    await page.mouse.move(900, 500)
    await snap('audio-1-sidebar')
    await cls('tagItem').first().locator('[class*="tagName"]').click()
    await cls('playlistItem').first().locator('[class*="playlistName"]').click()
    await snap('audio-2-expanded')
    await cls('trackItem').nth(1).click()
    await cls('tagItem').nth(2).hover()
    await snap('audio-3-playing')
  },
  library: async () => {
    await open()
    await cls('manageLibraryBtn').click()
    await snap('library-1')
    const boxes = page.locator('tbody input[type="checkbox"]')
    await boxes.nth(0).check()
    await boxes.nth(2).check()
    await cls('filterItem').first().click()
    await page.locator('tbody tr').nth(3).hover()
    await snap('library-2-selected')
    await cls('bulkButton').first().click()
    await page.locator('[class*="textInput"]').fill('Combat')
    await page.keyboard.press('Enter')
    await snap('library-3-tag-modal')
    await page.getByRole('button', { name: /Cancel|Annuler/ }).click()
    await cls('newPlaylistBtn').click()
    await page.locator('[class*="textInput"]').fill('Boss Fight')
    await snap('library-4-playlist-modal')
    await page.getByRole('button', { name: /Cancel|Annuler/ }).click()
    await cls('playlistItem').nth(1).click()
    await cls('playlistItem').nth(1).hover()
    await snap('library-5-playlist')
  },
  update: async () => {
    for (const state of ['available', 'error', 'none']) {
      await open('/update-harness.html?state=' + state)
      if (state === 'none') await snap('update-0-chip')
      await page.locator('.check-update-btn').click()
      await snap('update-' + state)
    }
  },
}

for (const [name, run] of Object.entries(groups)) {
  if (only.length && !only.includes(name)) continue
  try {
    await run()
  } catch (e) {
    console.log('FAIL', name, String(e.message).split('\n')[0])
    await page.screenshot({ path: path.join(outDir, name + '-FAIL.png') })
  }
}
await browser.close()
