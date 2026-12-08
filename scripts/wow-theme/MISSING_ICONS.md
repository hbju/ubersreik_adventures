# Missing icons

Icons the reskin wants but does not have a good image for. Fill in the
**Your icon** column with a file name (no `.png`) from
`D:\Games\ProjectNorthshire.Local\WowRaw\interface\icons\`, or from any other
folder under `WowRaw\interface\` (for example `buttons\ui-grouploot-dice-up`).

- **Part 1** entries already exist in `packages/shared/src/theme/icons.json`.
  You can change those yourself: edit the value, then run
  `python scripts/wow-theme/build_assets.py`.
- **Part 2 and 3** entries are new names. They need a line in `icons.json` and a
  small code change where the stand-in is used today, so hand the filled-in
  file back and they get wired in one pass.

Leave a row empty to keep what is there now.

## 1. Existing names with a weak image

| Name in `icons.json` | Used for | Image today | Better would be | Your icon |
|---|---|---|---|---|
| `nav.chat` | Chat button (player nav, GM Tools menu, chat window title) | sealed envelope | speech bubble, or a town crier / horn | |
| `action.write` | "Edit" buttons, "new journal entry", personal notes, the Art skill | dark blue feather, hard to see on dark panels | a light quill, or quill and inkpot | |
| `action.advance` | reserved for "Advance Character" | holy bolt | upward arrow / level-up burst | |
| `action.search` | map "misc" location, relationship-graph focus, telescope items | spyglass | fine for telescopes; see `loc.misc` and `action.target` below | |
| `gm.start-session` | Session menu and "Start session" | hunting horn | sunrise, hourglass or bell | |
| `gm.backup` | "Backup campaign" | wooden box | strongbox / chest | |
| `gm.atmosphere` | Tools > Atmosphere | frost wind | storm cloud, moon, or candle | |
| `gm.templates` | World > NPC Templates, "switch to minion view" on a sheet | stone statue | group of figures / mould / mannequin | |
| `gm.gamelog` | Tools > Game Log | written note | ledger or tally scroll | |
| `gm.reputation` | World > Reputation | symbol of kings | scales, handshake, or laurel | |
| `gm.audio` | Audio sidebar tab, music library title | drum | lute or horn | |
| `weapon.whip` | whip | a belt | coiled whip | |
| `weapon.sling` | sling, staff sling | a pouch | sling | |
| `weapon.net` | net, bolas, lasso, mancatcher | ensnare spell | net | |
| `weapon.pistol` | pistols | a rifle | pistol | |
| `weapon.dart` | darts, javelins | an arrow | dart or javelin | |
| `weapon.improvised` | improvised weapon | wrench | broken bottle / chair leg | |
| `item.rope` | rope, canvas, tent | a belt | coil of rope | |
| `item.tent` | tent, bedroll | a bag | tent or bedroll | |
| `item.lockpick` | lock picks | a key | lockpicks | |
| `item.pipe` | pipe and tobacco | a flute | smoking pipe | |
| `item.hook` | fish hooks, grappling hook | fishing icon | grappling hook | |
| `skill.row` | Row | fishing icon | oar or rowing boat | |
| `skill.sail` | Sail | spyglass | ship or ship's wheel | |
| `skill.swim` | Swim | water elemental | swimmer / waves | |
| `skill.climb` | Climb | running feet | climbing hook / cliff | |
| `skill.drive` | Drive | horse (same as Ride) | cart or wagon | |
| `skill.language` | Language | same book as the notebook | speech / runes tablet | |
| `skill.sleight-of-hand` | Sleight of Hand | a pouch | hand palming a coin / pickpocket | |
| `skill.secret-signs` | Secret Signs | rune stone | hand sign / chalk mark | |
| `condition.prone` | Prone | cowering cat | figure knocked down | |
| `condition.deafened` | Deafened | an ear | ringing ear / struck-through ear | |
| `condition.surprised` | Surprised | rogue surprise attack | exclamation / startled face | |

## 2. New icons: player app and shared screens

| Proposed name | Where it is used | Shown today | Ideal image | Your icon |
|---|---|---|---|---|
| `loc.inn` | map: inn and tavern locations | a key (`item.key`) | bed, tankard or inn sign | |
| `loc.house` | map: houses and districts | the map icon (`nav.map`) | house / rooftops | |
| `loc.temple` | map: temples | prayer spell (`skill.pray`) | temple, shrine or holy symbol | |
| `loc.physician` | map: doctors and physicians | a bandage (`skill.heal`) | physician's bag / mortar | |
| `loc.castle` | map: territories and strongholds | faction banner (`nav.reputation`) | castle or tower | |
| `loc.misc` | map: "misc" locations | spyglass (`action.search`) | map pin or flag | |
| `loc.note` | map: a player's own pinned notes | dark feather (`action.write`) | pinned note | |
| `loc.travel` | map: walking / travel time | boots (`item.boots`) | footprints or road | |
| `map.pin-small` | map selector: "N locations" count, shown at 14 px | the map icon, a blob at that size | a simple pin that reads at 14 px | |
| `map.scale` | map selector: "Nx scale" | nothing (emoji dropped) | ruler or measuring rope | |
| `faction.government` | reputation: government factions without an emblem | a scroll (`item.scroll`) | crown, seal or town hall | |
| `faction.noble` | reputation: noble houses without an emblem | a ring (`item.jewelry`) | coat of arms / signet | |
| `faction.guild` | reputation: guilds without an emblem | anvil (`skill.trade`) | guild crest / crossed tools | |
| `warn.danger` | calendar: Morrslieb "Danger!" badge | corruption icon (`stat.corruption`) | warning sign, green moon or skull moon | |
| `action.delete` | every Delete button: quest delete, user delete, template delete, track remove, playlist delete, roster "Del", journal delete | text, "×", or a skull (`stat.death`) in the template manager | trash bin, or a broken / burning scroll | |
| `action.bookmark` | codex: favourite an article | text glyphs ★ / ☆ | star or bookmark ribbon | |
| `action.reroll` | roll modals: Fortune and Corruption reroll buttons | text only | two dice / circular arrows | |
| `combat.critical` | critical-hit modal title, critical result in the roll modal | text only | blood splash or skull with blade | |
| `combat.fumble` | fumble modal title, fumble result in the roll modal | text only | broken sword | |
| `codex.talents` | codex index: Talents category | fate seal (`stat.fate`) | star medal / talent tree | |
| `codex.endeavours` | codex index: Endeavours | a hammer (`item.tool`) | calendar page / campfire | |
| `codex.magic` | codex index: Magic | wisp (`skill.channelling`) | spellbook or arcane rune | |
| `codex.qualities` | codex index: item Qualities and Flaws | a sword (`item.weapon`) | whetstone / maker's mark | |
| `codex.careers` | codex index: Careers | a scroll (`item.scroll`) | guild badge / tools of trade | |
| `codex.article` | codex index: anything else | a letter (`item.letter`) | plain page | |
| `mark.quality` | codex tags: an item quality | nothing (emoji dropped) | small green check / gem | |
| `mark.flaw` | codex tags: an item flaw | nothing (emoji dropped) | small crack / warning | |
| `mark.basic` | codex tags: basic skill | nothing (emoji dropped) | single chevron | |
| `mark.advanced` | codex tags: advanced skill | nothing (emoji dropped) | double chevron | |

## 3. New icons: GM app

| Proposed name | Where it is used | Shown today | Ideal image | Your icon |
|---|---|---|---|---|
| `gm.token` | roster: place / remove a character's token on the map; "token on map" mark | the map icon (`nav.map`) | pawn, miniature or banner pin | |
| `action.refresh` | shop "Restock" (per shop and all shops), music library "Rescan" | dice (`action.roll`) for restock, the character "↻" for rescan | circular arrows, or a crate being filled | |
| `action.duplicate` | template manager: Duplicate a template | a scroll (`item.scroll`) | two overlapping scrolls | |
| `action.folder` | music library: Select folder | a bag (`item.bag`) | open chest or folder | |
| `action.tag` | music library "Add Tags", audio sidebar Tags header | nothing (emoji dropped) | label / tag on a string | |
| `action.save` | journal manager Save | text only | wax seal or quill signing | |
| `action.target` | relationship graph: focus on a character | spyglass (`action.search`) | crosshair / target | |
| `audio.all-tracks` | music library: "All Tracks" row | codex book (`nav.codex`) | stack of music sheets | |
| `audio.playlist` | music library and audio sidebar: playlist rows | a scroll (`item.scroll`) | scroll with notes | |
| `shop.general` | shop lists: general store | coin pile (`action.shop`) | market stall / shop sign | |
| `shop.tavern` | shop lists: tavern | a drink (`item.drink`) | tankard or inn sign | |
| `shop.specialty` | shop lists: specialty shop | a gem (`item.gem`) | curio / rare trinket | |
| `shop.apothecary` | shop lists: apothecary | a potion (`item.potion`) | alembic or mortar | |
| `shop.other` | shop lists: unknown category | a bag or coin pile | generic shop front | |
| `lore.relationships` | "Relationship Web" button, graph title, "N ties" on cast cards, lore editor Relationships tab | a net (`weapon.net`) | spider web, knotted cord or linked rings | |
| `lore.portrait` | portrait placeholder on cast cards, in the graph and in the lore editor | a mask (`gm.dramatis`) or helmet (`nav.character`) | hooded silhouette / empty portrait frame | |
| `lore.motivation` | cast card: motivation chip | flames (`condition.ablaze`) | heart or burning torch | |
| `lore.psychology` | lore editor: Psychology tab | mind vision (`skill.intuition`) | head / mind | |
| `combat.attacker-critical` | combat resolver: "Attacker Critical!" button | health potion (`stat.wounds`) | bullseye or critical-strike burst | |
| `combat.shield` | combat resolver: "Defender Critical!" badge and the defender banner on a slot | `action.defend`, which reads as a weapon at 22 px | a plain shield | |
| `action.reset` | combat resolver: reset the GM modifier on a slot | the character "↺" | small circular arrow | |
| `mark.talent` | minion sheet: talent rows | a letter "T" badge | star or talent medal | |

## 4. Still emoji or drawn glyphs (optional)

These work today; replace them only if you want everything to be WoW art.

| Proposed names | Where | Shown today | Your icons |
|---|---|---|---|
| `season.winter`, `season.spring`, `season.summer`, `season.autumn` | calendar (both apps) | emoji ❄️ 🌸 ☀️ 🍂 | |
| `moon.new`, `moon.waxing-crescent`, `moon.first-quarter`, `moon.waxing-gibbous`, `moon.full`, `moon.waning-gibbous`, `moon.last-quarter`, `moon.waning-crescent` | calendar and the date widget (both apps) | moon-phase emoji | |
| `weather` | calendar weather line | emoji 🌤️ | |
| `media.play`, `media.pause`, `media.stop`, `media.next`, `media.previous`, `media.shuffle`, `media.repeat`, `media.volume`, `media.mute` | GM audio controls | small glyphs drawn in code on metal buttons | |
| `mark.visible` | GM calendar: "visible to players" mark on a day's event dot, shown at 12 px | the eye icon, barely legible at that size | |
