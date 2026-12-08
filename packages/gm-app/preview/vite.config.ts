/**
 * Browser-only preview of the GM app, for working on the UI without Electron.
 * window.ipcRenderer is replaced by a stand-in (preview/main.tsx) that loads the
 * local campaign save read-only: nothing is ever saved, and nothing is sent to
 * players.
 *
 *   npm run preview:ui -w @wfrp/gm-app        -> http://localhost:5198
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

const appRoot = path.join(__dirname, '..')
const dataDir = process.env.WFRP_DATA_DIR
  ?? path.join(process.env.APPDATA ?? path.join(os.homedir(), '.config'), '@wfrp', 'gm-app')

const readJson = (name: string): string => {
  const file = path.join(dataDir, name)
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf-8') : 'null'
}

const previewData = (): Plugin => ({
  name: 'wfrp-gm-preview-data',
  resolveId(source) {
    return source === 'virtual:gm-data' ? '\0virtual:gm-data' : null
  },
  load(id) {
    if (id !== '\0virtual:gm-data') return null
    return `export const campaign = ${readJson('campaign-state.json')};\n`
      + `export const audioLibrary = ${readJson('audio-data.json')};\n`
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
  server: { port: 5198, strictPort: true, fs: { allow: [path.join(appRoot, '..')] } },
  clearScreen: false,
})
