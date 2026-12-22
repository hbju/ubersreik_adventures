import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ImageRun } from "../.docx-runtime/node_modules/docx/dist/index.mjs";
import {
  AlignmentType, Document, Footer, Header, PageNumber, Packer, Paragraph, TextRun,
  C, PAGE, run, body, h2, h3, bullet, step, gm, warning, absent, music, readAloud,
  timeBox, dataTable, labelDetailTable, qfr, prop, styles, numbering,
} from "./guide_kit.mjs";
import { CLOCK, ZONES, EDGE_TYPES, NODES, EDGES, KEY_ROUTES } from "./data/session_24_crawl.mjs";
import { route } from "./session_24_crawl_check.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const outputDir = path.resolve(here, "..", "output");
const TITLE = "Session 24 — The Evening Bell";

const c = [];
const section = (title) => { c.push(new Paragraph({ style: "CampaignHeading1", pageBreakBefore: c.length > 0, children: [run(title, { font: "Arial", size: 30, bold: true, color: C.red })] })); };
const p = (text) => c.push(body(text));

// ─────────────────────────────────────────────────────────────
// The GM map, drawn from the crawl data on the city map's own coordinates.
const byId = new Map(NODES.map((n) => [n.id, n]));
const EDGE_STYLE = {
  main: "stroke:#171512;stroke-width:5", minor: "stroke:#4a443a;stroke-width:2.5",
  gallery: "stroke:#1f4d78;stroke-width:3.5", crawl: "stroke:#4a443a;stroke-width:2;stroke-dasharray:3 5",
  flooded: "stroke:#2f7a8c;stroke-width:4;stroke-dasharray:9 5", collapsed: "stroke:#8a6a2a;stroke-width:4;stroke-dasharray:2 4",
  shaft: "stroke:#5c2d82;stroke-width:3;stroke-dasharray:10 3 2 3", trapped: "stroke:#b3261e;stroke-width:3.5",
  boat: "stroke:#2f7a8c;stroke-width:2;stroke-dasharray:2 6",
};
function buildMapSvg(filter, box, title) {
  const [x0, y0, x1, y1] = box;
  const k = 1500 / (x1 - x0);
  const W = 1500, H = Math.round((y1 - y0) * k) + 70;
  const X = (x) => ((x - x0) * k).toFixed(1), Y = (y) => ((y - y0) * k + 50).toFixed(1);
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const nodes = NODES.filter(filter);
  const ids = new Set(nodes.map((n) => n.id));
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#efe7d2"/>`;
  s += `<text x="20" y="32" font-family="Arial" font-size="24" font-weight="700" fill="#5c0011">${esc(title)}</text>`;
  for (const [a, b, type, cost, opt] of EDGES) {
    if (!ids.has(a) || !ids.has(b)) continue;
    const A = byId.get(a), B = byId.get(b);
    s += `<line x1="${X(A.x)}" y1="${Y(A.y)}" x2="${X(B.x)}" y2="${Y(B.y)}" style="${EDGE_STYLE[type]}" opacity="${opt.hidden ? 0.45 : 0.9}"/>`;
    const mx = (Number(X(A.x)) + Number(X(B.x))) / 2, my = (Number(Y(A.y)) + Number(Y(B.y))) / 2;
    s += `<text x="${mx.toFixed(1)}" y="${(my - 3).toFixed(1)}" font-family="Arial" font-size="12" fill="#333" text-anchor="middle" style="paint-order:stroke;stroke:#efe7d2;stroke-width:3px">${cost}${opt.hidden ? "?" : ""}${opt.oneway ? "↓" : ""}</text>`;
  }
  for (const n of nodes) {
    const big = n.tags.includes("setpiece");
    s += `<circle cx="${X(n.x)}" cy="${Y(n.y)}" r="${big ? 17 : 13}" fill="${ZONES[n.zone].color}" stroke="#efe7d2" stroke-width="2.5"/>`;
    s += `<text x="${X(n.x)}" y="${(Number(Y(n.y)) + 4).toFixed(1)}" font-family="Arial" font-size="${n.id.length > 2 ? 10 : 11}" font-weight="700" fill="#fff" text-anchor="middle">${n.id}</text>`;
    s += `<text x="${X(n.x)}" y="${(Number(Y(n.y)) + (big ? 31 : 27)).toFixed(1)}" font-family="Georgia" font-size="11.5" fill="#1a1a1a" text-anchor="middle" style="paint-order:stroke;stroke:#efe7d2;stroke-width:3px">${esc(n.name)}</text>`;
  }
  let lx = 20;
  for (const [type, st] of Object.entries(EDGE_STYLE)) {
    s += `<line x1="${lx}" y1="${H - 12}" x2="${lx + 34}" y2="${H - 12}" style="${st}"/><text x="${lx + 40}" y="${H - 8}" font-family="Arial" font-size="12" fill="#333">${type}</text>`;
    lx += 150;
  }
  return { svg: s + "</svg>", W, H };
}
const mapNorth = buildMapSvg((n) => n.zone !== "G", [1020, 540, 3090, 1640], "GM MAP — NORTH BANK. Numbers on tunnels are ticks; ? is hidden; big discs are set pieces.");
fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(path.join(outputDir, "session_24_crawl_map.svg"), mapNorth.svg);
let mapPng = null;
try {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: mapNorth.W, height: mapNorth.H }, deviceScaleFactor: 2 });
  await page.setContent(`<body style="margin:0">${mapNorth.svg}</body>`);
  mapPng = await page.screenshot({ type: "png" });
  await browser.close();
  fs.writeFileSync(path.join(outputDir, "session_24_crawl_map.png"), mapPng);
} catch (error) {
  console.warn(`Map not rasterised (${error.message.split("\n")[0]}); the SVG is in the output folder.`);
}

const ticksOf = (a, b) => route(a, b).ticks;
const clockAt = (tick) => { const m = 5 * 60 + tick * 30; return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };

// ─────────────────────────────────────────────────────────────
section("SESSION 24 — THE EVENING BELL");
c.push(body("Bezahltag 17th Sigmarzeit, evening → Sigmartag 18th, the evening bell", { font: "Arial", size: 28, bold: true, color: C.darkRed }));
c.push(timeBox("15:00–MIDNIGHT • FIVE PLAYERS (+ GUNNAR IF THE GUEST COMES) • THE LAST SESSION"));
c.push(readAloud("À Ubersreik, on dit que Sigmar compte les justes à la cloche du soir. Ce soir, quelqu’un d’autre comptera avec lui."));
c.push(labelDetailTable([
  ["Shape of the day", "Five vignettes, one per PC. The Guild before first light. The crawl: 60 nodes under the north bank, far more than they can see. The surface at the evening bell. Epilogue (written separately)."],
  ["The clock", `One tick = 30 minutes. The grate closes at 05:00 (tick 0). The device fires at 19:00 (tick ${CLOCK.ticksFromDawn}) on the seventh stroke of the evening bell, as the torch touches Geldrecht’s pyre. If they wait for Kaspar they go down at 09:00 and have 20 ticks.`],
  ["The two goals", "Wahlund wants Grey Seer Rasknitt, deep under the Precinct. The bomb is under the Watch Barracks at the top of Main Street, at the end of new galleries. From the old lair the two roads part. Doing both is possible only from a dawn start, with the hidden link and some luck."],
  ["What they do not know yet", "That the Barracks is the target. Eight places on the map can tell them (section 7). The old lair is where it becomes plain."],
  ["PC state going in", "Ludwig 10/10, Fate 2, Resilience 0, Corruption 2/6, eagle’s head complete today • Silas 12/13, Fate 2, Resilience 2, Corruption 8/7 (OVER) • Kaspar 9/15, Fate 1, Resilience 0, Corruption 7/7, no armour or weapons, lead talisman kept • Pieter 6/28, Fate 3, Resilience 0, Corruption 12/8 (OVER) • Thucydion 23/23, FATE 0, Resilience 1, Corruption 6/9."],
  ["Table business first", "Check Kaspar’s Fate on the sheet (1 or 2). State that Saif al-Janub was not on Kaspar at the Stiegler house and ask who carries it. Ask who carries Engel’s lead coffer and tongs: there is one coffer and two things worth putting in it."],
  ["Allies", "Wahlund, Melina, Anders, Mårten, Rickard; Gunnar; Ursula until noon; one of the Bastards of the Reik, chosen by the players."],
  ["Unchanged line", "Nothing is softened. A second mutation, a dead PC, a Barracks in rubble and a murdered apothecary are all acceptable endings to this campaign."],
]));
c.push(h2("Navigation"));
p("2 Previously • 3 Pacing • 4 Five Vignettes • 5 The Guild Before First Light • 6 Crawl Rules • 7 The Map at a Glance • 8 Node Catalogue • 9 Rasknitt • 10 The Bomb • 11 The Surface • 12 Epilogue • 13 Bestiary • 14 Music • 15 Player Props • 16 Tracking.");
c.push(gm("The crawl data (nodes, tunnels, costs) lives in campaign_docs/tools/data/session_24_crawl.mjs. The node catalogue and the map in this guide are generated from it, and the VTT feature should read the same file: change a cost there and both follow."));

// ─────────────────────────────────────────────────────────────
section("2. PREVIOUSLY…");
c.push(timeBox("0:00–0:10 AT THE TABLE • TABLE BUSINESS, THEN ABOUT 2 MINUTES OF READING"));
for (const text of [
  "Pieter, tu es descendu seul dans la fosse de l’Éperon d’Étain, et tu as battu le chien blanc. Il t’a fallu tout ce que tu avais. Dans l’escalier, Silvi t’a félicité du bout des lèvres et t’a donné un nom : Kurt Pfennig, le comptable d’Otto, et son second livre. Puis tu as croisé le regard d’Otto par-dessus l’arène, et tu es parti.",
  "Le lendemain, vous vous êtes retrouvés devant la grille des égouts de Sigmar. Pieter, tu as tout appris d’un coup : la chandellerie, la Coupe Pieuse, Ingrid qui y reste de son plein gré. Tu as dit que cela attendrait. Vous avez prévenu Gunnar. Felix a demandé trente couronnes, et vous ne les aviez pas.",
  "Le soir venu, Silas, tu es monté seul chez Elsa avec le nom de Pfennig. Elle l’a pris. Elle t’a gardé, aussi : le temps de vérifier, tu travailles dans le Dunkelfeucht, un homme à elle sur les talons. Tu as glissé un mot à ton frère.",
  "Kaspar, tu avais juré que tu n’irais pas. Tu y es allé. Otto t’attendait dans le salon de Johanna. Tu lui as pris une oreille. Il t’a pris tout le reste, et il t’a laissé pour mort sur le tapis.",
  "Ludwig, tu n’as pas montré ton visage. Tu as dormi sous la Guilde, dans le noir, là où personne ne regarde. Thucydion, Pieter, vous avez eu un lit à l’étage, et tard dans la nuit Wahlund est remonté des tunnels avec un blessé : « On part avant le jour. »",
  "Aucun de vous trois ne sait où sont Silas et Kaspar. Demain, c’est Sigmartag.",
]) c.push(readAloud(text));

// ─────────────────────────────────────────────────────────────
section("3. PACING");
c.push(dataTable(["TABLE", "IN THE FICTION", "WHAT"], [
  ["15:00–15:10", "—", "Table business. Recap."],
  ["15:10–16:00", "17th evening → 18th, 04:00", "Five vignettes: Silas, Kaspar, Pieter, Thucydion, Ludwig. Ten minutes each at most."],
  ["16:00–17:00", "04:00–05:00", "The Guild: Wahlund’s report, Giordano’s offer, Ursula and the bandages, the Kaspar decision, the grate."],
  ["17:00–19:00", "05:00 → about noon", "Crawl, first half: the outfall, the Magnus works, the old lair. Ursula leaves at noon."],
  ["19:00–19:30", "", "Meal break. Leave the map and the clock on screen."],
  ["19:30–21:45", "noon → 19:00", "Crawl, second half: the choice, one or both goals."],
  ["21:45–23:15", "18:00–19:30", "The surface: Rudi, the square, K&H, Cordelia’s street."],
  ["23:15–00:00", "after", "Epilogue, one PC at a time."],
], [1700, 2400, 5260]));
c.push(h2("If the table runs late"));
c.push(bullet("Compress", "Zone B. Past 18:30 at the table, any Magnus-works node that is not a clue or a personal scene is narrated in one sentence and costs its ticks."));
c.push(bullet("Never cut", "The vignettes, the choice at the lair, the last room of whichever goal they chose, the square, the epilogue."));
c.push(bullet("Hard rule", "At 21:45 real time the evening bell is one tick away wherever they are. Say so at 21:15."));

// ─────────────────────────────────────────────────────────────
section("4. FIVE VIGNETTES");
c.push(timeBox("17TH EVENING → SIGMARTAG, 04:00 • 50 MINUTES • ONE PLAYER AT A TIME"));
c.push(gm("Each vignette ends on the same three questions, asked slowly, to the player and nobody else. Let the others listen. Do not comment on the answers; write them down for the epilogue."));
c.push(prop([
  "Comment se sent ton personnage, là, maintenant ?",
  "À quoi pense-t-il ? Qu’est-ce qui lui tourne dans la tête ?",
  "Et demain soir, quand la cloche aura sonné : où croit-il qu’il sera ?",
]));

c.push(h2("Silas — the Dunkelfeucht, the 17th, after dark"));
c.push(readAloud("On t’a donné une soupente au-dessus d’un séchoir à filets. Elle sent le goudron et le poisson. Tu as recousu deux arcades, remis une épaule, arraché une dent, tout ce que tu avais laissé en plan depuis des semaines. L’homme d’Elsa s’appelle Brenz. Il s’est assis sur la seule chaise, devant la seule porte, et il taille un bout de bois sans te quitter des yeux. Par la lucarne, tu as vu passer Rolf, une fois, qui ne s’est pas retourné."));
c.push(gm("Rolf carried the note to the Guild this evening: Thucydion and Pieter know where Silas is and that he is watched, nothing more. Whether they come for him is their call; Ludwig’s face in the Dunkelfeucht and Otto’s men at every corner are the price."));
c.push(dataTable(["WAY OUT", "TEST", "WHAT IT COSTS LATER"], [
  ["Slip out", "Stealth Challenging (+0) by the lucarne and the net-poles. Failure: Brenz catches his ankle; it becomes violence or surrender.", "Elsa finds an empty garret and a true ledger. She is more amused than angry: epilogue, small."],
  ["Talk", "Charm Hard (−20), or Average if Silas offers Brenz something a barber-surgeon can give (his daughter’s cough, his own rotten molar).", "Brenz says Silas knocked him down. Silas owes Brenz, not Elsa."],
  ["Drug him", "Silas has the trade: Heal or Trade (Apothecary) Average (+20) and a shared flask.", "Brenz wakes at noon and says nothing to anyone, ever."],
  ["Violence", "A fight against one thug (WS 35, W 12, cudgel +6) in a room with one door.", "Elsa’s man, hurt or dead, on the day she chose to trust him. Epilogue, large."],
], [1500, 4300, 3560]));
c.push(absent("If Silas does not get out tonight: Elsa finishes with Pfennig’s ledger at noon and lets him go with a nod. His player runs Melina until then; Silas joins at the party’s position at 13:00 plus one tick per Alert level, guided by Fritz Vogelman."));

c.push(h2("Kaspar — Doktor Grat’s table, the small hours"));
c.push(readAloud("Tu ne te réveilles pas. Pas encore. Mais tu rêves, et c’est presque pire. Une lampe à huile. Une odeur de vinaigre et d’autre chose, plus douce. Des mains fraîches qui te retournent comme un quartier de viande. Une voix de femme, ravie : « Trois côtes, la clavicule, et il respire. C’est admirable. » Plus loin, une autre voix, que tu connais depuis l’enfance, qui demande combien. Et dans ta bouche, encore, ce goût de cuivre : l’oreille d’Otto."));
c.push(gm("Kaspar does not act in this scene. His player answers the three questions for a man who is unconscious: that is the point of asking. He wakes at 09:00 (see the Guild). Grat treats him honestly; her only words when he wakes: « La dame a déjà payé. Elle n’a pas laissé de nom. Elle n’en avait pas besoin, n’est-ce pas ? »"));

c.push(h2("Pieter — a bed at the Guild"));
c.push(readAloud("Le lit est trop court. Tes pieds dépassent. En bas, les chiens de la Guilde grognent dans leur sommeil. Tu as six endroits du corps qui te lancent chacun à son tour, comme des gens qui font la queue. Et quand tu fermes les yeux ce n’est pas le chien blanc que tu vois. C’est une maison de thé, derrière le Temple, à dix minutes d’ici. Tu as dit que ça attendrait."));
c.push(gm("6 Wounds of 28 and four points over his Corruption threshold. If Silas is back before dawn and is asked, one Heal test before the descent. Pieter’s purse (9 GC 10/-) is the party’s only money."));

c.push(h2("Thucydion — the Guild’s taproom, awake"));
c.push(readAloud("Tu ne dors pas. Les tiens dorment peu, et toi moins que les autres depuis quelque temps. Sur la table, la carte de Wahlund, sa craie, une chandelle. Au-dessus de la cheminée, le requin de l’enseigne te regarde avec la moitié d’un rat dans la gueule. C’est toi qui leur as dit de rester. Devant la caserne, il y a deux jours, ils parlaient tous de partir, et c’est toi qui as dit : on finit. Tu n’as plus rien en réserve. Tu le sais mieux que personne."));
c.push(gm("No Fate. If the player asks what Thucydion has learned about the tunnels by watching Wahlund draw, give him the rule of runners (section 6) as something he worked out himself."));

c.push(h2("Ludwig — under the Guild, the last change"));
c.push(readAloud("Tu te réveilles parce que tu as froid au visage. Non. Parce que tu n’as plus froid au visage. Tu ne sens plus l’air sur tes joues. Tu lèves la main, dans le noir, et tes doigts rencontrent quelque chose de lisse et de dur, là où était ta bouche. Plus haut, c’est doux. C’est très doux. Ça se couche sous ta paume et ça se redresse quand tu l’enlèves."));
c.push(readAloud("Il y a une lanterne. Tu mets longtemps à l’allumer. L’eau du collecteur est noire et presque immobile, et elle te rend ce qu’elle voit : un bec couleur de corne, recourbé, fait pour déchirer. Deux yeux ronds, jaunes, qui ne clignent pas comme clignaient les tiens. Des plumes brunes jusqu’au col de ta chemise. Tu ouvres la bouche pour dire ton nom. Ce qui sort n’est pas ton nom. Et le plus étrange, Ludwig, c’est que tu vois le fond de l’égout comme en plein jour, jusqu’à la dernière brique."));
c.push(gm("The mutation is complete: Bestial Face (eagle). Fellowship −20 in all, Fear 2 to anyone who sees it unprepared, Acute Sense (Sight) and no penalty for dim light. He speaks, hoarsely. Ask how he covers it: bandages, a hood, a rat catcher’s leather mask from the Guild stores. Whatever he chooses starts the bandage track (section 6) at « Intact »."));
c.push(music("Silas: silence, and the scrape of Brenz’s knife on wood. Kaspar: “Lipstick to Void” — Mica Levi (Under the Skin). Pieter: silence. Thucydion: “12 Hours Before” — Hildur Guðnadóttir (Chernobyl). Ludwig: “Reborn” — Colin Stetson (Hereditary), started on the second read-aloud."));

// ─────────────────────────────────────────────────────────────
section("5. THE GUILD BEFORE FIRST LIGHT");
c.push(timeBox("SIGMARTAG, 04:00–05:00 • ONE HOUR AT THE TABLE"));
c.push(readAloud("La salle de la Guilde sent le chien mouillé et l’huile de lampe. Wahlund a poussé les tables. Sur le plancher, à la craie, il a dessiné la rive nord : le rempart, le pont, la Grand-Rue. Mårten a le bras bandé. Anders compte des carreaux d’arbalète, de sa main valide. Melina graisse une serrure. Personne ne parle fort. Dehors, il fait encore nuit, et c’est le jour de Sigmar."));
c.push(h2("Wahlund’s report"));
c.push(qfr("Wahlund", "Ils ont bouché tous les regards de la ville cette nuit. Par en dessous. On ne descend plus nulle part, sauf par une bouche : la Magnusschleuse, hors les murs, côté nord. Et celle-là, ils la gardent."));
c.push(qfr("Wahlund", "L’ancien repaire est vide. Ils ont tout déménagé. Deux pistes en partent. Des galeries neuves, vers le sud-ouest, sous la vieille ville : c’est par là que va leur machine. Et une descente vers le nord-ouest, sous la Précincte. C’est là qu’il est. Je l’ai senti hier comme on sent l’orage."));
c.push(qfr("Wahlund", "Je vous dois la vie. Je descends avec vous jusqu’au repaire. Après, je vais au nord. Je ne vous demande pas de me suivre. Je vous le dis pour que vous ne soyez pas surpris."));
c.push(gm("Wahlund does not know where the galleries end and does not much care. He will say « sous la vieille ville » and no more, because that is all he knows. If asked what the machine is for, Melina answers: « Pour ce qu’il y a au bout de la galerie. » The route out is fixed: the Guild grate gives onto the Sigmar collector, which leads outside the walls at the Sigmarschleuse; then two skiffs across the Teufel."));
c.push(h2("Giordano at the door"));
c.push(readAloud("On frappe. Trois coups, puis deux. Sur le seuil, un petit homme en pourpoint noir, une serviette de cuir sous le bras, qui s’essuie les pieds avec soin avant d’entrer dans une taverne à rats."));
c.push(qfr("Giordano", "Dame Kreutzhame me prie de vous dire qu’elle ne vous doit rien. Elle me prie aussi de vous dire qu’elle a payé pour une épée. Une seule. Je vous laisse choisir laquelle, c’est la partie de mon métier que je préfère."));
c.push(dataTable(["THE BASTARD", "WHAT THE PARTY GETS", "WHEN THEY FALL"], [
  ["Leif Vilsson", "Ribs strapped, shield up. Twice, he takes a blow meant for a PC or an ally (declare after the damage is rolled).", "On the third. He does not complain about it."],
  ["Gaenefys Feyhand", "The bow. Twice in the day she drops a runner before it reaches its hole, no roll. She sees in the dark as Thucydion does.", "The first time she is caught in melee."],
  ["Giordano Impiegato", "No fighter. He reads claw-signs, names the building on the lair map, and three times in the day tells the party what lies in an adjacent node before they enter it.", "He stays behind anything with a door."],
], [2000, 4960, 2400]));
c.push(h3("Giordano’s lesson — given whoever is chosen"));
c.push(qfr("Giordano", "J’ai vu Miragliano. Écoutez-moi deux minutes et vous vivrez peut-être jusqu’au soir. Un : ils ne se battent jamais pour gagner, ils se battent pour qu’un seul s’échappe et prévienne les autres. Tuez le coureur d’abord. Deux : ils dorment le jour. Trois : la pierre verte. N’y touchez pas, ne la respirez pas, ne la regardez pas trop longtemps. Quatre : s’il y a une cloche, c’est elle qu’il faut tuer."));
c.push(gm("That is the Alert rule, the warren, the Corruption nodes and the bell hall, said in the fiction. Silvi’s gesture is final: she paid Giordano’s reduced fee out of her own strongbox and wants nothing said about it. Old Hamm is at the Crosses’ watch-hole under the Crooked Hammer (node B12)."));
c.push(h2("Ursula"));
c.push(readAloud("Elle est arrivée sans que les chiens aboient. Manteau de cuir, chapeau à large bord, le vieux pistolet rouillé à la ceinture. Elle fait le tour de la salle du regard, compte, s’arrête sur Ludwig. Sur ce qui couvre le visage de Ludwig."));
c.push(qfr("Ursula", "Je dois être sur l’estrade de la Garde à la cloche du soir, et aux préparatifs dès midi. Vous avez ma matinée. Montrez-moi quelque chose qui la vaille."));
c.push(qfr("Ursula", "Celui-là. Qu’est-ce qu’il a ?"));
c.push(gm("Someone must answer. Burns from the Red Moon, Ratte Fever sores, a rat catcher’s mask against the miasma: Charm or a good lie, opposed by her Intuition 55. Success: she lets it lie until the bandages slip. Failure: she says nothing, and stays within two paces of Ludwig all morning with her hand near the pistol. If the face is ever bare in front of her: section 6, the bandage track."));
c.push(h2("The count, and the empty places"));
p("Gunnar is at the door with his axe across his knees; he has been there since midnight. Count aloud who is in the room. Two are not: Silas (unless he got out) and Kaspar. Rolf’s note explains one. Nothing explains the other.");
c.push(dataTable(["DECISION", "WHAT HAPPENS", "COST"], [
  ["Leave at first light", "Kaspar’s player takes Gunnar (or Melina if the guest plays Gunnar). Kaspar wakes at 09:00, reaches the Guild at 09:30 in a borrowed shirt; Fritz Vogelman arms him from the racks (leather jack, a sword) and guides him down.", "Kaspar joins at the party’s position at 11:00 (tick 12), plus one tick per Alert level. Full 28 ticks."],
  ["Wait for Kaspar", "They search or they sit. At 09:00 a Physicians’ Guild porter brings a man who can barely stand to the door.", "They go down at 09:00: 20 ticks. Wahlund does not wait (below). The mist is gone: no stealth on the river crossing."],
  ["Go and find him", "They have no lead. The Stiegler house is shuttered and nobody answers. An hour lost per place tried.", "As waiting, and Ludwig is out in the streets in daylight."],
], [1900, 4860, 2600]));
c.push(absent("If they wait: Wahlund goes down at first light with his four and chalks his way (a shark’s fin at each turning). He clears the outfall and the lair’s rearguard at a cost: one rat gets away (Alert starts at 1) and Rickard is carried. He waits at the old lair until 14:00, then goes north alone. A party that reaches the lair after that follows chalk and blood."));
c.push(readAloud("La grille. Melina tourne la clef. Derrière vous, les chiens se mettent à hurler tous ensemble, comme ils hurlent à la mort. Devant, le noir. Et très loin au-dessus, étouffée par trente pieds de terre et de pavés, la première cloche de Sigmartag."));
c.push(music("The room: “Father” — Olivier Derivière (A Plague Tale: Innocence). Giordano: nothing. The grate: “The Door” — Hildur Guðnadóttir (Chernobyl)."));

// ─────────────────────────────────────────────────────────────
section("6. CRAWL RULES");
c.push(timeBox("ONE PAGE TO KEEP OPEN • EVERYTHING HERE IS ALSO WHAT THE VTT TRACKS"));
c.push(h2("The clock"));
c.push(bullet("Tick", "30 minutes. The grate closes at tick 0 (05:00). The crossing puts them at the Magnusschleuse at tick 2 (06:00)."));
c.push(bullet("Tunnels", "Each traversal of a tunnel costs its number (0, 1 or 2), every time, in either direction."));
c.push(bullet("Nodes", "The first entry into a node costs its event (0, 1 or 2): the fight or obstacle that cannot be skipped. Passing it by Stealth or guile brings the cost to 0. Searching a node is optional and costs what the entry says, almost always 1."));
c.push(bullet("Failures", "A failed tunnel test costs 1 more tick (and what the tunnel type says). A dead end costs the way in and the way out."));
c.push(bullet("Time checks", "The players see the clock only when the fiction gives it: the bridge bell (B11), the Horologists’ clock (S3), daylight (B17), the drums (S7), the well (N1), the Bank’s clerk (S9), Old Hamm (B12). Between those, the VTT clock shows a blur of an hour either side."));
c.push(bullet("Noon (tick 14)", "Ursula leaves by the nearest exit the party owns."));
c.push(bullet(`The evening bell (tick ${CLOCK.ticksFromDawn})`, "Seven strokes. On the seventh, the device fires."));
c.push(h2("Tunnel types"));
c.push(dataTable(["TYPE", "RULE"], Object.values(EDGE_TYPES).map((t) => [t.label, t.rule]), [1900, 7460]));
c.push(h2("Alert"));
c.push(dataTable(["ALERT", "WHAT CHANGES"], [
  ["0", "They do not know you are here. Sentries doze. Main collectors are empty."],
  ["1", "Patrols on the main collectors (1–3 on 1d10 per traversal). Every Skaven fight has one more Clanrat."],
  ["2", "Traps re-armed behind the party: a tunnel already walked is trapped again on the way back. A patrol crosses the bridge rotunda every other tick. Albrecht Kohl, if left in the cages, is killed."],
  ["3", "The bell rings (unless its clapper was cut). Two more Clanrats in every fight. Two more Stormvermin with the Engineer. Rasknitt has his escape prepared: he flees at three-quarters Wounds, not half."],
  ["4", `The Engineer stops waiting for the bell: the device fires ${CLOCK.alertFourAdvance} ticks early, at 18:00, before the square is full.`],
], [1100, 8260]));
c.push(bullet("Alert rises by 1", "each time a Skaven gets away from a fight; each blackpowder shot or collapse outside a set piece; each time the entry says so."));
c.push(bullet("The runner", "In every fight at a node tagged rat-run, one Skaven breaks for the hole at the start of round 2 (or when half have fallen). To stop it, a PC or ally must give up their action that round and win an Opposed Athletics or Melee test against its Agility 35, or hit it with a ranged attack at −10. Gaenefys or Anders can each do it without a roll, as their cards say."));
c.push(bullet("The bell", "Cutting the clapper in the bell hall (N15) caps Alert at 3 for the rest of the day."));
c.push(h2("Finding the way back"));
p("If no player is keeping a paper map at the table, the party forgets. Each time they return to a node they left more than four steps ago, the lead PC tests Navigation, or Intuition at −10. A rat catcher at the front gives +20; Mårten passes it for them once. On a failure they lose 1 tick, and on the VTT the tunnels out of that node lose their destinations: they see the mouths, not where they lead. A player with a real pencil map never tests. Tell them this rule at the grate, once, and not again.");
c.push(h2("Rest"));
p("A rest takes 2 ticks and a node where nothing comes: the collapsed refuge (B7), the sunken chapel (B16), the dwarf gallery (N5), or any cleared dead end at Alert 0–1. It removes Fatigued, lets Silas make one Heal test per patient (Wounds equal to his Intelligence Bonus plus SL), and lets everyone eat. It does not restore Fate, Resilience or Resolve.");
c.push(h2("Corruption"));
c.push(bullet("Minor", "Cool or Endurance Average (+20), or gain 1 point."));
c.push(bullet("Moderate", "Endurance Challenging (+0), or gain 2 points."));
c.push(bullet("Lead talismans", "Thucydion, Kaspar and Ludwig each ignore one gain, once."));
c.push(bullet("Over the threshold", "Pieter and Silas test Endurance on every point gained, Kaspar from his first. Failure is a mutation, rolled at once and played at once. Resilience may be spent to refuse it; only Silas and Thucydion have any."));
c.push(h2("Ludwig’s covering"));
c.push(dataTable(["STATE", "WHAT IT MEANS"], [
  ["Intact", "A bandaged man. Nobody looks twice."],
  ["Loose", "Feathers at the collar, the line of the beak under the cloth. Anyone within arm’s reach tests Perception Average (+20) once. Ursula tests every tick."],
  ["Gone", "An eagle’s head on a man’s shoulders. Fear 2 for every ally who has not seen it before."],
], [1400, 7960]));
c.push(bullet("It goes down one state", "on any hit to Ludwig’s Head location; on a failed test in a flooded tunnel or a crawlspace; on any fire or Ablaze; in the siphon (two states)."));
c.push(bullet("Rewrapping", "1 tick, out of sight of anyone who must not know, and something to wrap with."));
c.push(dataTable(["WHO SEES", "WHAT THEY DO"], [
  ["Ursula", "Draws. « Écartez-vous de ça. » One exchange of words, no more: Charm Very Hard (−30), or Pieter or Thucydion physically between them. If it fails she fires (BS 55, +9, Impale), and whether or not Ludwig drops she leaves at once by the nearest exit. She will be on the platform tonight and she will have a description. If it holds she leaves anyway, and says: « Après la cloche. »"],
  ["Wahlund and his men", "Wahlund looks a long time. « J’ai vu pire porter une mitre. » Nothing changes. Melina crosses herself to Manann, the wrong way round."],
  ["Gunnar", "Puts his hand on his axe, and keeps it there, and does nothing. « Après les rats. » He means it both ways."],
  ["The Bastard", "Leif spits and keeps his shield between them. Gaenefys nocks and waits for a reason. Giordano asks, with interest, whether it hurts."],
], [2000, 7360]));
c.push(h2("Allies"));
p("Allies are not rolled for. Each has one thing they do, and each is out of the day when the players assign them a hit: in any fight where a PC would be dropped, or once per set piece when you say « ils prennent le flanc », the players choose an ally who goes down instead. A fallen ally must be carried (one PC or ally loses their hands, +1 tick on shafts and crawls) or left where they lie.");
c.push(dataTable(["ALLY", "ONCE IN THE DAY (UNLESS STATED)", "NOTE"], [
  ["Wahlund", "At the sanctum: the prayer to Stromfels (section 9).", "Goes north from the lair whatever the party does."],
  ["Melina Heilbronn", "Always: +20 to find traps when she walks in front.", "Stays with the PCs if they ask her to; she owes them more than she owes him."],
  ["Anders de Geer", "Stops one runner, no roll (one-handed crossbow).", "Splinted arm. Cannot climb unaided: +1 tick on shafts."],
  ["Mårten Stormdal", "Passes one way-back test for the party.", "Lightly wounded. First to fall if nobody chooses."],
  ["Rickard Blomberg", "Clears one collapsed tunnel without a test.", ""],
  ["Gunnar Brederson", "Player character for the guest or for Kaspar’s player: use his Session 15 sheet. Reads Khazalid; cartographer.", "A Slayer does not retreat from a Rat Ogre. Ever."],
  ["Ursula Marbad", "One pistol shot that kills anything short of a named enemy.", "Leaves at noon. Shoots Vielfrass on sight."],
  ["The Bastard", "As chosen at the Guild.", ""],
], [2000, 4460, 2900]));
c.push(warning("If the party splits from Wahlund at the lair, ask each ally in turn, aloud, whom they follow. Wahlund, Anders, Mårten and Rickard go north. Melina hesitates: she goes where a PC asks her to go. Gunnar and the Bastard stay with the PCs."));
c.push(h2("Ways out"));
p("Every manhole is plugged from below; a plug can be cleared from below in 1 tick (B2, S7). The other ways up: the outfall (A1), the smugglers’ boat (B13), the Gilded Cage cellar (S6), the North Temple crypt (N9), the military tunnel (N11, into the arms of the garrison), and the gaol stair above the bomb chamber (S12). On the VTT an exit the party has opened stays lit.");

// ─────────────────────────────────────────────────────────────
section("7. THE MAP AT A GLANCE");
if (mapPng) {
  const w = 624, h = Math.round(w * mapNorth.H / mapNorth.W);
  c.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [new ImageRun({ type: "png", data: mapPng, transformation: { width: w, height: h } })] }));
  p("Full-size copy: campaign_docs/output/session_24_crawl_map.png (and .svg). Positions are the real ones on the town map: each node sits under the building named in its entry.");
} else {
  p("The GM map is in campaign_docs/output/session_24_crawl_map.svg. Positions are the real ones on the town map: each node sits under the building named in its entry.");
}
c.push(h2("Zones"));
c.push(dataTable(["ZONE", "NODES", "WHAT IT IS"], [
  ["G — the way out", "2", "The Guild grate and the Sigmarschleuse. South bank. Two ticks, no danger, and the plugged manholes."],
  ["A — the Magnusschleuse", "4", "The only open mouth on the north bank. Trapped, guarded, and the first lesson in runners."],
  ["B — Magnus works", "20", "The municipal sewers under the Artisans’ Quarter, Wizards’ Way and the bridgehead. Three roads west and north. Most of the personal scenes are here: Cordelia, Johanna, the Seven Veils, Satrioli’s, Vielfrass, Old Hamm, Werner’s men."],
  ["L — the old lair", "5", "Under the north wall. The map, the turnkey, the drawings. The choice."],
  ["N — the deep north", "15", "Down under the Precinct to the Grey Seer. Slave pens, breeders, the warpstone works, the warren, the fault, the gate. The dwarf gallery in the wall is the quiet way."],
  ["S — the south galleries", "14", "Fresh-dug under the Magnustor to the Barracks. K&H’s den, the Baron’s grain, Kaspar’s armour, the powder, the sap, the chamber under the gaol."],
], [2300, 900, 6160]));
c.push(h2("Distances by the best route"));
c.push(dataTable(["STRETCH", "TICKS", "BY"], KEY_ROUTES.map(([a, b, label]) => { const r = route(a, b); return [label, String(r.ticks), r.path.join(" → ")]; }), [3300, 900, 5160]));
const tLair = 2 + byId.get("A1").cost + ticksOf("A1", "L2");
const tOne = tLair + ticksOf("L2", "S12");
const tBoth = tLair + ticksOf("L2", "N12") + ticksOf("N12", "S12");
p(`Counted with every unavoidable fight and no search. From a dawn start the party stands in the old lair at tick ${tLair} (${clockAt(tLair)}), can reach either goal by tick ${tOne} (${clockAt(tOne)}), and both, through the hidden link, by tick ${tBoth} (${clockAt(tBoth)}): ${CLOCK.ticksFromDawn - tBoth} ticks of slack in the whole day, before a single search, rest, wrong turn or failed test. Waiting for Kaspar adds 8 to all of these: one goal at tick ${tOne + 8}, and no second.`);
c.push(h2("Where the truth can be found"));
c.push(dataTable(["NODE", "WHAT IT GIVES", "WEIGHT"], [
  ["B10 — Vielfrass", "« Ils creusent sous ma caserne. »", "The word, from a madman."],
  ["B12 — Old Hamm", "Dwarfs hear digging north of the Halls of Justice.", "A direction."],
  ["B17 — the runaway slave", "The Engineer works for the mask-things; the Seer wants the castle.", "The two goals are not one."],
  ["L2 — the lair map", "A red spiral on the Barracks; a line to a horned sign under the Precinct.", "Where the choice is made."],
  ["L3 — Albrecht Kohl", "They came up through the floor of the lower cell.", "A witness."],
  ["L4 — the drawings", "It fires on the evening bell. How to stop it.", "When, and how."],
  ["B20 — Rudi’s message", "The hour, the square, the emptied cells.", "Everything, at the far end of the map."],
  ["S3 — the order book", "A seven-stroke striking train is missing.", "When."],
  ["S4 — the den", "Lotte, Gerhard, Ludendorf, Pfeffer.", "Who and why."],
  ["S10 / N13 — the sound", "Thucydion knows it.", "Certainty."],
  ["N11 — the breach", "The Seer’s real work is the garrison tunnel.", "What Wahlund’s war is actually about."],
  ["N12 — the Seer’s letters", "The bargain, in a woman’s hand.", "Who and why, from the other side."],
  ["S13 — the Ludendorf file", "Ensign A. Pfeffer, acting officer.", "Proof for a crowd."],
], [2500, 4660, 2200]));
c.push(warning("Do not add a clue they have not walked to. If they reach the lair, search nothing, and follow Wahlund north because he is the one who knows the way, then the Barracks falls tonight and they learn why from the Seer’s letters or from the square. That is a legitimate ending."));

// ─────────────────────────────────────────────────────────────
section("8. NODE CATALOGUE");
c.push(gm("Each entry: the building above, the cost of entering, the cost of searching, then what is read and what is true. « Ways on » lists every tunnel with its type and cost. Skaven numbers are for Alert 0; add as the Alert table says."));
const TAG_LABEL = { fight: "fight", clue: "clue", corruption: "Corruption", manhole: "plugged manhole", exit: "way out", rest: "safe rest", ratrun: "rat-run (runner)", personal: "personal scene", deadend: "dead end", setpiece: "SET PIECE" };
const exitsOf = (id) => {
  const out = [];
  for (const [a, b, type, cost, opt, line] of EDGES) {
    if (a === id) out.push([b, type, cost, opt, line]);
    else if (b === id && !opt.oneway) out.push([a, type, cost, opt, line]);
  }
  return out;
};
const ZONE_MUSIC = {
  G: "“Corridors” — Hildur Guðnadóttir (Chernobyl).",
  A: "“Down the Pipe” — David Julyan (The Descent). First blood: “The Skaven Come Out To Play” — Jesper Kyd (Warhammer: End Times – Vermintide).",
  B: "“Pump Room” — Hildur Guðnadóttir (Chernobyl) on a loop. Vielfrass: “Love” — Mica Levi (Under the Skin). The chapel, Johanna: silence.",
  L: "“The Lair” — David Julyan (The Descent). Skritt: “Skaven Camp Located” — Jesper Kyd (Vermintide). The map: cut the music.",
  N: "“The Bone Dam” — David Julyan (The Descent). The warren: silence, whispered. The gate: “Rat Ogre” — Jesper Kyd (Vermintide).",
  S: "“Tunnels & Dynamite” — Jesper Kyd (Vermintide). The den: silence, then “Orphans” — Olivier Derivière (A Plague Tale: Innocence). The sap: “Brothers in Arms” — Junkie XL (Mad Max: Fury Road).",
};
for (const [zoneId, zone] of Object.entries(ZONES)) {
  c.push(h2(`Zone ${zoneId} — ${zone.name}`));
  c.push(music(ZONE_MUSIC[zoneId]));
  for (const n of NODES.filter((x) => x.zone === zoneId)) {
    c.push(h3(`${n.id} — ${n.name}`));
    const tags = n.tags.map((t) => TAG_LABEL[t]).join(" • ");
    c.push(new Paragraph({ keepNext: true, spacing: { before: 0, after: 60, line: 250 }, children: [
      run("Above: ", { font: "Arial", size: 18, bold: true, color: C.grey }), run(n.above + "  ", { font: "Arial", size: 18, color: C.grey }),
      run(`Entry ${n.cost} • Search ${n.search || "—"}${tags ? " • " + tags : ""}`, { font: "Arial", size: 18, bold: true, color: C.green }),
    ] }));
    c.push(readAloud(n.read));
    c.push(body(n.gm));
    c.push(new Paragraph({ spacing: { before: 20, after: 120, line: 240 }, indent: { left: 240 }, children: [
      run("Ways on: ", { font: "Arial", size: 18, bold: true, color: C.blue }),
      ...exitsOf(n.id).flatMap(([to, type, cost, opt, line], i) => [
        run(`${i ? "  •  " : ""}${to} `, { font: "Arial", size: 18, bold: true }),
        run(`(${EDGE_TYPES[type].label.toLowerCase()}, ${cost}${opt.hidden ? ", hidden" : ""}${opt.oneway ? ", one way" : ""}) ${line}`, { font: "Arial", size: 18, color: C.grey }),
      ]),
    ] }));
  }
}

// ─────────────────────────────────────────────────────────────
section("9. RASKNITT");
c.push(timeBox("NODE N12 • THE SANCTUM UNDER MAGNUS’S TOWER • 2 TICKS"));
c.push(h2("Wahlund’s timetable"));
c.push(bullet("With the PCs", "He goes at their pace and by their choices, and he is at the sanctum when they are."));
c.push(bullet("Without them", "From the moment they part at the lair: he is at the Vermin Gate 6 ticks later and loses two men taking it; he is in the sanctum 2 ticks after that; the fight lasts 2 ticks."));
c.push(bullet("PCs arrive during those 2 ticks", "They come in on a battle half lost: Wahlund and one man standing, the Rat Ogre dead, one bodyguard left, Rasknitt at full Wounds and laughing."));
c.push(bullet("PCs arrive after", "The cell is dead. Rasknitt is at three-quarters Wounds, alone with one bodyguard, packing: he is leaving by the breach (N11). Wahlund is against the wall with a hand on his belly and a few minutes left."));
c.push(absent("If no PC ever comes: one survivor crawls back to the Guild after dark. Melina, if she went north; otherwise Anders. Rasknitt finishes his breach within the week. That is the next campaign’s problem, and Black Rock’s."));
c.push(h2("The fight"));
c.push(dataTable(["WHO", "PROFILE", "DOES"], [
  ["Grey Seer Rasknitt", "WS 40, T 45, I 55, WP 75, W 22. Staff +7. The first two hits on him each fight are halved (the Horned Rat’s favour).", "Round 1: Death Frenzy on the Rat Ogre (+1 attack, immune to Fear). Then Warp Lightning: Damage +10, ignores armour, arcs to a second target within 2 yards at +6; twice in the fight. Skitterleap away at half Wounds (three-quarters at Alert 3)."],
  ["Two Stormvermin", "Bestiary. They die where they stand.", "Keep the PCs off the throne."],
  ["The Rat Ogre", "Bestiary, 32 W. On a chain bolted to the floor: 4 yards of reach.", "The chain can be cut (Hard to hit, 12 damage in one blow) to loose it on its masters, or the bolt can be the place nobody stands."],
], [2000, 3600, 3760]));
c.push(bullet("The altar stone", "If the warpstone at N10 was taken in the coffer, Rasknitt cannot Skitterleap and has one Warp Lightning, not two. He must run on his feet, toward the breach."));
c.push(bullet("Corruption", "Moderate for everyone at the start of the fight; Minor again for anyone struck by lightning."));
c.push(h2("The prayer"));
c.push(readAloud("Wahlund est à genoux. Il a ouvert sa chemise, et vous voyez enfin ce que ses tatouages dessinaient depuis le début : des vagues, oui, mais sous les vagues, des ailerons, des gueules, des rangées de dents. Il ne prie pas Manann. Il n’a jamais prié Manann. Le nom qu’il hurle, vous l’avez entendu dans des histoires de naufrageurs, et on vous a appris à cracher quand on le prononce. L’eau monte du sol. Elle est salée. Elle sent le large. Et dedans, quelque chose tourne."));
c.push(gm("Once, when Rasknitt first tries to leave or when Wahlund falls: Stromfels answers. Rasknitt loses his next action and cannot Skitterleap this fight; everything Skaven in the room takes 1d10+4. Every PC who sees it: Corruption Minor is NOT called for (Stromfels is proscribed, not Ruinous), but they now know what they rescued on Magnustag and what they have been sleeping beside. If Ursula were here she would shoot him. She is not here. What the PCs do with the knowledge is the epilogue’s."));
c.push(h2("If Rasknitt dies"));
p("His staff, a pouch of warpstone tokens (Corruption Moderate to carry without lead), 23 GC in mixed coin, and the letters (section 15). The Skaven under Ubersreik lose their head: Alert drops to 0 and stays there, the bell is not rung, and the Engineer hears nothing of it. He goes on counting. Killing the Seer does not stop the bomb.");
c.push(music("“Humanity (Part II)” — Ennio Morricone (The Thing) until he speaks. The fight: “Rat Ogre” — Jesper Kyd (Vermintide). The prayer: “Vichnaya Pamyat” — Homin Lviv Municipal Choir (Chernobyl), loud."));

// ─────────────────────────────────────────────────────────────
section("10. THE BOMB");
c.push(timeBox("NODE S12 • UNDER THE GAOL • 2 TICKS"));
c.push(dataTable(["WHO", "PROFILE", "DOES"], [
  ["Warlock Engineer Vrisk", "WS 35, BS 55, T 35, I 50, W 14, Armour 2 (apron and harness). Warplock pistol +9, ignores 1 AP, one shot then a round to reload.", "Will not leave the device. At 3 Wounds or fewer he lunges for the firing lever: Opposed Initiative against whoever is nearest, or a hit that drops him first. Once: warp discharge, everyone within 2 yards takes 1d10+6 ignoring armour, Corruption Minor."],
  ["Two apprentices", "Clanrats with one warplock shot each (+8).", "Shoot, then run for the sap. They are runners."],
  ["Two Stormvermin", "Only at Alert 3 or more.", "Stand in the curtain."],
], [2200, 3700, 3460]));
c.push(h2("Three ways to stop it"));
c.push(dataTable(["WAY", "TEST", "IF IT FAILS"], [
  ["Kill the Engineer and leave the device", "None. The clock runs on: the device still fires on the bell unless one of the two below is also done. He is the only one who could fire it early.", "—"],
  ["Lift the core", "Engel’s tongs and the lead coffer. Dexterity Challenging (+0); +20 with the drawings from L4. Takes 3 rounds.", "Failure: Corruption Moderate and try again. Fumble: the glass cracks, 1d10+6 to the holder, Corruption Moderate to the room; the core can still be taken. Without the coffer the core cannot be carried: whoever holds it gains 1 Corruption a round."],
  ["Jam the wheel", "Pick Lock, Sleight of Hand or Trade (Engineer) Hard (−20); Challenging with the drawings. Takes 1 round.", "Failure: nothing, try again next round. Fumble: the train runs free. Three rounds to get out of the chamber and past the curtain."],
], [2300, 4000, 3060]));
c.push(bullet("Wetting or removing the kegs", "Fourteen kegs, a round each to roll clear. Without powder the core alone still bursts: the chamber and the lower cells, not the Barracks."));
c.push(bullet("If it fires with them inside", "Dead, unless Fate is burned. Thucydion has none."));
c.push(bullet("If it is stopped", "The Engineer’s notes, the core in its coffer, and fourteen kegs of the Artificers’ Guild are the proof Silvi asked for a week ago, and Pfeffer laughed at."));
c.push(h2("Rudi at the top of the stair"));
c.push(readAloud("Un trou dans le dallage, une échelle de corde, et vous êtes dans une cellule. Celle-là même, peut-être. Toutes les portes sont ouvertes. Il n’y a plus personne. Au bout du couloir, un escalier, et en haut de l’escalier, assis sur la dernière marche, un sergent de la Garde en grande tenue, un pistolet sur les genoux. Il a dû être gros. Il flotte dans son uniforme. Il vous regarde monter comme on regarde monter l’eau."));
c.push(qfr("Rudi", "Je devais vider les cellules et fermer cette porte. J’ai vidé les cellules. Je n’arrive pas à fermer la porte."));
c.push(dataTable(["IF THE PCs", "RUDI"], [
  ["Show him his own hand (the roster from B18 or the message from B20)", "Gives up the pistol and the keys. Asks to be taken to Pfeffer « avant la cloche ». He will say everything on the platform, in front of the town, if somebody walks him there."],
  ["Tell him the device is dead", "Laughs until he cries. Opens the door. Does not follow."],
  ["Threaten him", "Cool 25: he fires once at the first face (BS 35, +8), then puts the barrel under his own chin. An Opposed Agility test saves him, if anyone wants to."],
  ["Come up after the blast", "There is no stair."],
], [3900, 5460]));
c.push(music("The chamber: “Waiting for the Engineer” — Hildur Guðnadóttir (Chernobyl). The wheel: stop everything; tick with a pencil on the table. Rudi: “Grieving” — Olivier Derivière (A Plague Tale: Innocence)."));

// ─────────────────────────────────────────────────────────────
section("11. THE SURFACE");
c.push(timeBox("SIGMARTAG, 17:00–19:30 • THE BARRACKS SQUARE, TOP OF MAIN STREET • 90 MINUTES AT THE TABLE"));
c.push(h2("The evening’s clock"));
c.push(dataTable(["HOUR", "THE SQUARE", "ELSEWHERE"], [
  ["17:00", "The crowd fills in. The stake and faggots stand beside the platform. Eighty Watchmen form ranks.", "The Baron’s two men are gone from Cordelia’s door. The Lowhavens arm at Satrioli’s."],
  ["18:00", "The review. Pfeffer’s speech: order, vigilance, the cult rooted out. Three « brave watchmen » are promoted for the Chandlery. Ursula is thanked by name, on the platform.", "(At Alert 4 the device fires now.)"],
  ["18:30", "Geldrecht is brought out in a cart. He looks for one face in the ranks and does not find it.", "Hannah Baumann, Ingrid and two old women enter Cordelia’s shop by the yard. Smoke over Wizards’ Way within minutes. The Lowhavens hit the Gilded Cage."],
  ["19:00", "The evening bell. On the seventh stroke Pfeffer lowers the torch.", "Under the gaol, a wheel completes its turn."],
], [1000, 4760, 3600]));
c.push(gm("The square is a quarter of an hour from Cordelia’s street at a run: half a tick. Nobody can be in both places at 19:00."));
c.push(h2("Coming up"));
p("Where they surface decides what they see first. By the gaol stair: the back of the Barracks, behind the platform. By the Carters’ manhole: sixty yards from the ranks, in a side street. By Wizards’ Way: forty yards from the smoke. Ask for the exit; then read.");
c.push(readAloud("La lumière vous fait mal. Douze heures de lanterne, et d’un coup tout un ciel de fin d’après-midi, doré, plein de cloches et de martinets. La ville est en habits de fête. Des enfants courent avec des marteaux de bois peint. Vous puez l’égout, vous êtes couverts de sang, dont le vôtre, et pendant un instant personne ne vous voit."));
c.push(readAloud("Puis vous voyez la fumée. Une colonne noire, épaisse, droite dans l’air calme, à l’est, au-dessus des toits de la Voie des Sorciers. Thucydion, tu connais ce toit."));
c.push(warning("This is the last choice of the campaign. Do not explain it. They heard Hannah under the Pious Cup, or they did not; Cordelia told Thucydion her guards were gone, or he never rapped on the pipe. Either way: the smoke is there, the drums are there, and they must say who goes where."));
c.push(bullet("Ludwig in a festival crowd", "The masks from the den fit. The pumpkin head goes over a beak. A man in Kürbis’s mask at the back of a Watch review is a decision with consequences; let the player make it."));

c.push(h2("A. The square — if the device was stopped"));
c.push(readAloud("Sept coups. Le dernier roule sur les toits et s’éteint. La torche touche la paille. Le feu prend, et rien d’autre. Dans la foule, au troisième rang, un homme immense en blouse de charretier baisse lentement les yeux vers la petite femme à la tresse couleur de miel qui se tient contre lui. Elle ne le regarde pas. Elle regarde la caserne, intacte. Elle attend encore dix battements de cœur. Puis elle glisse la main sous son châle."));
c.push(gm("Lotte and Gerhard, barefaced. PCs who searched the den know those faces from the playbill. They will not leave without Pfeffer. If nobody stops them: Lotte goes through the ranks like water, Gerhard overturns a brazier into the front row and takes the platform steps. Pfeffer has six rounds to live."));
c.push(h3("If the PCs reach them first — the offer"));
c.push(qfr("Lotte", "Vous êtes ceux de l’auberge. Ceux qui courent après la prime. Cent quatre-vingt-dix couronnes, c’est ça ? Elles sont à vous. Écoutez-moi."));
c.push(qfr("Lotte", "Nous étions quarante-trois à la foire de Ludendorf. Des jongleurs, des montreurs d’ours, des gosses. Sa compagnie est arrivée soûle un soir d’hiver. Au matin, nous étions deux. Elle a signé le rapport. « Aucun survivant. »"));
c.push(qfr("Lotte", "Dix minutes. Qu’elle le dise, là-haut, devant eux tous. Rien d’autre. Après, je vous tends les poignets et lui aussi, et vous irez chercher votre or."));
c.push(qfr("Gerhard", "(Il ne dit rien. Il regarde l’estrade. Il a dans la poche un soulier d’enfant, s’ils ne l’ont pas pris dans la cave.)"));
c.push(gm("She means the first half. Intuition Hard (−20), or Challenging for anyone who read the sketch (« Elle à genoux »): Lotte has no intention of being alive at the tenth minute, and none of leaving Pfeffer alive at the ninth. Gerhard would follow her into a fire and has."));
c.push(dataTable(["THE PCs", "WHAT FOLLOWS"], [
  ["Accept, and help or stand aside", "K&H take the platform. Lotte’s knife is at Pfeffer’s throat before the ranks understand. Pfeffer speaks (below). On the last word Lotte cuts. Gerhard holds the steps for four rounds against eighty Watchmen and dies there. Lotte is taken alive unless a PC intervenes. The PCs stood beside the murderers of the Watch Captain in front of the town: there is no bounty, and there is a warrant."],
  ["Accept, and take them at the last moment", "Opposed test against Lotte’s Intuition 50 when the PCs make their move. Success: she is disarmed with the blade on Pfeffer’s skin, after the confession, before the cut. The cleanest ending available, and the hardest."],
  ["Refuse and fight", "Crowd rules: everything is difficult ground, every missed blow hits a bystander on a double. The Watch arrives in round 4 and arrests everyone still standing. Lotte goes for Pfeffer, not for the PCs, and must be stopped rather than beaten."],
  ["Denounce them aloud", "Pfeffer orders the arrest of whoever is shouting, the PCs first: five known liars from her own cells. Rudi on the platform, or the roll and the file in a PC’s hand, turns the ranks toward the right two people. Without either, K&H use the confusion."],
  ["Take the bounty honestly", "Both alive, or their heads with the masks from the den: 190 GC at the Barracks counter from Sgt. Bleich, tomorrow, after questions. Dead and unmasked, with no proof they were ever K&H: nothing."],
], [2700, 6660]));

c.push(h2("B. The square — if the device was not stopped"));
c.push(readAloud("Sept coups. Sur le septième, le sol se soulève. Ce n’est pas un bruit, d’abord : c’est un silence, comme si la ville retenait son souffle. Puis l’aile est de la caserne se soulève d’un seul bloc, très lentement, portée par une lumière verte, et retombe en pluie. Les vitres de la Grand-Rue éclatent toutes ensemble. Des gens courent, d’autres sont assis par terre et ne comprennent pas pourquoi ils n’entendent plus."));
c.push(readAloud("Quand la poussière commence à retomber, il y a deux silhouettes sur l’estrade. Une citrouille hilare. Un lapin aux longues oreilles couleur de miel. Le lapin tient la capitaine Pfeffer par les cheveux."));
c.push(gm("The gaol, the armoury and the east wing are gone. The cells were empty. In the square: thirty hurt by stone and glass, four dead at the east end; nobody dead if Mother Dörflinger had the crowd moved back. The Watch is a mob of deafened men without officers. K&H have their ten minutes and nobody to stop them but the PCs, if any PC is there."));
c.push(qfr("Lotte (masquée, à la foule)", "Regardez-la ! Regardez votre capitaine ! Demandez-lui ce qu’elle faisait à Ludendorf, l’hiver de ses dix-neuf ans ! Demandez-lui combien nous étions !"));
c.push(absent("If no PC is on the square at 19:00: Pfeffer confesses on her knees and dies on the platform. Gerhard is cut down on the steps. Lotte vanishes into the crowd in a dead woman’s shawl and is never found. The Herald’s last issue has its front page."));

c.push(h2("Pfeffer"));
c.push(readAloud("Elle ne crie pas. Elle a l’air, soudain, d’avoir l’âge qu’elle a : pas trente ans. « J’étais enseigne. J’avais dix-neuf ans. J’ai donné l’ordre de rentrer au camp. Personne n’a obéi. » Un temps. « Le matin, j’ai écrit ce qu’on m’a dicté. Et j’ai eu mon brevet. »"));
c.push(gm("Recommended truth: she did not order it, she failed to stop it, and she signed the lie that made her career. It gives K&H their due without making the choice easy. Two dials if you want it otherwise. Harder: she led it, and says « C’étaient des Strigany » as if that answered anything. Softer: she was asleep in her tent and learned of it from the report she signed. Decide before the session; do not decide at the table."));

c.push(h2("C. Cordelia’s street"));
c.push(readAloud("La boutique brûle par l’arrière. La porte est ouverte. Sur le seuil, une lampe à huile à la main, une jeune femme en robe grise d’oblate vous tourne le dos. Elle a coupé ses cheveux. Pieter, tu la reconnaîtrais dans le noir."));
c.push(dataTable(["THEY ARRIVE", "WHAT THEY FIND"], [
  ["Leaving the square (or surfacing) by 18:30, straight here", "In time. Cordelia on her knees in the still-room, Hannah’s pistol at the back of her head, two old women holding her arms, the fire only in the yard. Hannah reads the sentence aloud; she is on the last line."],
  ["Leaving at the smoke, 18:30–19:00", "The shot is heard from the street. Cordelia is on the still-room floor. Hannah is reloading."],
  ["After the bell", "Embers. A neighbour says a tall woman and three others left by the Magnustor gate, walking, unhurried, singing."],
], [3300, 6060]));
c.push(bullet("Hannah Baumann", "WS 45, BS 55, WP 60, W 14; pistol +9 (one shot), sword +7; weak left arm. She does not surrender. 20 GC at the Barracks counter, dead or alive."));
c.push(bullet("The two old women", "They scream and claw (WS 20, W 8). Striking one down in a burning shop is a thing Pieter’s player will remember."));
c.push(bullet("Ingrid", "Holds the door. She will not strike Pieter and will not move. In her prayer book: Jannik’s half of the torn warrant. If Pieter says what he knows — that Hannah fired when Jannik turned to say Ingrid’s name — she tests Cool 45 and you roll it in the open. Failed: she steps aside, and it is over for her; she sits down in the street. Passed: « Tu as attendu. Tu as dit que ça attendrait. » She throws the lamp."));
c.push(absent("If nobody comes: Cordelia dies alone. Christoph Engel finds the shop tomorrow. He already knows the PCs lied to him at the Red Moon; now he knows where Thucydion was when it mattered. Ingrid leaves Ubersreik with Hannah. Pieter never sees her again."));
c.push(music("Surfacing: “Fragments of a Prayer” — John Tavener (Children of Men). The offer: nothing. The blast: silence for ten full seconds, then “Evacuation” — Hildur Guðnadóttir (Chernobyl). Cordelia’s street: “The Night Window” — Thomas Newman (1917). After everything: “Death Is the Road to Awe” — Clint Mansell (The Fountain)."));

// ─────────────────────────────────────────────────────────────
section("12. EPILOGUE");
c.push(timeBox("45 MINUTES • ONE PLAYER AT A TIME • TO BE WRITTEN AS ITS OWN PIECE"));
p("Deliberately not written here. The plan: go round the table once, PC by PC, looking back over the whole road each one travelled, and read their answers from the vignettes back to them before saying where the evening bell left them. The tracking sheet (section 16) lists what each epilogue will need from tonight.");
c.push(dataTable(["PC", "THREADS WAITING"], [
  ["Kaspar", "Otto (alive, dead, or one ear short and hunting). Johanna and the sabre. Mercy’s bounty and whether the hatch saw his face. The Lowhaven raid on the Cage. Six men killed on a chandlery floor."],
  ["Pieter", "Ingrid: aside, gone, or the lamp. Twelve Corruption. Silvi’s grudging word. The boy from the country and what the city made of him."],
  ["Thucydion", "Cordelia, and Engel’s judgment. No Fate left and still standing, or not. The ones he talked into staying."],
  ["Ludwig", "A face nobody can unsee. Ursula’s « après la cloche ». The Baron’s brand under the feathers. Ryan von Mounir, who never came back to the Poetry Circle."],
  ["Silas", "Elsa and how he left the garret. Rolf. Eight Corruption and steady hands. Whether anyone called him « docteur »."],
  ["The town", "The Herald’s last issue. Pfeffer. Rudi. The Baron’s grain. Wahlund’s god. Black Rock and the breach. Franz Lohner’s patron, who has been watching."],
], [1600, 7760]));

// ─────────────────────────────────────────────────────────────
section("13. BESTIARY");
c.push(gm("Core Bestiary profiles for Clanrats, Stormvermin, Giant Rats and Rat Ogres; the lines below are the numbers needed at speed. Damage is given as a total before SL."));
c.push(dataTable(["CREATURE", "PROFILE", "NOTES"], [
  ["Skaven slave", "WS 20, Ag 30, W 6. Fists +3.", "Does not fight unless cornered. Falls flat or runs."],
  ["Clanrat", "WS 30, BS 30, T 30, I 40, Ag 35, W 9. Blade +7, sling +6. Armour 1.", "Breaks when outnumbered. One in each group is the runner."],
  ["Packmaster", "As Clanrat. Whip +5 (Entangle), things-catcher.", "Drives Giant Rats or a Rat Ogre. Kill him and his beasts turn."],
  ["Giant Rat", "WS 35, W 5. Bite +4, Infected.", "Six to a chain. A swarm: use the Swarm trait, 18 W."],
  ["Stormvermin", "WS 45, S 40, T 40, I 45, W 14. Halberd +9. Armour 3.", "Do not run. Do not chase."],
  ["Fangleader (N8)", "As Stormvermin, WS 50, W 16, two attacks.", ""],
  ["Clawleader Skritt (L2)", "WS 50, T 35, I 50, W 15. Two blades +8, two attacks. Armour 2.", "Remembers every face from Magnustag. Goes for whoever hurt him then. He is the runner if he is losing."],
  ["Rat Ogre", "WS 35, S 55, T 45, W 32. Claws +11, two attacks. Fear 2.", "Stupid without its packmaster. Frenzied when wounded."],
  ["Acolyte (N10)", "As Clanrat. One warp-bolt: ranged, +8, ignores non-magical armour.", ""],
  ["Tylo Vielfrass (B10)", "WS 55, S 40, T 40, I 45, W 16. Sword +8, bare-chested. Immune to Fear; ignores his first Critical Wound.", "Smiling. Talks through the fight. His four men: WS 35, W 12, cudgels +6, break when he falls."],
  ["Werner’s smugglers (B13), Otto’s men (S6)", "WS 35, W 12. Knife or cudgel +6.", "Gang. They know three of the PCs by name."],
  ["Otto Gault (S6, upstairs)", "WS 55, S 50, T 45, W 18, at half Wounds and −10 to all tests. Warhammer +10.", "One ear. Will not beg, and will not call for help against Kaspar alone."],
  ["Kürbis — Gerhard", "WS 50, S 55, T 50, W 24. Maul +11. Armour 2 under the smock.", "Never more than three yards from Lotte. If she falls he stops fighting and kneels beside her."],
  ["Honighäschen — Lotte", "WS 60, Ag 60, I 55, W 15. Knives +7, two attacks, thrown +6. Dodge 65.", "Fights toward Pfeffer, never toward safety."],
  ["Capt. Andrea Pfeffer", "WS 55, WP 50, W 16. Sword +8. Mail.", "On a platform, in dress uniform, with a torch in her sword hand."],
], [2400, 3700, 3260]));

// ─────────────────────────────────────────────────────────────
section("14. MUSIC — SUMMARY");
c.push(dataTable(["MOMENT", "TRACK", "SOURCE"], [
  ["Kaspar’s fever", "“Lipstick to Void” — Mica Levi", "Under the Skin (film)"],
  ["Thucydion awake", "“12 Hours Before” — Hildur Guðnadóttir", "Chernobyl (series)"],
  ["Ludwig’s face", "“Reborn” — Colin Stetson", "Hereditary (film)"],
  ["The Guild", "“Father” — Olivier Derivière", "A Plague Tale: Innocence (game)"],
  ["The grate", "“The Door” — Hildur Guðnadóttir", "Chernobyl (series)"],
  ["The way out", "“Corridors” — Hildur Guðnadóttir", "Chernobyl (series)"],
  ["The outfall", "“Down the Pipe” — David Julyan", "The Descent (film)"],
  ["First fight", "“The Skaven Come Out To Play” — Jesper Kyd", "Warhammer: End Times – Vermintide (game)"],
  ["Magnus works (loop)", "“Pump Room” — Hildur Guðnadóttir", "Chernobyl (series)"],
  ["Vielfrass", "“Love” — Mica Levi", "Under the Skin (film)"],
  ["The old lair", "“The Lair” — David Julyan", "The Descent (film)"],
  ["Skritt", "“Skaven Camp Located” — Jesper Kyd", "Vermintide (game)"],
  ["The deep north", "“The Bone Dam” — David Julyan", "The Descent (film)"],
  ["Gate, sanctum fight", "“Rat Ogre” — Jesper Kyd", "Vermintide (game)"],
  ["South galleries", "“Tunnels & Dynamite” — Jesper Kyd", "Vermintide (game)"],
  ["The den", "“Orphans” — Olivier Derivière", "A Plague Tale: Innocence (game)"],
  ["The sap", "“Brothers in Arms” — Junkie XL", "Mad Max: Fury Road (film)"],
  ["Rasknitt speaks", "“Humanity (Part II)” — Ennio Morricone", "The Thing (film)"],
  ["Wahlund’s prayer", "“Vichnaya Pamyat” — Homin Lviv Municipal Choir", "Chernobyl (series)"],
  ["The chamber", "“Waiting for the Engineer” — Hildur Guðnadóttir", "Chernobyl (series)"],
  ["Rudi", "“Grieving” — Olivier Derivière", "A Plague Tale: Innocence (game)"],
  ["Surfacing", "“Fragments of a Prayer” — John Tavener", "Children of Men (film)"],
  ["After the blast", "“Evacuation” — Hildur Guðnadóttir", "Chernobyl (series)"],
  ["Cordelia’s street", "“The Night Window” — Thomas Newman", "1917 (film)"],
  ["The end", "“Death Is the Road to Awe” — Clint Mansell", "The Fountain (film)"],
], [2300, 4060, 3000]));
c.push(gm("Silence: Silas’s garret, Pieter’s bed, the sunken chapel, Johanna’s cellar, the lair map, the warren, the den for its first minute, the wheel, Lotte’s offer, the ten seconds after the blast."));

// ─────────────────────────────────────────────────────────────
section("15. PLAYER PROPS");
c.push(h3("B20 — Rudi’s message, in a waxed tube behind the brick"));
c.push(prop([
  "Ce soir. Cloche du soir.",
  "Ils seront tous sur la place, elle la première. Les cellules seront vides, comme convenu, et la porte du bas fermée.",
  "Après ça nous sommes quittes. Vous me rendez mes lettres. Toutes.",
  "Ne m’écrivez plus.",
  "R.",
]));
c.push(h3("S4 — the playbill"));
c.push(prop([
  "LA GRANDE FOIRE DE LUDENDORF",
  "Pour la joie des petits et des grands, par tous les temps !",
  "L’OURS SAVANT • LES FRÈRES VOLANTS • MADAME ZSOFIA LIT DANS VOS MAINS",
  "et, pour la première fois dans le Reikland :",
  "GERHARD, le Colosse-Citrouille, qui soulève un bœuf",
  "LOTTE, la Lapine de Miel, qui danse sur les couteaux",
  "Entrée : un sou. Les enfants ne paient pas.",
]));
c.push(h3("S4 — the muster roll (every line struck through in brown ink but the last)"));
c.push(prop([
  "3e Compagnie, 33e de Pied du Reikland — état des présents, quartier d’hiver de Ludendorf",
  "Cap. von Thurn, H. (rayé) • Lt. Brandl, O. (rayé) • Sgt. Aicher, M. (rayé) • Sgt. Voss, J. (rayé)",
  "Cpl. Henke (rayé) • Cpl. Dorn (rayé) • … trente-et-un noms, tous rayés …",
  "Ens. PFEFFER, A.",
]));
c.push(h3("S4 — the sketch of the square, one line under it"));
c.push(prop([
  "Quand ça tombe, on monte.",
  "Elle à genoux.",
  "Qu’elle le dise devant tous.",
]));
c.push(h3("S13 — the file"));
c.push(prop([
  "COUR DE JUSTICE D’UBERSREIK — Registre des enquêtes closes",
  "Affaire de la foire de Ludendorf. Incendie accidentel d’un campement de saltimbanques, quartier d’hiver de la 3e Compagnie.",
  "Officier présent et rapporteur : Ens. A. Pfeffer.",
  "Témoins : aucun survivant.",
  "Classée sans suite.",
]));
c.push(h3("N12 — among the Grey Seer’s letters, one in a human hand"));
c.push(prop([
  "Vous aurez le grain chaque semaine et notre silence jusqu’au bout.",
  "Nous ne voulons qu’une chose de vous : la machine, sous la caserne, pour le soir de Sigmar. Pour elle.",
  "Ce que vous faites du reste de cette ville ne nous regarde pas.",
  "L.",
]));
c.push(h3("L2 — the lair map (describe, or sketch on the VTT)"));
p("A plan of the old town on a flayed hide. Black dots: every manhole. A red spiral on one building at the top of Main Street. A thick charcoal line from the lair north-west, under the Precinct wall, to a horned sign. No words a human can read.");
c.push(h3("Card for Kaspar’s player, if the party leaves without him"));
c.push(prop([
  "Tu joues GUNNAR BREDERSON, Tueur de Géants, jusqu’à ce que Kaspar vous rejoigne.",
  "Tu parles peu. Tu ne mens jamais. Tu lis les runes et les cartes.",
  "Tu as fait un serment : tu descends avec eux. Un Tueur ne recule pas devant un Rat-Ogre.",
  "Ce que tu ne sais pas : où est Kaspar. Ce que tu penses de lui : tu ne le dis pas.",
]));

// ─────────────────────────────────────────────────────────────
section("16. TRACKING — NOTE DURING PLAY");
c.push(dataTable(["TOPIC", "RECORD"], [
  ["Vignettes", "Each player’s three answers, in their words. How Silas left the garret."],
  ["The Guild", "Which Bastard. What was said to Ursula about Ludwig. Left at dawn or waited. Who carries the coffer, the vial, Saif al-Janub."],
  ["Clock", "Tick at: the outfall, the lair, the choice, each goal, the surface."],
  ["Alert", "Each rise and its cause. Bell cut or not."],
  ["Route", "Nodes entered, in order. Exits opened. Rests taken."],
  ["Clues found", "Tick the list in section 7. Which handouts are in which PC’s hands."],
  ["Allies", "Who fell, where, carried or left. Whom Melina followed. Albrecht Kohl. The slaves."],
  ["Ludwig", "Covering state over time. Who has seen. Ursula’s reaction and her last words."],
  ["Corruption", "Every point, every test, every talisman used, every mutation."],
  ["Personal scenes", "Cordelia’s pipe. Johanna’s cellar and the sabre. The casket at the Seven Veils. The hatch at Satrioli’s. Werner’s men. The Cage cellar; Otto."],
  ["Vielfrass", "Sold his word, fought, fled, shot."],
  ["Rasknitt", "Reached with Wahlund, mid-battle, after, or never. Altar stone. The prayer witnessed by whom. Dead or fled."],
  ["The bomb", "Stopped how, at which tick. The coffer’s contents. Rudi."],
  ["The square", "Who was there. The offer and the answer. Pfeffer alive or dead and what she said. Lotte, Gerhard. The bounty."],
  ["Cordelia", "Who went, when. Cordelia. Hannah. Ingrid’s test, rolled in the open."],
  ["The dead", "Every name."],
], [2200, 7160]));

// ─────────────────────────────────────────────────────────────
const header = new Header({ children: [new Paragraph({
  alignment: AlignmentType.RIGHT, spacing: { before: 0, after: 0 },
  children: [run("WARHAMMER FANTASY ROLEPLAY — UBERSREIK", { font: "Arial", size: 16, color: C.grey, smallCaps: true })],
})] });
const footer = new Footer({ children: [new Paragraph({
  alignment: AlignmentType.CENTER, spacing: { before: 0, after: 0 },
  children: [
    run(`${TITLE} — `, { font: "Arial", size: 16, color: C.grey }),
    new TextRun({ children: [PageNumber.CURRENT], font: "Arial", size: 16, color: C.grey }),
  ],
})] });
const doc = new Document({
  creator: "Ubersreik Campaign", title: TITLE,
  description: "GM guide for the finale: five vignettes, the 60-node sewer crawl, Rasknitt, the bomb, and the evening bell.",
  styles, numbering,
  sections: [{
    headers: { default: header }, footers: { default: footer },
    properties: { page: { size: { width: PAGE.width, height: PAGE.height }, margin: {
      top: PAGE.margin, right: PAGE.margin, bottom: PAGE.margin, left: PAGE.margin, header: PAGE.header, footer: PAGE.footer,
    } } },
    children: c,
  }],
});
const outputPath = path.join(outputDir, "Session 24 - The Evening Bell.docx");
const buffer = await Packer.toBuffer(doc);
fs.writeFileSync(outputPath, buffer);
console.log(`Generated ${outputPath} (${c.length} blocks, ${buffer.length} bytes, map ${mapPng ? "embedded" : "SVG only"})`);
