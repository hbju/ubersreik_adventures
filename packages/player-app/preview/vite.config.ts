/**
 * Browser-only preview of the player app, for working on the UI without a GM
 * running. The socket hook is swapped for preview/mockSocket.ts, which is fed
 * from the GM's local campaign save (read-only, never copied into the repo).
 *
 *   npm run preview:ui -w @wfrp/player-app        -> http://localhost:5199
 *   ?pc=<name>  pick a character    ?combat=1  show the initiative tracker
 *   ?login=1    show the connection screen     ?nochar=1  no character assigned yet
 *   ?opposed=1  pending opposed test          ?condition=1  pending condition test
 *   ?chat=1     sample chat messages
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

const appRoot = path.join(__dirname, '..')
const campaignFile = process.env.WFRP_CAMPAIGN
  ?? path.join(process.env.APPDATA ?? path.join(os.homedir(), '.config'), '@wfrp', 'gm-app', 'campaign-state.json')

const previewData = (): Plugin => ({
  name: 'wfrp-preview-data',
  enforce: 'pre',
  resolveId(source, importer) {
    if (source === 'virtual:campaign') return '\0virtual:campaign'
    // Swap the real socket hook for the mock, wherever it is imported from.
    if (importer && !importer.includes('preview') && /(^|\/)hooks\/useSocket$/.test(source)) {
      return path.join(__dirname, 'mockSocket.ts')
    }
    return null
  },
  load(id) {
    if (id !== '\0virtual:campaign') return null
    const json = fs.existsSync(campaignFile) ? fs.readFileSync(campaignFile, 'utf-8') : 'null'
    return `export default ${json}`
  },
})

export default defineConfig({
  root: __dirname,
  publicDir: path.join(appRoot, 'public'),
  resolve: {
    alias: {
      '@': path.join(appRoot, 'src'),
      '@wfrp/shared': path.join(appRoot, '../shared/src/index.ts'),
    },
  },
  plugins: [previewData(), react()],
  server: { port: 5199, strictPort: true, fs: { allow: [path.join(appRoot, '..')] } },
  clearScreen: false,
})
