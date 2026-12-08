/**
 * Mounts the auto-update chip and dialog on their own (the GM app does not
 * mount them yet). ?state=available | error | none picks what the fake
 * updater answers.
 */
import React from 'react'
import ReactDOM from 'react-dom/client'

const state = new URLSearchParams(location.search).get('state') ?? 'available'
const listeners: Record<string, (event: unknown, arg: unknown) => void> = {}
const versionInfo = { update: state === 'available', version: '1.4.0', newVersion: '1.5.0' }

Object.assign(window, {
  ipcRenderer: {
    on: (channel: string, fn: (event: unknown, arg: unknown) => void) => { listeners[channel] = fn },
    off: () => undefined,
    invoke: async (channel: string) => {
      if (channel === 'check-update') {
        if (state === 'error') return { error: { message: 'net::ERR_INTERNET_DISCONNECTED' } }
        listeners['update-can-available']?.(null, versionInfo)
      }
      if (channel === 'start-download') listeners['download-progress']?.(null, { percent: 62.5 })
      return null
    },
  },
})

await import('../src/index.css')
await import('../src/App.css')
const { default: Update } = await import('../src/components/update')

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(<Update />)
