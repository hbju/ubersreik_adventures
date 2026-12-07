import React from 'react'
import ReactDOM from 'react-dom/client'

// The auto-updater talks to Electron; give it an inert stand-in.
const noop = () => undefined
Object.assign(window, {
  ipcRenderer: { invoke: async () => null, on: noop, off: noop, send: noop },
})

import '../src/i18n'
import '../src/index.css'
import App from '../src/App'

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
