import React from 'react'
import ReactDOM from 'react-dom/client'
import { campaign, audioLibrary } from 'virtual:gm-data'

/**
 * Stand-in for the Electron bridge. Reads return the local campaign; every
 * write, send or unknown call resolves to nothing, so the preview cannot
 * change the campaign save or reach players.
 */
const unsubscribe = () => undefined
const answers: Record<string, unknown> = {
  getInitialData: campaign,
  getServerStatus: { ip: '192.168.1.10', port: 3003, clients: [] },
  getChatHistory: [],
  getAudioServerPort: 0,
  getAudioLibrary: audioLibrary ?? { tracks: [], playlists: [], rootPath: '' },
}
const bridge = new Proxy({}, {
  get: (_target, name: string) => {
    if (name === 'on' || name === 'off' || name === 'send') return unsubscribe
    if (name.startsWith('on')) return () => unsubscribe
    return async () => (name in answers ? answers[name] : null)
  },
})
Object.assign(window, { ipcRenderer: bridge })

await import('../src/i18n')
await import('../src/index.css')
const { default: App } = await import('../src/App')

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
