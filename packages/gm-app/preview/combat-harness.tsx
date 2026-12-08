/**
 * Mounts the combat resolver on its own with a filled roll queue, which the
 * main preview cannot produce (queued rolls come from connected players).
 *
 *   http://localhost:5198/combat-harness.html
 */
import React, { useState } from 'react'
import ReactDOM from 'react-dom/client'
import { campaign } from 'virtual:gm-data'
import type { Character, Combatant, QueuedRoll } from '@wfrp/shared'

await import('../src/i18n')
await import('../src/index.css')
await import('../src/App.css')
const { default: CombatResolver } = await import('../src/components/combatResolver/CombatResolver')

const characters: Character[] = (campaign as { characters?: Character[] } | null)?.characters ?? []
const players = characters.filter(c => c.userId)

const queued = (index: number, skillId: string, skillName: string, roll: number, target: number, sl: number, weaponName?: string): QueuedRoll => ({
  id: `roll-${index}`,
  characterId: players[index % players.length]?.id ?? 'x',
  characterName: players[index % players.length]?.name ?? 'Player',
  skillId,
  skillName,
  rollResult: roll,
  targetNumber: target,
  successLevel: sl,
  weaponName,
  weaponDamage: weaponName ? 7 : undefined,
  timestamp: Date.now() - index * 45000,
  usedTalents: index === 0 ? [{ name: 'Strike Mighty Blow', rank: 2 }] : [],
  fortuneSpent: 0,
  corruptionGained: 0,
})

const initialQueue: QueuedRoll[] = [
  queued(0, 'melee_basic', 'Melee (Basic)', 11, 52, 4, 'Sword'),
  queued(1, 'dodge', 'Dodge', 71, 44, -3),
  queued(2, 'ranged_bow', 'Ranged (Bow)', 34, 47, 1, 'Longbow'),
  queued(3, 'intimidate', 'Intimidate', 88, 35, -5),
]

const combatants: Combatant[] = players.slice(0, 3).map((c, i) => ({
  id: `cb-${c.id}`,
  sourceId: c.id,
  name: c.name,
  isPlayer: true,
  baseAg: 30,
  baseInitiative: 30,
  initiative: 40 - i,
  currentWounds: [12, 5, 2][i],
  maxWounds: 14,
  conditions: [],
} as unknown as Combatant))

const Harness: React.FC = () => {
  const [queue, setQueue] = useState(initialQueue)
  return (
    <CombatResolver
      characters={characters}
      combatants={combatants}
      opposedTestResults={new Map()}
      rollQueue={queue}
      onRemoveFromQueue={(id) => setQueue(q => q.filter(r => r.id !== id))}
      onClearOpposedTestResult={() => undefined}
      onSendToPlayer={() => undefined}
      onLogEntry={() => undefined}
      onUpdateCharacter={() => undefined}
      onUpdateCombatant={() => undefined}
      onUpdateAdvantage={() => undefined}
      onClose={() => undefined}
    />
  )
}

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(<Harness />)
