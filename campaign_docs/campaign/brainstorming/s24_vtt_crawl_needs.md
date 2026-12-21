# VTT needs for the Session 24 crawl

A statement of what the table needs, not a design. Data source: `campaign_docs/tools/data/session_24_crawl.mjs` (60 nodes, 88 tunnels, clock constants, tunnel types). The guide is generated from the same file.

## Player view
- **Fogged node map.** Nodes and tunnels appear as they are discovered. A node shows its French name once entered. From a discovered node the players see the mouths of its tunnels (type icon, no cost, no destination) until they walk them.
- **Positions.** Node coordinates are pixels on `ubersreik-map.jpg`, so the crawl can be drawn over or beside the town map. Zone G (south bank) is two nodes and can be an inset.
- **Tunnel types** shown distinctly: main, minor, gallery, crawl, flooded, collapsed, shaft, trapped, boat. Hidden tunnels do not exist for the players until the GM reveals them. One tunnel is one-way.
- **Party marker** on the current node, and a breadcrumb of the route taken.
- **Clock.** A day dial from 05:00 to 19:00 with the bells marked. Between in-fiction time checks the players see it blurred by an hour either side; the GM snaps it to exact when a node gives the hour.
- **Exits owned.** An exit the party has opened stays lit on the map.
- **Read-aloud.** The node's French text shown when it is entered (GM push).

## GM view
- Full map at all times, with costs on tunnels, node tags and the surface building above each node.
- **Tick controls.** Moving the party along a tunnel adds its cost; first entry to a node offers its event cost (waivable if they sneaked); a « search » button adds the node's search cost; manual +1 / −1 for failures and rests.
- **Alert track** 0–4 with its effects as a tooltip, a « bell cut » toggle that caps it at 3, and at 4 the blast marker moves from tick 28 to tick 26.
- **Blast marker and noon marker** (Ursula leaves) on the clock.
- **Memory decay.** A toggle « players are mapping on paper ». When off: on re-entering a node left more than four steps ago, prompt the GM for the test; on failure, add 1 tick and re-fog the destinations of that node's tunnels on the player view.
- **Trackers** kept beside the map: Ludwig's covering (Intact / Loose / Gone), ally roster with up / down / left behind, the lead coffer's contents, clues found (the thirteen in section 7 of the guide).
- **Per-node state:** cleared, searched, runner escaped, plug cleared.
- **Wahlund's cell** as a second marker with its own timetable once the party splits from him.

## Not needed
- Tactical maps, tokens for individual enemies, line of sight, initiative: fights stay in the existing combat tracker and theatre of the mind.
- Player-side editing of the map.

## Messages
One new server → client message carrying the players' view of the crawl (discovered nodes and tunnels, party position, blurred or exact clock, owned exits, current read-aloud). Everything else stays GM-side and persists with the campaign state.

## Open for the design conversation
- Whether the player map is drawn over the town map or as a separate schematic.
- How much of the clock blur is worth building versus the GM simply hiding the dial.
- Whether node read-alouds are pushed as text or only read at the table.
