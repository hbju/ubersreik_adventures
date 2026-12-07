/**
 * Mounts, one at a time, the modals and widgets that the player app cannot
 * reach in the browser preview (critical hit, fumble, condition test, shop
 * with wares, ...), so their styling can be checked with shoot-modals.mjs.
 *
 *   http://localhost:5199/modals-harness.html?show=<name>[&rnd=0.105]
 *   rnd fixes Math.random (0.105 -> d100 = 11, 0.985 -> 99).
 */
import React from 'react'
import ReactDOM from 'react-dom/client'
import '../src/i18n'
import '../src/index.css'
import {
  ChatBox, ChatMessage, CriticalHitModal, FumbleModal, GameLog, QualityTooltip, ShortcutsSettings,
  TalentSelectionModal, Tooltip, useGameData,
} from '@wfrp/shared'
import { CareerChangeModal } from '../src/components/CareerChangeModal'
import { ConditionTestModal } from '../src/components/ConditionTestModal'
import { ShopModal } from '../src/components/ShopModal'
import { TestModal } from '../src/components/TestModal'
import { useSocket } from './mockSocket'

const params = new URLSearchParams(window.location.search)
const show = params.get('show') ?? ''
if (params.has('rnd')) Math.random = () => Number(params.get('rnd'))
const noop = () => undefined

const chat: ChatMessage[] = [
  { id: '1', timestamp: Date.now() - 90000, senderId: 'sys', senderName: '', type: 'system', content: 'Kaspar a rejoint la partie.', isPrivate: false },
  { id: '2', timestamp: Date.now() - 60000, senderId: 'gm', senderName: 'MJ', type: 'text', content: 'La pluie redouble sur les toits d’Ubersreik.', isPrivate: false },
  { id: '3', timestamp: Date.now() - 50000, senderId: 'p', senderName: 'Kaspar', senderColor: '#6aa8ff', type: 'roll', content: '', isPrivate: false, data: { formula: '2d10+5', rolls: [7, 3], modifier: 5, total: 15 } },
  { id: '4', timestamp: Date.now() - 40000, senderId: 'p', senderName: 'Kaspar', type: 'roll', content: '', isPrivate: true, data: { formula: '1d100', rolls: [42], modifier: 0, total: 42 } },
  { id: '5', timestamp: Date.now() - 30000, senderId: 'sys', senderName: '', type: 'error', content: 'Unknown command: /dance', isPrivate: false },
] as ChatMessage[]

const Harness: React.FC = () => {
  const { character } = useSocket() as any
  const gameData = useGameData()
  const shopItems = [...gameData.weapons.slice(0, 2), ...gameData.armor.slice(0, 2), ...gameData.items.slice(0, 2)].map(i => i.id)
  const shortcuts = [
    { id: 'a', label: 'shortcuts.action.tabCharacter', category: 'shortcuts.category.navigation', binding: { key: 'f1' } },
    { id: 'b', label: 'shortcuts.action.tabMap', category: 'shortcuts.category.navigation', binding: { key: 'f3' } },
    { id: 'c', label: 'shortcuts.action.focusChat', category: 'shortcuts.category.actions', binding: { key: 'c' } },
    { id: 'd', label: 'shortcuts.action.diceTray', category: 'shortcuts.category.actions', binding: { key: 'c' } },
  ] as any

  switch (show) {
    case 'critical': return <CriticalHitModal location="Head" wounds={4} onClose={noop} onApplyEffects={noop} />
    case 'critical-missing': return <CriticalHitModal location="Tail" wounds={4} onClose={noop} />
    case 'fumble': return <FumbleModal fumbleRoll={45} onClose={noop} onApplyEffect={noop} />
    case 'condition': return (
      <ConditionTestModal character={character} testId="c1" conditionId="bleeding" conditionName="Bleeding" testType="Endurance"
        targetNumber={40} modifier={-10} conditionCount={2} description="You are bleeding badly. Lose 1 Wound at the end of every Round, ignoring all modifiers." onResult={noop} onClose={noop} />
    )
    case 'shop': return <ShopModal shopItems={shopItems} playerCurrency={{ gc: 2, ss: 14, bp: 7 } as any} onClose={noop} onRequestPurchase={noop} />
    case 'career': return <CareerChangeModal character={{ ...character, xp: { ...character.xp, current: 150 } }} onRequestChange={noop} onClose={noop} />
    case 'test': return <TestModal characterName="Kaspar" testName="Athletics" baseTarget={39} onClose={noop} onRoll={noop} />
    case 'roll': return (
      <TalentSelectionModal character={character} testName="Melee (Brawling)" testId="melee_brawling" baseTarget={55}
        fortunePoints={2} corruptionCurrent={1} corruptionMax={7} onClose={noop} onRoll={noop} />
    )
    case 'log': return (
      <GameLog onClose={noop} entries={[
        { id: '1', type: 'system', content: 'Connected to the Game Master.' },
        { id: '2', type: 'roll', content: 'Kaspar rolled 48 vs 55 on Weapon Skill: Success (+1 SL)' },
        { id: '3', type: 'info', content: 'The GM updated the journal.' },
      ]} />
    )
    case 'chat': return (
      <div style={{ position: 'fixed', right: 20, bottom: 20, width: 380, height: 460 }}>
        <ChatBox messages={chat} onSendMessage={noop} senderName="Kaspar" onClose={noop} />
      </div>
    )
    case 'shortcuts-settings': return (
      <ShortcutsSettings shortcuts={shortcuts} conflicts={[{ binding: { key: 'c' }, actionIds: ['c', 'd'] }] as any}
        onRebind={noop} onResetBinding={noop} onResetAll={noop} onClose={noop} />
    )
    case 'tooltip': return (
      <div style={{ padding: '160px 200px', display: 'flex', gap: 260 }}>
        <span id="tip-quality"><QualityTooltip qualityString={gameData.qualities[0]?.name ?? 'impale'} /></span>
        <span id="tip-plain"><Tooltip content="Plain text tooltip">Hover me</Tooltip></span>
      </div>
    )
    default: return <p>?show=critical | critical-missing | fumble | condition | shop | career | test | roll | log | chat | shortcuts-settings | tooltip</p>
  }
}

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(<Harness />)
