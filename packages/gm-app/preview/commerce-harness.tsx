/**
 * Mounts, one at a time, the GM commerce modals that only appear on a player
 * message or a map click, so their styling can be checked with shoot-commerce.mjs.
 *
 *   http://localhost:5198/commerce-harness.html?show=<purchase|purchase-armor|career|browser|browser-empty>
 */
import React from 'react'
import ReactDOM from 'react-dom/client'
import '../src/i18n'
import '../src/index.css'
import '../src/App.css'
import { ShopInventoryItem, useGameData } from '@wfrp/shared'
import { PurchaseRequestModal } from '../src/components/PurchaseRequestModal'
import CareerChangeApprovalModal from '../src/components/CareerChangeApprovalModal'
import ShopBrowser from '../src/components/ShopBrowser'

Object.assign(window, { ipcRenderer: new Proxy({}, { get: () => async () => null }) })

const show = new URLSearchParams(window.location.search).get('show') ?? ''
const noop = () => undefined

const Harness: React.FC = () => {
  const gameData = useGameData()
  const career = gameData.careers[3]
  const stock = (id: string, type: ShopInventoryItem['baseItemType'], n: number, extra: Partial<ShopInventoryItem> = {}): ShopInventoryItem => ({
    instanceId: `${id}-${n}`, baseItemId: id, baseItemType: type, modification: 'standard', qualities: [], flaws: [],
    basePrice: 37 + n * 251, displayPrice: '', quantity: 1 + (n % 4), isIdentified: n % 2 === 0, ...extra,
  })
  const quality = gameData.qualities.find(q => q.type === 'quality')?.id ?? 'fine'
  const flaw = gameData.qualities.find(q => q.type === 'flaw')?.id ?? 'shoddy'
  const inventory = [
    stock(gameData.weapons[0].id, 'weapon', 0),
    stock(gameData.weapons[5].id, 'weapon', 1, { modification: 'quality', qualities: [quality], nameOverride: `Fine ${gameData.weapons[5].name}` }),
    stock(gameData.armor[2].id, 'armor', 2, { modification: 'flawed', flaws: [flaw] }),
    ...gameData.items.slice(0, 9).map((item, i) => stock(item.id, 'item', i + 3)),
  ]

  switch (show) {
    case 'purchase': return (
      <PurchaseRequestModal playerName="Kaspar" item={gameData.weapons[3]} playerCurrency={{ gc: 2, ss: 14, bp: 7 } as any}
        userId="u1" onClose={noop} onApprove={noop} />
    )
    case 'purchase-armor': return (
      <PurchaseRequestModal playerName="Kaspar" item={gameData.armor[4]} playerCurrency={{ gc: 0, ss: 3, bp: 11 } as any}
        userId="u1" onClose={noop} onApprove={noop} />
    )
    case 'career': return (
      <CareerChangeApprovalModal
        request={{
          characterId: 'c1', characterName: 'Kaspar Lutzen', newCareerId: career.id, newCareerLevelId: career.career_level[1].id,
          newCareerName: career.name, newCareerLevelName: career.career_level[1].name, xpCost: 200,
        }}
        onApprove={noop} onReject={noop} onClose={noop} />
    )
    case 'browser': return (
      <ShopBrowser shop={{ shopId: 's1', lastRestockDate: '', inventory, playerAccess: [] }}
        shopDefinition={{ id: 's1', name: 'Die Rote Klinge', locationId: '', category: 'weapon', baseStock: [] }} onClose={noop} isGm />
    )
    case 'browser-empty': return (
      <ShopBrowser shop={{ shopId: 'Empty shop', lastRestockDate: '', inventory: [], playerAccess: [] }} onClose={noop} isGm />
    )
    default: return <p>?show=purchase | purchase-armor | career | browser | browser-empty</p>
  }
}

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(<Harness />)
