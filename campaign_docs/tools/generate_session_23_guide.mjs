import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  HeadingLevel,
  LevelFormat,
  PageBreak,
  PageNumber,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from "../.docx-runtime/node_modules/docx/dist/index.mjs";
import fs from "node:fs";
import path from "node:path";

const C = {
  red: "8B1A1A", darkRed: "5C0011", blue: "1F4D78", gold: "7B5200",
  green: "2E5F2E", purple: "5C2D82", teal: "1A5F5F", warm: "6B3A00",
  music: "2D5F8A", ink: "1A1A1A", grey: "555555", white: "FFFFFF",
  stripe: "F8F8F8", blueFill: "E8EEF5", tanFill: "FDF6EE",
  goldFill: "FFF8E1", redFill: "FDE8E8", greenFill: "E0F0E0",
  purpleFill: "F3E8FD", greyFill: "F3F3F3",
};

const PAGE = { width: 12240, height: 15840, margin: 1440, header: 708, footer: 708, content: 9360 };

const borders = {
  top: { style: BorderStyle.SINGLE, size: 4, color: "B8B8B8" },
  bottom: { style: BorderStyle.SINGLE, size: 4, color: "B8B8B8" },
  left: { style: BorderStyle.SINGLE, size: 4, color: "B8B8B8" },
  right: { style: BorderStyle.SINGLE, size: 4, color: "B8B8B8" },
  insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: "D6D6D6" },
  insideVertical: { style: BorderStyle.SINGLE, size: 4, color: "D6D6D6" },
};

const run = (text, options = {}) => new TextRun({
  text, font: options.font || "Georgia", size: options.size || 22,
  color: options.color || C.ink, bold: options.bold, italics: options.italics,
  smallCaps: options.smallCaps, break: options.break,
});

const body = (text, options = {}) => new Paragraph({
  style: options.style || "Normal", alignment: options.alignment || AlignmentType.LEFT,
  keepNext: options.keepNext, children: [run(text, options)],
});

const h1 = (text) => new Paragraph({
  style: "CampaignHeading1",
  children: [run(text, { font: "Arial", size: 32, bold: true, color: C.red })],
});
const h2 = (text) => new Paragraph({
  style: "CampaignHeading2",
  children: [run(text, { font: "Arial", size: 26, bold: true, color: C.darkRed })],
});
const h3 = (text) => new Paragraph({
  style: "CampaignHeading3",
  children: [run(text, { font: "Arial", size: 24, bold: true, color: C.blue })],
});

const bullet = (label, text) => new Paragraph({
  numbering: { reference: "bullets", level: 0 },
  children: [run(`${label} — `, { bold: true }), run(text)],
});

const step = (label, text) => new Paragraph({
  numbering: { reference: "steps", level: 0 },
  children: [run(`${label}. `, { bold: true }), run(text)],
});

const callout = (label, text, options = {}) => new Paragraph({
  shading: { fill: options.fill || C.goldFill, type: ShadingType.CLEAR },
  border: { left: { style: BorderStyle.THICK, size: 12, color: options.color || C.gold, space: 7 } },
  indent: { left: 320, right: 160 },
  spacing: { before: 80, after: 100, line: 260 },
  children: [
    run(`${label} — `, { font: "Arial", size: 20, bold: true, color: options.color || C.gold }),
    run(text, { size: 21, italics: options.italics }),
  ],
});

const gm = (text) => callout("GM", text, { fill: C.goldFill, color: C.gold });
const warning = (text) => callout("WARNING", text, { fill: C.redFill, color: C.red });
const absent = (text) => callout("IF THE PCs ARE NOT THERE", text, { fill: C.purpleFill, color: C.purple });
const music = (text) => callout("MUSIC", text, { fill: C.blueFill, color: C.music });

const readAloud = (text) => new Paragraph({
  shading: { fill: C.tanFill, type: ShadingType.CLEAR },
  border: { left: { style: BorderStyle.THICK, size: 14, color: C.warm, space: 8 } },
  indent: { left: 420, right: 240 }, spacing: { before: 80, after: 100, line: 264 },
  children: [run(text, { italics: true, color: "3A2010" })],
});

const timeBox = (text) => new Paragraph({
  shading: { fill: C.greenFill, type: ShadingType.CLEAR },
  border: { left: { style: BorderStyle.THICK, size: 14, color: C.green, space: 7 } },
  spacing: { before: 120, after: 100, line: 260 }, keepNext: true,
  children: [run(text, { font: "Arial", size: 24, bold: true, color: C.green })],
});

const quote = (speaker, text) => new Paragraph({
  indent: { left: 520, right: 280 }, spacing: { before: 60, after: 80, line: 260 },
  children: [
    run(`${speaker}: `, { font: "Arial", size: 20, bold: true, color: C.darkRed }),
    run(`“${text}”`, { size: 21, italics: true }),
  ],
});

const pageBreak = () => new Paragraph({ children: [new PageBreak()] });

const cellParagraph = (text, options = {}) => new Paragraph({
  spacing: { before: 0, after: 0, line: 232 }, alignment: options.alignment || AlignmentType.LEFT,
  children: [run(String(text), {
    font: options.font || "Georgia", size: options.size || 20,
    bold: options.bold, color: options.color || C.ink,
  })],
});

const dataTable = (headers, rows, widths, alignments = []) => new Table({
  width: { size: PAGE.content, type: WidthType.DXA }, indent: { size: 120, type: WidthType.DXA },
  layout: TableLayoutType.FIXED, columnWidths: widths,
  margins: { top: 55, bottom: 55, left: 120, right: 120 }, borders,
  rows: [
    new TableRow({
      tableHeader: true, cantSplit: true,
      children: headers.map((header, index) => new TableCell({
        width: { size: widths[index], type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
        shading: { fill: C.blueFill, type: ShadingType.CLEAR },
        margins: { top: 55, bottom: 55, left: 120, right: 120 },
        children: [cellParagraph(header, {
          font: "Arial", size: 18, bold: true, color: C.blue,
          alignment: alignments[index] || AlignmentType.LEFT,
        })],
      })),
    }),
    ...rows.map((row, rowIndex) => new TableRow({
      cantSplit: true,
      children: row.map((value, index) => new TableCell({
        width: { size: widths[index], type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
        shading: { fill: rowIndex % 2 ? C.stripe : C.white, type: ShadingType.CLEAR },
        margins: { top: 55, bottom: 55, left: 120, right: 120 },
        children: [cellParagraph(value, {
          bold: index === 0, color: index === 0 ? C.darkRed : C.ink,
          alignment: alignments[index] || AlignmentType.LEFT,
        })],
      })),
    })),
  ],
});

const labelDetailTable = (rows) => dataTable(
  ["ITEM", "AT THE TABLE"], rows, [2160, 7200],
  [AlignmentType.LEFT, AlignmentType.LEFT],
);

const diagram = (lines) => new Paragraph({
  shading: { fill: C.greyFill, type: ShadingType.CLEAR }, border: borders,
  indent: { left: 120, right: 120 }, spacing: { before: 60, after: 100, line: 220 },
  children: lines.map((line, index) => run(line, {
    font: "Courier New", size: 17, color: C.ink, break: index === 0 ? undefined : 1,
  })),
});


const c = [];
const section = (title) => { c.push(new Paragraph({ style: "CampaignHeading1", pageBreakBefore: c.length > 0, children: [run(title, { font: "Arial", size: 30, bold: true, color: C.red })] })); };

const qfr = (speaker, text) => new Paragraph({
  indent: { left: 520, right: 280 }, spacing: { before: 60, after: 80, line: 260 },
  children: [
    run(`${speaker} : `, { font: "Arial", size: 20, bold: true, color: C.darkRed }),
    run(`« ${text} »`, { size: 21, italics: true }),
  ],
});

const prop = (lines) => new Paragraph({
  shading: { fill: C.greyFill, type: ShadingType.CLEAR }, border: borders,
  indent: { left: 360, right: 360 }, spacing: { before: 80, after: 140, line: 276 },
  children: lines.map((line, index) => run(line, {
    font: "Georgia", size: 22, italics: true, color: "2A2A2A", break: index === 0 ? undefined : 1,
  })),
});

const recap = [
  "Au coucher du soleil, devant la caserne, vous vous êtes séparés. Pieter, tu es parti seul vers l’Éperon d’Étain, où la foule hurlait déjà. Vous autres, vous êtes allés chez Cordelia panser vos plaies. Kaspar, tu y as bu une potion qui n’était pas à toi, et les hommes du Baron qui gardaient la boutique ont appris vos noms.",
  "Puis vous avez rejoint Ursula Marbad sur les quais. À quatre, avec elle, vous avez pris la chandellerie Kessel. Six hommes y gisaient sans connaissance quand le silence est revenu. Kaspar, tu les as achevés un par un, et Ursula t’a laissé faire. Quatre d’entre eux étaient des gardes de la ville. Le sergent Geldrecht, seul, est reparti vivant, entre les mains du Temple.",
  "Silas, c’est toi qui as trouvé l’idole. Tu l’as regardée trop longtemps. Ursula a brûlé le reste sur le quai et emporté la statuette. Elle a tenu parole : Hannah Baumann et Ingrid se cachent à la Coupe Pieuse, derrière le Temple de Sigmar, et Ingrid y reste de son plein gré. Elle vous a dit aussi qu’elle était là, le soir de la tour du sorcier, et que c’est Hannah qui a tué Jannik.",
  "Vous avez dormi une nuit dans une cellule d’initié. Vous avez tout raconté à Ursula, ou presque : les égouts, les hommes-rats, la machine. Elle a vérifié, et elle a dit qu’elle descendrait avec vous. Kaspar, tu lui as dit : « Ce soir. »",
  "Au matin, le visage de Ludwig avait encore changé. Silas, tu l’as conduit hors des murs. Thucydion, tu es revenu en ville chercher des vivres. Et toi, Kaspar, sur le Grand Pont, un gamin vient de te glisser un papier plié en quatre. L’écriture est celle de Johanna.",
  "Mais avant cela, il y a eu une autre nuit. Revenons à la veille, à l’Éperon d’Étain. Pieter, tu descends le tunnel.",
];

// ─────────────────────────────────────────────────────────────
section("SESSION 23 — BEFORE FIRST LIGHT");
c.push(body("Backertag 16th Sigmarzeit, 20:30 → Sigmartag 18th, before dawn", { font: "Arial", size: 28, bold: true, color: C.darkRed }));
c.push(timeBox("18:00–22:30 • FIVE PLAYERS • THE LAST SESSION BEFORE THE DUNGEON CRAWL"));
c.push(readAloud("À Ubersreik, la veille du Sigmartag, on paie ses dettes avant la huitième cloche. Après, dit-on, c’est le Marteau qui compte."));
c.push(labelDetailTable([
  ["Opening", "Cold open on the night of the 16th: Pieter alone at the Tin Spur. The four other players play Gunnar, Felix, Bertold and the benches. Then the timelines meet on the Great Bridge, early afternoon of the 17th."],
  ["PC state", "Pieter 17/28, Fate 3, Fortune 0, Resilience 3, Corruption 7/8 (one healing draught on his sheet) • Kaspar 12/15, Fate 2, Corruption 6/7 • Silas 6/13, Fate 2, Resilience 2, Corruption 8/7 (OVER) • Ludwig 10/10, Fate 2, Resilience 0, Corruption 2/6, mutation phase 2 • Thucydion 16/23, FATE 0, Corruption 6/9. Money: 13 shillings."],
  ["Table business first", "Announce −1 Corruption for the four Chandlery raiders (already on the sheets above; not Pieter). Vote: Endurance (by the book) or Cool (table habit) for tests above the Corruption threshold. Ask who carries Engel’s lead coffer and tongs."],
  ["Purpose", "Close every remaining debt: Eisfange, Elsa, Hannah and Ingrid, Otto. Then gather the allies and go down."],
  ["Target ending", "Sigmartag, before first light: the roster is counted at the Guild sewergate, the grate closes, the bells begin. The descent itself is next session."],
  ["If they insist on going down tonight", "Let them (section 6). Cut the session short at the grate. Every scene they skip resolves by its purple box."],
  ["Secrets", "Eisfange heals as he fights until the flank scar is struck. Rolf pays for his brother’s absence. Ingrid saw Hannah fire and has rewritten it. Otto crushes Kaspar’s right hand; Silas can buy it one more day. Ursula has a bell or two at dawn, no more."],
  ["Unchanged line", "No hint about the Barracks. The stake going up in front of the gate tells them where Pfeffer will stand tomorrow, not where the powder is."],
]));
c.push(h2("Navigation"));
c.push(body("2 Previously • 3 Pacing • 4 The Tin Spur • 5 Pieter’s Night and Morning • 6 The Great Bridge • 7 Elsa’s Price and Kurt Pfennig • 8 The Pious Cup • 9 The Stiegler House • 10 Silas’s Table • 11 The Sewergate • 12 NPCs and Eisfange • 13 Music • 14 Player Props • 15 Tracking."));
c.push(warning("Same rule as last session: no exits handed out, no softened blow. A second mutation, a dead elf or a one-handed enforcer going into the finale are all acceptable outcomes."));

// ─────────────────────────────────────────────────────────────
section("2. PREVIOUSLY…");
c.push(timeBox("0:00–0:05 AT THE TABLE • READING: ABOUT 2 MINUTES"));
for (const p of recap) c.push(readAloud(p));
c.push(gm("Do the table business (Corruption −1, the Endurance/Cool vote, the coffer) before the recap, so that the last line of the recap runs straight into the tunnel. Then hand out the four role cards (section 14)."));

// ─────────────────────────────────────────────────────────────
section("3. PACING");
c.push(dataTable(["TABLE", "IN THE FICTION", "PRIORITY"], [
  ["0:00–0:05", "—", "Table business, recap, role cards."],
  ["0:05–0:55", "16th, 20:30–22:15", "Cold open: Felix’s return, Pieter vs Eisfange, Silvi’s cold fact."],
  ["0:55–1:10", "16th night – 17th noon", "Pieter’s night; Rolf at the gate; a glimpse of Ingrid."],
  ["1:10–1:30", "17th, 13:30", "The Great Bridge: reunion, Johanna’s note, Wahlund’s hour, the evening’s clock."],
  ["1:30–1:45", "afternoon, floating", "Elsa (only if Ludwig and Silas go). Kurt Pfennig (only if Silvi spoke)."],
  ["1:45–2:30", "17:00–18:00", "The Pious Cup. Bounty at the Barracks counter; Giordano."],
  ["2:30–3:20", "20:00", "The Stiegler house."],
  ["3:20–3:45", "c. 21:30", "Silas’s table: the hand."],
  ["3:45–4:05", "late night → before dawn", "Wahlund comes up. The sewergate. The count. Bells."],
  ["4:05–4:30", "", "Slack. The bout and the Stiegler house are the two scenes that run long."],
], [1800, 2400, 5160]));
c.push(h2("Where the time goes if it runs short"));
c.push(bullet("Cut first", "Kurt Pfennig, the city in passing, Elsa (if they go, play it in five minutes)."));
c.push(bullet("Never cut", "The bout, Ingrid’s conversation, Otto’s six beats, the operation, the count at the grate."));
c.push(bullet("Hard stop", "If it is 22:15 and the Stiegler house is not finished, end on the door closing behind Otto. Open next session with Silas’s table and the grate."));

// ─────────────────────────────────────────────────────────────
section("4. SCENE 1 — THE TIN SPUR");
c.push(timeBox("BACKERTAG 16TH, 20:30–22:15 • 50 MINUTES AT THE TABLE • PIETER ALONE"));
c.push(readAloud("L’Éperon d’Étain n’a jamais été aussi plein. On s’entasse jusque sur les poutres. Les loges des nobles sont tendues de bannières au Marteau, les torches fument, et la sciure de la fosse est déjà brune par endroits. Quand tu entres, Pieter, des têtes se tournent. Un murmure court le long des gradins, plus vite que toi : « C’est lui. Celui de la taverne. » Quelqu’un siffle. Quelqu’un applaudit. Personne ne te fait de place."));
c.push(h2("The four roles"));
c.push(body("Hand out the cards (section 14). Each role has a voice, a private aim, and one lever. The aims pull in different directions on purpose."));
c.push(dataTable(["ROLE", "PRIVATE AIM", "LEVER"], [
  ["Gunnar Brederson — Pieter’s corner", "The boy must fight well. Winning is the boy’s business.", "Once: a roar from the rail. Pieter gains +1 Advantage."],
  ["Felix Scite — the returned champion", "He wants the white hound humbled. Reikhardt took his crown while he was in a Lowhaven cellar.", "Before the bout: tells Pieter the hound’s habit (below). Once during it: Pieter rerolls one defence test."],
  ["Bertold — the announcer", "He is paid to sell the hound, and paid more if the bout runs long.", "Each round: Entertain 55. On a success he moves the crowd one step, up or down, his choice."],
  ["Lena « Deux-Sous » — bookmaker on the benches", "Everyone has bet on the hound at four to one. If the colossus wins, she keeps all of it.", "Once: starts a chant. The crowd moves two steps, up or down."],
], [2700, 3360, 3300]));
c.push(gm("The players decide which way their levers go. If Bertold’s player pushes the crowd toward Pieter, Shütteln glares from his box and does nothing: the bout is selling. Let them talk in character across the table between rounds; that is the scene."));
c.push(h2("Who is where"));
c.push(labelDetailTable([
  ["The lodges", "Karstadt with Josef Specht; von Bruner; Aschaffenberg; Emming for the Temple of Sigmar. Kretschmer’s seat is empty tonight — people notice."],
  ["The Baron’s lodge", "Otto Gault, in a new coat, with six men. He has come to be seen."],
  ["Ringside", "Corporal Vielfrass and a dozen of his “lads”, off duty, loud, buying rounds. He waves to Pieter like an old friend."],
  ["The Crosses", "Silvi stands in the mouth of the fighters’ tunnel, arms folded. Old Hamm beside her. She looks through Pieter."],
  ["The pit crew", "Bertold announcing; Gerd at the weapon racks; Shütteln in his box above the tunnel. Ekkehard has a bench and a ham to himself."],
]));
c.push(h2("Felix’s return (c. 20:30)"));
c.push(readAloud("Bertold lève les bras, et la salle se tait. « Pour la gloire du Marteau… et pour un homme que tout Ubersreik croyait perdu ! » Dans la bouche du tunnel, Silvi Kreutzhame s’écarte d’un pas. Felix Scite entre dans la lumière. Il est amaigri, il boite un peu, et il lève un poing. La salle se lève avec lui. Le bruit te traverse la poitrine."));
c.push(readAloud("Dans la loge du Baron, Otto Gault ne s’est pas levé. Il regarde Felix. Puis, lentement, il tourne la tête et cherche quelqu’un dans la foule. Il ne le trouve pas. Son regard s’arrête sur toi, Pieter — le cousin — une seconde de trop. Il pose sa coupe, dit un mot à l’homme à sa droite, et il sort."));
c.push(gm("That is all Otto does tonight. Pieter has no reason to understand it. If he tells Kaspar tomorrow, Kaspar will."));
c.push(h2("Pieter announces himself"));
c.push(qfr("Shütteln", "Maître Pieter ! On me disait que vous étiez au cachot. Ou en fuite. J’avais parié sur la fuite."));
c.push(qfr("Shütteln", "Dix couronnes si vous gagnez. Deux si vous sortez sur vos jambes. Rien si on vous sort. Et vous me laissez dire ce que je veux de vous là-haut."));
c.push(qfr("Bertold", "Ils ont frappé le champion d’Ubersreik à cinq contre un, dans une taverne, la veille du combat ! Ce soir, il n’y a plus de taverne. Ce soir, il est seul ! Le colosse… contre le chien blanc !"));
c.push(h3("In the tunnel: Felix and Gunnar"));
c.push(body("Give the two players a minute with Pieter before he walks out. Felix’s card carries the tell; read it only if the player forgets."));
c.push(qfr("Felix", "Je l’ai regardé tuer pendant un an. Il feinte à la gorge et il prend le genou. Toujours le genou d’abord. Une fois que tu es par terre, il ne se presse plus."));
c.push(qfr("Gunnar", "Ne recule pas. Une bête compte tes pas en arrière."));
c.push(h2("The hound"));
c.push(gm("Nobody sees Reikhardt tonight: the champion is “resting on the Shallyans’ orders”. Eisfange is led in by four handlers on poles."));
c.push(readAloud("Le chien blanc entre dans la fosse sans laisse. Il est plus grand que dans ton souvenir, Pieter. Il ne tourne pas autour de toi comme un chien : il s’arrête, il lève le museau, il hume l’air une fois, longuement. Ses babines se retroussent. Le long de son flanc gauche, le poil repousse mal sur une cicatrice rose, toute fraîche, de la longueur d’une lame."));
c.push(dataTable(["M", "WS", "S", "T", "I", "Ag", "WP", "W"], [
  ["9", "70 (Bite 80)", "55", "50", "72", "55", "55", "16 / 24"],
], [900, 1900, 900, 900, 900, 900, 900, 1960]));
c.push(labelDetailTable([
  ["Bite", "Damage 11 + SL. Savage: counts as Damaging (use the units die as SL if it is higher). Soak: 6 (Toughness Bonus 5, pelt 1)."],
  ["Fear 1", "Pieter needs +1 SL on Cool (40) to master it; he may try at the end of each round. Until then, −1 SL on every test against the hound."],
  ["Werewolf’s flesh", "Regains 1 Wound at the start of each round. This stops for good the first time the flank scar is struck."],
  ["The flank", "Average (+20) Perception to read the scar; automatic if Pieter remembers Kaspar’s blow. A called strike there is at −20 to hit and deals +2 Damage. From then on the hound guards that side: he loses 1 Advantage at the start of each round."],
  ["Takedown", "When the bite wins by +3 SL or more: Opposed Strength (Pieter 50 vs 55) or Pieter is Prone. Felix’s tell: if Pieter announces he is watching his knee, he gets +20 on that Strength test."],
  ["Furious Assault", "After a bite that wounds, Eisfange may spend 1 Advantage for a second bite. Advantage only, never his Move: break his momentum and he bites once."],
  ["Combat Reflexes, Implacable", "Initiative 82 for turn order. No penalty from Bleeding."],
  ["Dirty Fighting", "Already counted in the bite. On a Critical he goes for the face or the sword hand; roll the location, then pick the nearer of the two."],
]));
c.push(gm("Pieter’s numbers, from his sheet: Melee (Basic) 60, Brawling 55, warhammer Damage 9 + SL, Cool 40, Endurance 61. With the Large Shield raised he soaks 11 on the body, 9 on the legs. So a plain bite lands 2–5 Wounds, and a plain hammer blow 3–6. The hound wins about two exchanges in three, heals, and bites twice when he has Advantage. Left alone, Pieter is at 0 Wounds in five or six rounds. He needs the flank, his corner and the crowd."));
c.push(labelDetailTable([
  ["Softer", "Drop Werewolf’s flesh. The fight becomes roughly even once the crowd turns."],
  ["Harder", "Add Robust 2 from your token (soak 8). Do this only if the players stack every lever in the first two rounds."],
  ["Pit rules", "One hand weapon and a shield, armour allowed, no missile weapons. Until a fighter yields or cannot rise. Eisfange does not yield."],
  ["Saif al-Janub", "Legal if Pieter carries it (Kaspar has it). The hound knows the blade: +1 Advantage for Pieter at the start."],
  ["Yielding", "Pieter throws down his weapon. Eisfange gets one more bite before the poles arrive. 2 GC if he walks out."],
  ["The poles", "The handlers move only after a Critical Wound on Pieter, and take two full rounds to pull the hound off."],
]));
c.push(h3("The crowd"));
c.push(dataTable(["STEP", "THE HALL", "EFFECT"], [
  ["1 — Huées (start)", "Boos, thrown crusts, “assassin !”", "Pieter −10 Cool."],
  ["2 — Murmures", "They have stopped booing. They are watching.", "None."],
  ["3 — Partagée", "Half the benches are shouting his name to spite the other half.", "Pieter +10 Cool."],
  ["4 — Debout", "A thousand people stamping in time.", "Pieter +1 Advantage at the start of each round. Fear no longer applies."],
], [2400, 4160, 2800]));
c.push(bullet("Up one step", "Pieter wounds the hound (once per round); gets up from Prone; takes a Critical Wound and stays standing."));
c.push(bullet("Up two steps", "The first blow on the flank scar."));
c.push(bullet("Down one step", "A full round where Pieter only defends or gives ground; anything that looks like help from outside the pit."));
c.push(warning("Pieter has 3 Fate, no Fortune, and Corruption 7/8. Do not pull the wolf’s blows. If he burns Fate, he wakes on the sand at 0 Wounds with the poles between him and the hound, and the bout is lost."));
c.push(h3("Outcomes"));
c.push(dataTable(["RESULT", "WHAT FOLLOWS"], [
  ["Pieter wins", "Eisfange is dragged out at 0 Wounds. No transformation, no proof. 10 GC, counted out by Gerd. Half the hall cheers a villain. Reikhardt files no charges; his hatred is private now. Lena « Deux-Sous » sends a jug to the dormitory."],
  ["Pieter loses or yields", "2 GC if he walks out. No charges: the debt is paid in blood, in public. Record Wounds and Critical Wounds; they carry into the 17th and into the sewers."],
  ["Pieter does not fight after all", "Bertold announces the forfeit. Klaus Wenner takes the bout and loses his sword arm. Contract void, Silvi says nothing, and the summons (section 14) is served on all five at noon tomorrow."],
], [2400, 6960]));
c.push(h3("As the hall empties"));
c.push(readAloud("Au bord de la fosse, un gamin se faufile jusqu’au caporal Vielfrass et lui parle à l’oreille. Le sourire du caporal reste en place, mais il ne va plus jusqu’aux yeux. Il repose sa chope pleine. Ses hommes se lèvent avec lui, sans finir les leurs, et ils sortent par la porte des écuries."));
c.push(gm("Pieter cannot know it: on the docks, Kessel’s Chandlery is open to the night and a witch hunter is burning its contents on the quay. Nobody sees Vielfrass in Ubersreik after tonight."));
c.push(h3("Silvi’s cold fact (only if Pieter fought)"));
c.push(readAloud("Dans le tunnel, sous les gradins, Silvi Kreutzhame t’attend. Elle ne décroise pas les bras. Elle te regarde comme on regarde une facture enfin réglée."));
c.push(qfr("Silvi", "Tu m’as insultée devant mes gens. Et tu es descendu dans la fosse quand même. Je paie ce que je dois."));
c.push(qfr("Silvi", "Otto Gault tient un second registre. Ce qu’il prélève sur la part du Baron, depuis des années. Son comptable s’appelle Kurt Pfennig. Il dort au-dessus de la Cage Dorée. Dis-le à ton cousin."));
c.push(qfr("Silvi", "C’est tout. Nous sommes quittes. Nous ne sommes pas amis."));
c.push(gm("No plan, no men, no money, no Lowhaven dossier. Her motive is unchanged: Otto is the lieutenant pushing to finish the Lowhavens. Whether Pieter remembers the name tomorrow is up to the player."));
c.push(music("Felix’s entrance: Conan the Barbarian — “Anvil of Crom” (Basil Poledouris). Eisfange enters: The Grey — “Into the Fray” (Marc Streitenfeld). The bout: Princess Mononoke — “The Demon God” (Joe Hisaishi), on a loop. Silvi: nothing but the hall emptying overhead."));

// ─────────────────────────────────────────────────────────────
section("5. SCENE 2 — PIETER’S NIGHT AND MORNING");
c.push(timeBox("NIGHT OF THE 16TH → BEZAHLTAG 17TH, NOON • 15 MINUTES AT THE TABLE"));
c.push(h2("The dormitory"));
c.push(readAloud("On te donne une paillasse dans le dortoir des combattants. Ekkehard pose devant toi un jarret entier, sans un mot, comme on pose une offrande. Gunnar est assis contre le mur, sa hache en travers des genoux. Il ne dort pas. Il ne te demande pas si tu as mal."));
c.push(qfr("Gunnar", "Les rats. Vous descendez quand ? … Tu ne sais pas. Alors quand tu sauras, envoie quelqu’un. Je serai à la grille de l’Éperon au coucher du soleil."));
c.push(gm("Normal overnight recovery. Gerd stitches what needs stitching (Heal 45, once). If Pieter went down to a Critical Wound, he wakes at the Shallyans’ instead, among the burned of the Red Moon, at ten in the morning; Rolf finds him there."));
c.push(h2("Rolf at the gate"));
c.push(readAloud("Le matin est gris. Devant la grille de l’Éperon, un homme attend, assis sur une borne, le bras gauche en écharpe. Il a le teint de quelqu’un qui n’a pas dormi. Quand il te voit, il se lève trop vite."));
c.push(qfr("Rolf", "Pieter Schmidt ? Le cousin de Kaspar. Je suis Rolf. Rolf Vane. Le frère de Silas."));
c.push(qfr("Rolf", "Elsa les a fait appeler hier soir, lui et le poète. C’est moi qu’elle avait envoyé. Ils ne sont pas venus. J’ai fait tout le Dunkelfeucht cette nuit. Personne ne sait où ils sont."));
c.push(qfr("Rolf", "Elle ne s’en prendra pas à eux. Pas tout de suite. Elle s’en prendra à celui qui devait les ramener. Je la connais. Je sais comment elle compte."));
c.push(qfr("Rolf", "Tu sais où il est. Dis-lui de venir. Avant ce soir. Dis-lui que c’est Rolf qui demande. Je t’en supplie."));
c.push(gm("Rolf is the Lowhaven mole and knows the gang is starting to look for one; a failed errand is the last thing he can afford. He is sincerely afraid for himself. He will not go beyond the walls to search: he has been told where to be tonight and dares not be missed."));
c.push(labelDetailTable([
  ["If Pieter presses him", "Charm or Intimidate, Average (+20): « Ce soir, elle les prête à Otto. Une maison de marchands, je ne sais pas laquelle. On m’a dit d’y être à la huitième cloche, moi aussi. » He does not know it is for Kaspar."],
  ["What that gives the table", "The eighth bell. Two hours later Kaspar shows a note that says the eighth bell. Let the players make the link; do not make it for them."],
  ["If Pieter asks about the arm", "The Cage, a week ago. « J’ai glissé. »"],
  ["If Pieter promises", "Rolf grips his hand with his good one, hard, and goes."],
]));
c.push(absent("If Pieter cannot be found, or does not pass the message, or Ludwig and Silas do not come: Elsa counts the hours on Rolf. He is at the Stiegler house tonight all the same, with a line of fresh black stitches from the corner of his mouth to his ear — neat, even, a seamstress’s work. He does not speak all evening. Kaspar sees it. Silas hears of it."));
c.push(h2("A face in the market"));
c.push(readAloud("Sur la Marktplatz, on dresse les étals de la veille de fête. Tu la vois de dos, d’abord : une veste de chasseuse, usée aux coudes, que tu connais. Un panier au bras. Un petit livre noir serré contre la poitrine. Elle achète du linge blanc à une lingère, elle paie, elle se retourne — et c’est Ingrid, amaigrie, un marteau de fer-blanc au cou. Vos regards se croisent. Elle ne sourit pas. Elle ne fuit pas non plus : elle baisse les yeux, comme on referme une porte, et la foule passe entre vous."));
c.push(gm("If he pushes through, she is gone toward the Temple quarter. Do not let him catch her here. She was buying linen for dressings. The scene belongs at the Pious Cup."));
c.push(h2("The city, seen in passing"));
c.push(bullet("The Margarethe", "A Nuln barge ties up at noon. Thirty passengers, most of them Halflings, none smiling, all with long bundles. Dockers step out of their way."));
c.push(bullet("The Barracks", "Carpenters are raising a platform in front of the gate for tomorrow’s review. Beside it, a second gang is setting a single tall post in the cobbles and stacking faggots under a tarpaulin."));
c.push(bullet("The talk", "« Ils en ont pris un. Un sergent. Un adorateur. C’est le Temple qui l’a livré. » Nobody mentions four strangers and a witch hunter."));
c.push(gm("Thucydion, in town for provisions, finds Pieter before noon — or Pieter finds the others through Cordelia’s door. Do not spend table time on it."));
c.push(music("The dormitory: no music. Rolf: The Proposition — “The Proposition #1” (Nick Cave & Warren Ellis). The market: Hollow Knight — “City of Tears” (Christopher Larkin), from the moment she turns round."));

// ─────────────────────────────────────────────────────────────
section("6. SCENE 3 — THE GREAT BRIDGE");
c.push(timeBox("BEZAHLTAG 17TH, 13:30 • 20 MINUTES AT THE TABLE"));
c.push(readAloud("Le Grand Pont est noir de monde. On accroche des guirlandes de buis aux lanternes, on roule des tonneaux vers la Marktplatz, et des enfants courent avec des marteaux de bois. Sous les arches, le Teufel est gris et rapide. Kaspar, tu tiens toujours le papier. Tu l’as lu trois fois. Il ne dit pas davantage."));
c.push(body("Hand over Johanna’s letter (section 14) if the player does not have it already."));
c.push(gm("Johanna wrote it at noon with Otto reading over her shoulder. Her lip is split; two of his men have been in the house since dawn. Average (+20) Intuition: she never calls him “mon Kaspar” — and here she does, in the one line that was not dictated. Challenging (+0): the ink changes before the last line. Neither points at Otto. If Pieter repeats Rolf’s words, the eighth bell does."));
c.push(h2("What Pieter has not heard"));
c.push(body("Let the four players tell him, in their own words: Hannah killed Jannik; Ursula was at the tower that night; Ingrid is at the Pious Cup and nobody is holding her there. Give Pieter’s player the silence afterwards."));
c.push(h2("Wahlund’s hour"));
c.push(readAloud("Un apprenti ratier vous trouve au milieu du pont, hors d’haleine, une cage vide à l’épaule. C’est Fritz Vogelman, de la Guilde."));
c.push(qfr("Fritz", "Le maître est en bas depuis l’aube, avec les autres. Il a laissé un mot pour vous. « Demain, avant le jour, à la grille de la Guilde. Pas avant. Celui qui descend ce soir descend sans guide. »"));
c.push(qfr("Fritz", "Et la dame au visage brûlé est passée ce matin. Elle a dit qu’elle serait à la grille ce soir, au crépuscule. Parce qu’un de vous lui a dit ce soir."));
c.push(gm("Kaspar told Ursula “tonight”. If nobody sends her word, she waits at the grate from dusk until the ninth bell, alone, and is colder for it at dawn. Gunnar likewise needs the hour (the Tin Spur gate, at sunset). Two small errands; note who runs them."));
c.push(h2("The evening’s clock — say it aloud"));
c.push(dataTable(["WHEN", "WHERE", "WHAT IT COSTS TO SKIP"], [
  ["Before dusk", "Elsa’s back room (Ludwig and Silas)", "Rolf pays tonight. Their own account comes after the feast."],
  ["17:00–18:00", "The Pious Cup, during the evening office", "No Hannah, no 20 GC, no Bastards of the Reik. Ingrid in tomorrow’s crowd."],
  ["Sunset", "Tin Spur gate (Gunnar); Guild sewergate (Ursula)", "A Slayer who was not told the hour. A witch hunter who waited for nothing."],
  ["20:00", "The Stiegler house", "Johanna and her father pay in Kaspar’s place."],
  ["Before first light", "The Guild sewergate", "Wahlund goes down without them."],
], [1700, 3700, 3960]));
c.push(h3("If they insist on going down tonight"));
c.push(gm("They can. At dusk they find Ursula at the grate and, a quarter-hour later, Wahlund’s party coming up with Mårten on his back (section 11, first read-aloud). Wahlund turns round with them if they will not wait; Melina follows him; Anders and Rickard stay with Mårten. Both allies start the crawl Fatigued. Gunnar comes only if someone fetched him. No Bastards. Close the session at the grate, earlier than planned. The Pious Cup and the Stiegler house resolve by their purple boxes, and Kaspar learns of the second one after Sigmartag."));
c.push(h3("Ludwig in town"));
c.push(labelDetailTable([
  ["Today", "Beak, quills at the temples, yellow eyes. −10 Fellowship, Acute Sense (Sight). Hood and scarf are enough at a distance and in bad light."],
  ["Face to face", "Opposed Stealth vs Perception, −10 in daylight at arm’s length."],
  ["If seen by strangers", "A scream, a pointed finger, “mutant”. A mob in three rounds near the Marktplatz or the Temple; on the eve of Sigmartag it has templars in it."],
]));
c.push(music("Arcanum: Of Steamworks and Magick Obscura — “Arcanum” (Ben Houge, string quartet). Stop it when Fritz arrives."));

// ─────────────────────────────────────────────────────────────
section("7. FLOATING — ELSA’S PRICE AND KURT PFENNIG");
c.push(timeBox("BEZAHLTAG 17TH, AFTERNOON • 5–15 MINUTES • BOTH OPTIONAL"));
c.push(h2("Elsa (only if Ludwig and Silas go)"));
c.push(body("The same back room as the branding. The brazier is lit. Two men at the door. Rolf waits in the corridor and breathes again when he sees his brother."));
c.push(readAloud("Elsa Gruber coud. Elle ne lève pas les yeux quand vous entrez. L’aiguille passe, ressort, tire le fil. Sur la table, à côté de la bobine, il y a le fer. Il est posé dans les braises, et il a la couleur d’une cerise."));
c.push(qfr("Elsa", "Vous voilà. Je commençais à le faire chauffer pour rien."));
c.push(qfr("Elsa", "Vous avez dit le nom du Baron à des gardes pour sauver vos peaux. Ce nom-là n’est pas à vous. Vous l’avez emprunté. Vous allez le rendre."));
c.push(qfr("Elsa", "Ce soir, Otto règle un compte. Maison Stiegler, à la huitième cloche. Vous y serez tous les deux, avec ses hommes. Vous tiendrez celui qu’on vous dira de tenir. Vous savez très bien qui."));
c.push(qfr("Elsa", "Si l’un de vous manque, s’il lâche, s’il prévient — je n’enlèverai pas la marque, Ludwig. J’enlèverai le barbier."));
c.push(labelDetailTable([
  ["Ludwig’s face", "Opposed test: his Stealth or Entertain (Acting), hood and scarf, against her Perception (50). If she sees: « Montre. … Cache ça. » Nothing more today. A mutant under the Baron’s brand is a thing to be burned out, after the feast."],
  ["If they refuse to her face", "She nods to the door. Silas is held, and Ludwig chooses which of Silas’s fingers pays. Then the order stands."],
  ["If they accept and warn Kaspar", "She cannot know before tonight. She will know from how the evening goes."],
]));
c.push(absent("You expect them to stay away. Then nothing reaches them before Sigmartag. Rolf pays tonight (section 5), Kaspar has two fewer friends inside the house, and Elsa settles with them in the epilogue."));
c.push(h2("Kurt Pfennig (only if Silvi spoke and Pieter passed it on)"));
c.push(gm("Fifty, ink on his cuffs, keeps the Baron’s books for the Gilded Cage and Otto’s other book besides. Garret above the Cage. Frightened of Otto, more frightened of the Baron, and for two years he has dreamed of someone making the choice for him."));
c.push(labelDetailTable([
  ["Getting to him", "By day the Cage is Otto’s house: six men on the floor. Kaspar walks in unchallenged until dusk. After 19:00 Otto’s best men are at the Stiegler house and only two remain."],
  ["Making him talk", "Intimidate or Charm, Challenging (+0); +20 if Kaspar promises the Baron will hear he cooperated. He says where the ledger is; he does not hand it over."],
  ["The ledger", "A thin black account book under a loose stair-tread in his garret. Four years of skimming, in Pfennig’s hand, Otto’s mark against each sum."],
  ["A copy", "Ludwig, three damning pages in an hour: Art (Writing) or Read/Write, Average (+20). It costs the hour before the Pious Cup or the hour after it."],
]));
c.push(music("Elsa: Road to Perdition — “Rock Island, 1931” (Thomas Newman), very low. Pfennig: none."));

// ─────────────────────────────────────────────────────────────
section("8. SCENE 4 — THE PIOUS CUP");
c.push(timeBox("BEZAHLTAG 17TH, BEST WINDOW 17:00–18:00 • 45 MINUTES AT THE TABLE"));
c.push(readAloud("Derrière le Temple de Sigmar, la rue est étroite et propre. Des géraniums aux fenêtres. Une enseigne peinte se balance au-dessus d’une porte basse : une coupe, et un marteau posé en travers. La cloche du Temple sonne l’office du soir, et la rue se vide vers le parvis — des vieilles dames en coiffe, un prêtre maigre qui marche vite, une femme forte qui ferme la porte derrière elle sans tourner la clé."));
c.push(readAloud("À l’intérieur, il fait tiède. Cela sent la bergamote, la cire d’abeille et la laine mouillée. Six tables, des nappes blanches, des tasses retournées sur leurs soucoupes. Aux murs, des canevas brodés au point de croix : « Le Marteau veille. » « Qui se tait consent. » Un tricot attend sur une chaise, les aiguilles plantées dedans. Un chat roux ouvre un œil, vous juge, et le referme. Au-dessus de vos têtes, une latte de plancher craque. Quelqu’un verse de l’eau dans une cuvette."));
c.push(h2("The house"));
c.push(labelDetailTable([
  ["Ground floor", "Tea room. Kitchen behind, with a kettle still warm and a door to a small yard against the Temple’s back wall."],
  ["The stairs", "Narrow, steep, waxed. One person at a time. A landing with a window and a washstand."],
  ["Upstairs", "Frau Krämer’s room; a shared room with two cots; a store room turned chapel, a hammer on the wall and a list of names pinned beneath it — Engel first, Cordelia fourth, an elf’s description ninth."],
  ["Who is here", "During the office: Hannah and Ingrid only. At any other hour: Frau Ottilie Krämer, three old ladies knitting, and from late afternoon Father Ernst Ricker."],
  ["If they come at another hour", "The old ladies do not fight. They scream, stand in doorways, and one runs for the Temple guard: six templars in five minutes. Ricker preaches at the PCs and must be struck to be silenced — a hanging matter on any day, and tonight the crowd will not wait for a court."],
]));
c.push(gm("Ursula is not here and does not care what they do: her deal is paid. Nobody will vouch for them afterwards."));
c.push(h2("Ingrid, on the landing"));
c.push(readAloud("Elle est sur le palier, les manches roulées, les mains dans une cuvette. L’eau est rose. Elle essore une bande de linge, l’étend sur la rampe à côté de trois autres, et elle ne se retourne qu’à la quatrième marche — celle qui grince. Elle ne crie pas. Elle n’a pas d’arme. Son arbalète est quelque part sous un lit, débandée depuis des jours. Elle s’essuie les mains sur son tablier, lentement, comme quelqu’un qui a déjà vécu ce moment plusieurs fois dans sa tête."));
c.push(qfr("Ingrid", "Pieter. Je t’ai vu ce matin. Je me suis dit : il viendra avant ce soir. Tu as toujours été ponctuel."));
c.push(body("Play it in three movements. Let Pieter’s player speak between each; the lines below are what she holds, not a monologue."));
c.push(h3("First — what she says happened"));
c.push(qfr("Ingrid", "Le sorcier a tué Jannik. Lui et tout ce qui est mort cette nuit-là. La rue s’est ouverte comme une bouche. Aldric criait encore quand la terre s’est refermée. Tout ce qui est arrivé après, c’est lui qui l’a fait arriver."));
c.push(qfr("Ingrid", "Ici, on me donne du linge à laver et des prières à apprendre. Personne ne me demande ce que j’ai fait ce soir-là. Tu comprends ce que ça vaut ?"));
c.push(h3("Second — what she keeps"));
c.push(readAloud("De la poche de son tablier dépasse son petit livre de prières. Entre les pages, plié en quatre, usé aux plis, il y a un papier que tu reconnais sans le lire. L’avis de prime. Hannah Baumann, vingt couronnes. La moitié de Jannik — il l’avait déchiré en deux pour que vous en ayez chacun un morceau."));
c.push(gm("She kept the warrant for the woman she now serves. She cannot have said why. If Pieter sees it and names it, that is worth more than any argument (table below)."));
c.push(h3("Third — when he says what she already knows"));
c.push(body("If Pieter tells her how Jannik died — his crossbow unloaded, shot from the front, at arm’s length, by someone he let come close — she does not argue. Read this."));
c.push(readAloud("Elle ne dit rien pendant un long moment. En bas, le chat saute d’une chaise. Puis, très bas, sans te regarder :"));
c.push(qfr("Ingrid", "Il a dit mon nom. Pas le sien. Le mien. Il s’est tourné vers moi pour me dire de courir, et elle a tiré."));
c.push(qfr("Ingrid", "Si elle a eu tort, alors je suis restée debout à regarder mourir le seul ami que j’avais, et ensuite je l’ai suivie, elle. Tu veux que je sois quoi, Pieter ? Dis-le. Je serai ça."));
c.push(dataTable(["WHAT PIETER SAYS OR SHOWS", "EFFECT"], [
  ["The facts of Jannik’s death, plainly, without accusing her.", "+20, and the third movement plays."],
  ["He names the warrant in her prayer book.", "+20."],
  ["Ursula was there and says the same.", "+10. « Ursula a quitté Ricker. Elle dirait n’importe quoi. » But she heard it."],
  ["He offers her something to be other than this: a road, a job, his company.", "+10."],
  ["Threats, the bounty as a reason, “you’re coming with us”.", "−20."],
  ["He blames her for Jannik.", "−20. She agrees with him, and it closes her."],
  ["Kaspar or Thucydion speak for him, or stand behind him on the stairs.", "−10. She knows what they are."],
], [5600, 3760]));
c.push(gm("Resolve once, after the talk: Opposed Charm (Pieter 41) vs Cool (Ingrid 45), with the modifiers earned."));
c.push(dataTable(["RESULT", "INGRID"], [
  ["Pieter wins by 2 SL or more", "She steps aside and sits down on the top stair with her back to the chapel door. She takes no part. She does not turn on Hannah."],
  ["Pieter wins by less, or a tie", "She stands in the chapel doorway with her arms at her sides. « Passe. Mais il faudra me pousser. » She does not resist being moved. Hannah has had the time to level the pistol."],
  ["Ingrid wins", "She goes into the shared room and comes back stringing the crossbow. She fights beside Hannah: to stun where Pieter is concerned, to wound otherwise."],
], [3200, 6160]));
c.push(gm("If Pieter is the one persuaded — to leave them, or to help them — take it seriously. Hannah accepts a truce on one condition: the elf leaves the house now. What Pieter then owes the others is theirs to settle, tonight, with two hours to the eighth bell."));
c.push(h2("Hannah Baumann"));
c.push(readAloud("Elle est debout au fond de la chapelle, dos au mur, un pistolet dans la main droite. La gauche pend, raide, bandée de frais : elle n’a jamais tout à fait guéri. Ses cheveux ont blanchi par mèches. Elle vous regarde entrer un par un, et quand elle voit l’elfe, quelque chose s’éclaire dans son visage, quelque chose comme de la joie."));
c.push(qfr("Hannah", "Toi. Sigmar est bon. Il me rend ce qu’il m’a pris."));
c.push(qfr("Hannah", "J’ai tenu par les doigts au bord d’une fosse pendant que mes frères étouffaient sous moi. Vous croyez que j’ai peur de cinq vauriens et d’une prime ?"));
c.push(qfr("Hannah (si on l’interroge sur Jannik, sans regarder Ingrid)", "Il allait nous vendre. Je l’ai sauvée. Je recommencerais."));
c.push(labelDetailTable([
  ["Stats", "Witch Hunter profile. One pistol shot (no time to reload), then sword. Left arm weak: no off-hand, no shield."],
  ["First shot", "At Thucydion, always, if he is in sight. He has no Fate. Roll in the open."],
  ["If the elf is not there", "She holds the shot for whoever touches Ingrid."],
  ["She does not surrender", "At 0 Wounds she can be bound. Unconscious or dead, she is worth the same."],
  ["The room", "Two attackers at a time through the door. The window gives on the yard: she jumps at a third of her Wounds (Athletics; Falling 3 yards)."],
]));
c.push(h2("The bounty"));
c.push(gm("20 GC, dead or alive. Carrying a body or a bound woman from behind the Temple at the hour the office lets out is its own problem: Stealth for the group, a cart, or a very good lie. Ricker comes home at 18:00 to an open door."));
c.push(readAloud("Devant la caserne, l’estrade est finie. À côté, le poteau est planté, et les fagots sont rangés dessous comme du bois pour l’hiver. Le sergent Bleich lève les yeux de son registre, vous reconnaît, regarde ce que vous apportez, et ne dit rien pendant un moment."));
c.push(qfr("Sgt. Bleich", "Baumann. Vivante ou morte, c’était écrit. … Vingt couronnes. Signez là. D’une croix, si vous préférez — on a déjà vos noms."));
c.push(gm("The Watch pays, in full, tonight. Bleich asks no questions he does not want answered. If they ask about the post: « Demain, pendant la revue. Le sergent Geldrecht. La capitaine y tient. » Nothing more is offered here."));
c.push(gm("20 GC is Giordano’s price to the coin (Bridge House Inn, paid in advance). If he is paid before midnight, Leif, Gaenefys, Giordano and their swords are at the grate before first light, and his account of the Skaven opens the next session."));
c.push(h2("Outcomes"));
c.push(dataTable(["OUTCOME", "WHAT FOLLOWS"], [
  ["Hannah taken or killed, Ingrid stepped aside", "Bounty paid. Ingrid leaves the city tonight, alone. On the doorstep she tears her half of the warrant in two and gives Pieter a piece — or keeps both, according to how he spoke to her."],
  ["Hannah taken or killed, Ingrid in the doorway", "Bounty paid. She stays in the empty house until Ricker comes home. She will be in the crowd tomorrow."],
  ["Ingrid fought", "As above if she lives. If she dies, Pieter’s player decides who carries her down the stairs. There is no bounty on her."],
  ["They walk away", "No bounty, no Bastards. Hannah’s list stays on the wall. Jacob’s inquiry is unanswered."],
  ["Hannah escapes through the window", "She reaches the Temple. By nightfall Ricker is preaching against “the sorcerer’s hired knives”, with descriptions."],
], [3600, 5760]));
c.push(absent("If they never come: Hannah and Ingrid stay where they are. The expedition goes down with Wahlund’s handful, Gunnar and no Bastards. Pieter sees Ingrid once more — tomorrow, in the crowd before the Barracks, standing beside a woman with white in her hair."));
c.push(music("The street and the tea room: Phantom Thread — “House of Woodcock” (Jonny Greenwood). Ingrid and Pieter: Atonement — “Elegy for Dunkirk” (Dario Marianelli), started on « Il a dit mon nom ». Hannah: Kingdom of Heaven — “Crusaders” (Harry Gregson-Williams), then nothing but breathing."));

// ─────────────────────────────────────────────────────────────
section("9. SCENE 5 — THE STIEGLER HOUSE");
c.push(timeBox("BEZAHLTAG 17TH, 20:00 • 50 MINUTES AT THE TABLE"));
c.push(warning("Before anything else: KASPAR’S ARMOUR COMES OFF. The servant takes his cloak at the door; the men take the rest the moment they step out. Mail coat, coif, bracers, gauntlets, weapons, the lead talisman. He faces Otto in his shirt."));
c.push(h2("Three ways the evening starts"));
c.push(dataTable(["KASPAR COMES…", "WHAT CHANGES"], [
  ["Alone, as the letter asks", "The scene as written. Nobody is outside. The six beats run unless Kaspar finds a lever himself."],
  ["With friends in the street or the lane", "A dozen men hold the street. Followers are noticed on a failed Stealth vs Perception 45; two men drift in behind them. From outside they hear nothing until beat five. The scullery door is the only unwatched way in, and only if Johanna was reached this afternoon."],
  ["With the ledger, or its name", "Kaspar can stop Otto with a sentence (Levers). Otto never forgives it."],
], [3000, 6360]));
c.push(gm("Ludwig and Silas are not among Otto’s men unless they answered Elsa. If they did: Otto points — « Le poète, le bras gauche. Le barbier, tu regardes. On aura besoin de toi après. »"));
c.push(h2("The street"));
c.push(readAloud("La rue des Stiegler est une rue de marchands : des façades à pignons, des volets peints, une fontaine. Ce soir, elle est calme. Un charretier répare une roue sous une lanterne. Deux hommes fument sur un banc. Un troisième dort contre la fontaine, le chapeau sur les yeux."));
c.push(gm("Challenging (+0) Perception: the wheel is not broken, the sleeper’s hand is on a cudgel, and there are too many men for one quiet street. Kaspar knows the carter by name."));
c.push(h2("The door"));
c.push(readAloud("C’est la vieille Betke qui t’ouvre. Elle t’a connu gamin, Kaspar ; elle te donnait des pommes. Ce soir elle ne te regarde pas. Elle dit : « Mademoiselle vous attend au salon », d’une voix trop haute, et ses mains tremblent sur le loquet. Elle prend ton manteau. Elle le tient serré contre elle, comme pour t’empêcher de le reprendre."));
c.push(gm("Average (+20) Perception in the hall: mud on the stair carpet, far too much for one household. Eleven cups on the sideboard. A floorboard creaks overhead and stops. If he turns round, the front door has closed and the carter is standing in front of it."));
c.push(h2("The drawing room"));
c.push(readAloud("Otto Gault est assis à la table des Stiegler. Il mange. Un poulet entier, du pain blanc, le vin de la maison. Il a noué une serviette brodée à son cou. En face de lui, le père de Johanna sourit à son assiette vide et parle, d’une voix douce, de comètes, d’un cheval qu’il a eu, de la couleur du mercredi. Otto lui répond poliment, entre deux bouchées. Johanna est debout près de la cheminée. Elle a la lèvre fendue. Elle te regarde, et elle secoue la tête, à peine."));
c.push(qfr("Otto", "Kaspar. Entre. Tu as mangé ? Non, ne t’assieds pas."));
c.push(h2("The men"));
c.push(readAloud("Les portes s’ouvrent. Celle de la salle à manger, celle du couloir, celle de l’office. Ils entrent sans se presser, et tu les connais tous."));
c.push(dataTable(["WHO", "WHAT KASPAR REMEMBERS (READ ALOUD)"], [
  ["Dieter « Deux-Doigts » Hass", "C’est lui qui t’a appris à tenir un couteau. Il te salue du menton."],
  ["Uwe et Karl Brandt", "Les frères. Il y a sept jours, ils étaient à ta gauche dans l’escalier de la Cage."],
  ["Le vieux Henning", "Il t’a donné ton premier travail : surveiller une porte, une nuit entière, pour un sou."],
  ["Matthes le Rouge", "Tu lui as prêté trois pistoles cet hiver, pour enterrer sa fille. Il ne te les a jamais rendues."],
  ["Jochen « Sourire »", "Seize ans. Depuis la Cage, il raconte ton duel avec Bella à qui veut l’entendre. Il regarde ses bottes."],
  ["Rolf Vane", "Près de la porte, le bras en écharpe. Si personne n’est allé chez Elsa : de la bouche à l’oreille, une couture noire, toute fraîche, très régulière. Il ne dit pas un mot de la soirée."],
], [3000, 6360]));
c.push(gm("Kaspar is stripped now: armour, weapons, talisman, piled on the Stieglers’ sofa."));
c.push(h2("Otto’s speech — the clock"));
c.push(body("Six beats. Each is a moment where someone can act. If nothing has changed by the sixth, the hand is crushed."));
c.push(step("One", "« Je t’avais demandé une chose. Une seule. Et hier soir, j’ai vu Scite saluer la foule. »"));
c.push(step("Two", "« On me dit que tu es sorti du trou en criant le nom du Baron. Tu sais ce que ça m’a fait ? Rien. Le Baron a le dos large. »"));
c.push(step("Three", "« Tu es doué. C’est ça, l’ennui. Bella Lowhaven, la Cage, l’arène… Les gars te regardent. Alors ce soir, ils regardent. »"));
c.push(step("Four", "« Je ne vais pas te tuer. Un mort, on le pleure et on l’oublie. Toi, je veux qu’on te croise tous les jours. »"));
c.push(step("Five", "« Tenez-le. La droite. Sur la table. » (He moves the chicken aside and wipes the cloth with his napkin.)"));
c.push(step("Six", "He picks up the hammer he is named for."));
c.push(readAloud("Le père de Johanna rit doucement, pour lui-même. Dans la rue, une cloche sonne le quart. Personne dans la pièce ne te regarde en face, Kaspar. Sauf Otto."));
c.push(warning("If the sixth beat comes, do it. Kaspar’s right hand is destroyed. No Fate point undoes a maiming. Describe the sound, Johanna’s face, and the door closing. Nothing else. What Silas can still do about it is section 10."));
c.push(h2("Levers"));
c.push(dataTable(["LEVER", "HOW", "RESULT"], [
  ["The ledger, in hand, with a copy elsewhere", "Shown or read aloud in front of the men. No test.", "Otto goes grey. He has Kaspar beaten (to 0 Wounds, no maiming) to save face and walks out. He will kill them all after the feast if he can."],
  ["The ledger, bluffed", "Opposed Charm or Intimidate vs Otto’s Cool (50), −10. Naming Kurt Pfennig gives +20.", "Success: Otto stops at beat five and sends two men to the Cage. Fifteen minutes. Failure: he laughs and skips to six."],
  ["The Watch", "Before 19:30, to Wendt or a sergeant: armed men holding a burgher’s family on the eve of Sigmartag. Charm Challenging (+0), −10 for who they are.", "Eight Watchmen and whistles at beat four. The gang leaves by the back lane. Hand saved. Everyone in the Dunkelfeucht knows who called the Watch."],
  ["Mercy Lowhaven", "Sell her Kaspar’s whereabouts through Satrioli’s. She pays the 20 GC.", "At beat five the Margarethe’s fighters hit the street. Three sides, two dozen dead, Johanna and her father in the middle. Kaspar may crawl out — or leave in a Lowhaven sack."],
  ["Fire, noise, a diversion", "Their usual method.", "The street men run to it. Inside, Otto does not turn his head and goes straight to beat five. A fire here is a fourth fire, in a house with Johanna in it."],
  ["Johanna", "Reached during the afternoon (the house is watched: Stealth Hard (−20)).", "She cannot unsend the letter. She can leave the scullery door unbarred."],
  ["Silas: “let me do it” (only if he came as Elsa’s man)", "Charm vs Otto’s Cool: a surgeon breaks it cleaner, and it never works again — he swears it. Then Heal Challenging (+0).", "Two fingers and the wrist. −20 with that hand for a month, then whole. Otto finds out in a month."],
  ["Ludwig lets go (same condition)", "Kaspar: Opposed Strength vs Dieter, +20.", "Kaspar is loose in a room of twenty-four men. One round. The window gives on the street."],
  ["Force", "Five battered people against thirty-six.", "They lose. Otto maims Kaspar in front of his friends and has the rest thrown into the street."],
], [2300, 3700, 3360]));
c.push(gm("Otto: gang-boss profile, WS 55, Cool 50, two-handed hammer. He does not fight unless someone reaches him. His men: Thug profile. None of them wants this. None of them will stop it. If Pieter beat Eisfange last night, the men know it: +10 to any Intimidate he makes in this house."));
c.push(h2("After"));
c.push(readAloud("Otto repose le marteau sur la nappe. Il s’essuie les mains. Il regarde le tas sur le canapé — la maille, les lames, la petite plaque de plomb — et il hausse les épaules."));
c.push(qfr("Otto", "Rendez-lui ses affaires. Qu’il essaie de les porter."));
c.push(readAloud("Puis il se tourne vers la cheminée, et sa voix change : elle devient presque douce."));
c.push(qfr("Otto", "Mademoiselle Stiegler. Vous avez fait ce qu’il fallait. Votre père ne manquera de rien, j’y veillerai personnellement."));
c.push(qfr("Otto", "Demain, c’est jour de fête. Je vous emmène voir la revue. Une femme comme vous mérite mieux qu’un homme à qui il manque une main."));
c.push(qfr("Johanna", "J’ai fait ce que vous demandiez. Sortez de chez moi."));
c.push(readAloud("Il rit, sans méchanceté, comme on rit d’un enfant. Il prend son manteau. Sur le seuil, il dit : « Je repasserai. » Les hommes sortent derrière lui, un par un. Le petit Jochen est le dernier. Il s’arrête, il ouvre la bouche, et il ne trouve rien."));
c.push(gm("Kaspar keeps his gear and the talisman: Otto’s contempt, and my ruling on the open question from the handoff — overrule it if you want the talisman lost. Johanna will not go with Otto, tomorrow or ever, and he will come back; that is for after the campaign. She does not ask Kaspar to forgive her. Her father asks who the gentleman was."));
c.push(absent("If Kaspar does not come (or has gone down the sewers): Otto waits until the ninth bell. Then he has the father dosed, cup after cup, until the old man stops answering to his name; he will not come back from it. The men are sent out of the room. The door closes. Betke stands in the hall with her apron over her face. In the morning Johanna opens the shop as usual, and does not speak. Kaspar learns it after the feast from the grandson, or from Ottokar — her brother — who knows exactly whom to blame."));
c.push(music("Silence from the street to the drawing room: only the old man talking. When the doors open: Road to Perdition — “Ghosts” (Thomas Newman). After Otto leaves: The Assassination of Jesse James — “Song for Bob” (Nick Cave & Warren Ellis)."));

// ─────────────────────────────────────────────────────────────
section("10. SCENE 6 — SILAS’S TABLE");
c.push(timeBox("BEZAHLTAG 17TH, C. 21:30 • 25 MINUTES AT THE TABLE • ONLY IF THE HAND WAS CRUSHED"));
c.push(gm("This is Silas’s scene. The hand cannot be saved. It can be made to serve one more day, at a price, and only he knows how. If nobody thinks of it, let Silas’s player see the hand and read him the memory."));
c.push(h2("What Silas remembers"));
c.push(readAloud("Silas. Tu as déjà vu une main comme celle-là. Il y a des années, quand tu recousais les lutteurs de Mab Lowhaven pour trois sous la pièce. Un nommé Till Brenner, un docker, un gaucher. Une roue de charrette lui était passée sur la main la veille d’un combat qu’il ne pouvait pas manquer : il devait trop d’argent à trop de monde. Tu lui avais dit ce que tu pouvais faire. Ouvrir, vider le sang noir, remettre chaque os à peu près là où il allait, lier les doigts sur une attelle de fer comme on corde un jambon, et serrer jusqu’à ce que la main tienne par la ficelle plutôt que par elle-même. Il s’est battu le lendemain. Il a même gagné. Trois jours plus tard, la main était grise jusqu’au poignet, et tu la lui as coupée dans la même arrière-salle. Il t’a remercié les deux fois."));
c.push(h2("Where"));
c.push(dataTable(["PLACE", "THE THREE HEAL TESTS", "KASPAR’S INFECTION TEST"], [
  ["The Stieglers’ kitchen (Johanna boils the water and holds the lamp)", "+10 (light, linen, brandy)", "Endurance, Average (+20)"],
  ["The Rat Catchers’ Guild common room", "+0", "Endurance, Challenging (+0)"],
  ["Silas’s old room in the Dunkelfeucht", "+0; the gang knows the address", "Endurance, Challenging (+0)"],
  ["A tavern back room, a boathouse, wherever takes them", "−10 (light, noise, a landlord at the door)", "Endurance, Difficult (−10)"],
  ["Doktor Grat’s surgery, Physicians’ Guild", "+20 (her instruments, her hands)", "None. See “Grat’s price”."],
], [3900, 2900, 2560]));
c.push(h2("The operation"));
c.push(body("Extended Heal test, three rolls, one per stage. Silas needs 6 SL in total. Base difficulty Challenging (+0), plus the place."));
c.push(dataTable(["STAGE", "WHAT HE DOES", "KASPAR"], [
  ["1 — Open", "Cut along the back of the hand, let the black blood out, find what is left.", "Cool or Endurance, Challenging (+0), to keep still. On a failure, Silas’s roll for this stage is at −10."],
  ["2 — Set", "Each bone back to roughly where it lived. The longest stage.", "Same test. If Kaspar faints (failure by −4 SL or worse) the penalty is waived: he has stopped moving."],
  ["3 — Bind", "Iron splint, waxed cord, every finger lashed, pulled tight until the hand closes by the cord.", "Same test."],
], [1700, 4600, 3060]));
c.push(labelDetailTable([
  ["Helpers", "Someone strong holding the arm: +10 to Kaspar’s tests. Spirits or one of Cordelia’s draughts in him: +10 more. Thucydion can still buy at Cordelia’s door, on credit he already owes."],
  ["Fortune and Resolve", "Silas may spend as usual. He has no spare Fortune to waste; say so."],
  ["Describe", "The sound of the splint going on. Kaspar’s other hand on the table edge. Whoever is holding the lamp looking away at stage two."],
]));
c.push(dataTable(["RESULT", "KASPAR’S HAND"], [
  ["6 SL or more", "It closes. He can hold a weapon in it at −10 to every test that uses the hand, through Sigmartag. When he next sleeps, or at sunset tomorrow, it is dead for good; Silas takes it off in the epilogue."],
  ["Less than 6 SL", "It does not close. The hand is useless now and for good. A shield can be strapped to the forearm."],
  ["Botch: a total of −4 SL or worse, or a fumble on any stage", "The hand is lost. Kaspar also loses 1d10 Wounds (no reductions), takes his infection test at a further −20, and is at −10 to all tests tomorrow."],
], [3300, 6060]));
c.push(gm("Infection test (everywhere but Grat’s), after the last stage whatever the result: on a failure Kaspar has a Minor Infection. Running it by the book through tomorrow is enough; the epilogue will do the rest."));
c.push(warning("Tell Silas’s player the stakes before the first roll, all of them, including the botch. Then roll in the open. Do not let another PC’s Heal replace his: they can hold the arm."));
c.push(h3("Grat’s price"));
c.push(readAloud("La fenêtre du docteur Grat est la seule encore éclairée de la Guilde des Médecins. Elle ouvre elle-même, en tablier, une plume derrière l’oreille. Elle regarde la main avant de regarder les visages, et son regard s’allume."));
c.push(qfr("Grat", "Oh. Oh, mais c’est magnifique. Entrez, entrez. Non, pas vous — vous, le barbier. Je me souviens de vous. Vous aviez un trou dans le ventre et vous marchiez."));
c.push(qfr("Grat", "Je ne veux pas d’argent. Je veux regarder. Et je veux qu’il prenne ceci avant que vous commenciez : un fortifiant de ma composition. Pour le cœur."));
c.push(gm("She assists, perfectly: +20 to all three rolls, no infection test, and she talks to Silas throughout as to a colleague — the first person who ever has. She lends him a book on the way out. The “fortifiant” is Bronze Fever. Nothing shows before the epilogue; tomorrow Kaspar feels warm, clear-headed, almost well. Challenging (+0) Perception for Silas, once, at the instrument cupboard: a sweetish smell under the vinegar, and the door is closed a little too quickly. If Kaspar refuses the needle she is disappointed, shrugs, and helps anyway at +10 instead of +20."));
c.push(h3("If the hand was not crushed"));
c.push(gm("Skip the scene. Give Silas his moment elsewhere: Rolf, in the street after the men have gone, with or without stitches, unable to explain why he tried to stand between Kaspar and Bella a week ago. One question from Silas is enough to open it. Rolf does not confess; he asks his brother to leave the city."));
c.push(music("Silence for the three rolls: the instruments, the breathing. Once the result is known: The Proposition — “Martha’s Dream” (Nick Cave & Warren Ellis)."));

// ─────────────────────────────────────────────────────────────
section("11. SCENE 7 — THE SEWERGATE");
c.push(timeBox("BEZAHLTAG 17TH, LATE → SIGMARTAG 18TH, BEFORE FIRST LIGHT • 20 MINUTES AT THE TABLE"));
c.push(h2("Late: Wahlund comes up"));
c.push(readAloud("À la Guilde des Ratiers, la grille de l’égout est ouverte. Ils remontent un par un, noirs de vase jusqu’aux épaules. Melina. Rickard. Anders, le bras encore en attelle. Puis Wahlund, qui porte Mårten sur son dos comme un sac. Il le pose sur la table de la salle commune. Le jeune homme respire. Sa jambe ne ressemble plus à une jambe."));
c.push(qfr("Wahlund", "Ils creusent. Plus vite qu’avant. Des galeries neuves, étayées de frais, qui partent du repaire vers le sud, sous la vieille ville. On n’a pas pu les suivre : ils ont doublé les sentinelles."));
c.push(qfr("Wahlund", "Mårten ne descendra pas. Moi, si. Avant le jour. Avec vous ou sans vous."));
c.push(qfr("Melina", "Vous avez des têtes à faire peur. Dormez. On frappe à votre porte à la quatrième cloche. … Le nain, quelqu’un l’a prévenu ?"));
c.push(gm("“South, under the old town” is all Wahlund has. He does not say the Barracks because he does not know it. If the PCs were not at the Guild tonight, Fritz repeats it to them at the grate in the morning. Günther is still locked in the Guild cellar; Wahlund has not decided."));
c.push(gm("A few hours’ sleep: no Wound recovery, but nobody starts Fatigued. Those who did not sleep at all (operating, burying, running) start the crawl with one Fatigued condition."));
c.push(h2("Before first light"));
c.push(readAloud("La quatrième cloche n’a pas fini de sonner que vous êtes dans la cour de la Guilde. Il fait froid et il fait noir. Au-dessus des toits, vers l’est, le ciel est à peine moins noir qu’ailleurs. Autour de la grille, des lanternes sourdes, des silhouettes, de la buée. On vous compte à mesure que vous arrivez."));
c.push(dataTable(["WHO", "COMES IF…", "AT THE GRATE"], [
  ["Wahlund, Melina", "Always.", "Wahlund chalks a wave and a fin on the lintel, quickly, and wipes it with his sleeve."],
  ["Anders, Rickard", "Always. Anders with a splinted arm (−10 two-handed); Rickard slow.", "They check each other’s straps and do not speak."],
  ["Mårten", "Never.", "Watches from the common-room door, on a crutch."],
  ["Gunnar", "Someone gave him the hour.", "Already there. Has been for an hour. Fresh crest, fresh dye."],
  ["Leif, Gaenefys, Giordano", "Giordano was paid 20 GC before midnight.", "Leif nods to Pieter. Gaenefys strings her bow and looks at Thucydion exactly once."],
  ["Ursula", "Always — colder if she waited at dusk for nothing.", "Arrives last, alone, pistol at her belt."],
], [2200, 3300, 3860]));
c.push(h3("Ursula"));
c.push(qfr("Ursula", "On brûle Geldrecht à la troisième cloche du matin, devant la caserne, pendant la revue. La capitaine me veut sur l’estrade, à côté d’elle. Je ne peux pas ne pas y être."));
c.push(qfr("Ursula", "J’ai une cloche. Deux, peut-être. Après, je remonte, que vous ayez fini ou non. Alors montrez-moi vite quelque chose qui vaille la peine d’avoir menti au Temple."));
c.push(gm("That is her whole commitment, and it tells the players two true things: where Pfeffer will stand, and at what hour. It tells them nothing about where the powder is."));
c.push(h3("Ludwig’s face"));
c.push(readAloud("Ludwig. Tu n’as pas dormi : tu as senti tes os bouger. Quand Silas approche la lanterne, il ne dit rien, et c’est pire. Il n’y a plus de nez. Il y a un bec, recourbé, couleur de corne, et de chaque côté un œil rond et jaune qui ne cligne presque plus. Les plumes ont percé partout — brunes sur le crâne, blanches à la gorge. Tu veux parler, et ce qui sort ressemble encore à ta voix. Tu vois, dans le noir de la cour, chaque visage tourné vers toi, avec une netteté que tu n’as jamais eue."));
c.push(labelDetailTable([
  ["Rules from now", "−20 Fellowship in all, Fear 2, Acute Sense (Sight). No hood hides it at arm’s length."],
  ["Wahlund’s people", "They have seen worse below. Melina looks, spits, and hands him a lantern."],
  ["Gunnar", "« C’est à l’intérieur ou seulement dessus ? » He accepts any answer."],
  ["The Bastards", "Giordano raises his price by nothing and stands a little further off."],
  ["Ursula", "Opposed: Ludwig’s Stealth (hood, darkness, +20 if the others crowd round him) vs her Perception (55). If she sees, her hand goes to the rusty pistol and stays there."],
]));
c.push(qfr("Ursula (if she sees)", "Pas maintenant. Il y a pire en bas, et j’ai besoin de bras. Mais quand je remonterai, toi et moi, nous nous souviendrons de ce que j’ai vu."));
c.push(warning("Do not let the others talk her out of it. She has postponed it, which from her is a great deal. It is a debt for the epilogue."));
c.push(h2("The count"));
c.push(gm("Go round the table. For each PC: Wounds, Fate, Corruption, how many working hands, what they carry of Engel’s kit (three lead talismans, the grey-mist vial, the coffer and tongs). Say the allies’ names aloud. Write it all down: it is the first page of the next session."));
c.push(readAloud("Wahlund descend le premier. Puis Melina, puis les autres, un par un, et l’odeur monte à votre rencontre comme une chose qui vous attendait. Le dernier d’entre vous tire la grille derrière lui. Elle se referme avec un bruit de fer. Au même instant, très loin au-dessus de vos têtes, la première cloche du Temple se met à sonner. Puis une autre. Puis toutes les cloches d’Ubersreik. C’est le Sigmartag."));
c.push(absent("Whoever is not at the grate is not on the roster. Wahlund does not wait and does not send for anyone. If no PC comes at all, he goes down with Melina, Anders and Rickard, and none of the four is seen again; the bells ring all the same."));
c.push(music("Wahlund comes up: Return of the Obra Dinn — “Soldiers of the Sea” (Lucas Pope). The courtyard: nothing. The grate closes: Sicario — “The Beast” (Jóhann Jóhannsson), started on the first bell and left running as you close the session."));

// ─────────────────────────────────────────────────────────────
section("12. NPCs AND EISFANGE");
c.push(dataTable(["NPC", "WHO THEY ARE TONIGHT"], [
  ["Eisfange", "Reikhardt in wolf form. 16/24 Wounds, pink scar on the left flank. Full block in section 4."],
  ["Gunnar Brederson (player role)", "Giant Slayer, terse, patient with animals. In Pieter’s corner because a promise is a debt. Needs the hour for the grate."],
  ["Felix Scite (player role)", "The returned champion, thin, limping, owned by the Crosses. Hates the hound that took his place."],
  ["Bertold (player role)", "The voice of the arena. Entertain 55. Sells whatever Shütteln is paying for."],
  ["Lena « Deux-Sous » (player role, new)", "Bookmaker on the upper benches. Gossip and Charm 50. Tonight a dead hound would make her rich."],
  ["Rolf Vane", "Silas’s brother, Lowhaven mole, arm in a sling. Begs Pieter at the Tin Spur gate; pays if Elsa is not obeyed; one of Otto’s men at the Stiegler house."],
  ["Ingrid", "Cool 45. Unarmed on the landing. Keeps Jannik’s half of Hannah’s warrant in her prayer book."],
  ["Hannah Baumann", "Witch Hunter profile, weak left arm, one pistol shot, white in her hair. Worth 20 GC either way."],
  ["Frau Ottilie Krämer", "Keeps the Pious Cup. At the office with the old ladies and Ricker between 17:00 and 18:00."],
  ["Sgt. Konrad Bleich", "Took the five statements two days ago. Pays the bounty tonight and asks nothing."],
  ["Otto’s men", "Dieter « Deux-Doigts » Hass, Uwe and Karl Brandt, old Henning, Matthes le Rouge, Jochen « Sourire ». Every one a memory of Kaspar’s."],
  ["Kurt Pfennig", "Otto’s bookkeeper. Garret above the Gilded Cage."],
  ["Doktor Theodosia Grat", "Brilliant, talkative, delighted. Secret Nurgle shrine in the instrument cupboard. Her fortifiant is Bronze Fever."],
  ["Till Brenner", "Silas’s old patient from his Lowhaven days. A name in a memory; alive or not is yours."],
  ["Fritz Vogelman", "Rat-catcher apprentice. Carries Wahlund’s hour and Ursula’s."],
  ["Ursula Marbad", "At the grate at dawn with a bell or two to give. Due on Pfeffer’s platform at the third bell."],
], [2900, 6460]));

// ─────────────────────────────────────────────────────────────
section("13. MUSIC — SUMMARY");
c.push(dataTable(["SCENE", "TRACK", "SOURCE"], [
  ["Felix’s return", "“Anvil of Crom” — Basil Poledouris", "Conan the Barbarian (film)"],
  ["Eisfange enters", "“Into the Fray” — Marc Streitenfeld", "The Grey (film)"],
  ["The bout", "“The Demon God” — Joe Hisaishi", "Princess Mononoke (film)"],
  ["Rolf at the gate", "“The Proposition #1” — Nick Cave & Warren Ellis", "The Proposition (film)"],
  ["Ingrid in the market", "“City of Tears” — Christopher Larkin", "Hollow Knight (game)"],
  ["The Great Bridge", "“Arcanum” — Ben Houge", "Arcanum: Of Steamworks and Magick Obscura (game)"],
  ["Elsa", "“Rock Island, 1931” — Thomas Newman", "Road to Perdition (film)"],
  ["The Pious Cup", "“House of Woodcock” — Jonny Greenwood", "Phantom Thread (film)"],
  ["Ingrid and Pieter", "“Elegy for Dunkirk” — Dario Marianelli", "Atonement (film)"],
  ["Hannah", "“Crusaders” — Harry Gregson-Williams", "Kingdom of Heaven (film)"],
  ["The men step out", "“Ghosts” — Thomas Newman", "Road to Perdition (film)"],
  ["After Otto", "“Song for Bob” — Nick Cave & Warren Ellis", "The Assassination of Jesse James (film)"],
  ["After the operation", "“Martha’s Dream” — Nick Cave & Warren Ellis", "The Proposition (film)"],
  ["Wahlund comes up", "“Soldiers of the Sea” — Lucas Pope", "Return of the Obra Dinn (game)"],
  ["The grate closes", "“The Beast” — Jóhann Jóhannsson", "Sicario (film)"],
], [2200, 4160, 3000]));
c.push(gm("Silence: the dormitory; Silvi in the tunnel; the Stiegler house from the street until the doors open; the three Heal rolls; the courtyard before the grate."));

// ─────────────────────────────────────────────────────────────
section("14. PLAYER PROPS");
c.push(h3("Role card — Gunnar Brederson"));
c.push(prop([
  "GUNNAR BREDERSON — Tueur de Géants. Tu es dans le coin de Pieter.",
  "Tu parles peu. Tu ne mens jamais. Tu aimes les bêtes, et celle-ci ne te plaît pas.",
  "Ce que tu veux : que le garçon se batte bien. Gagner, c’est son affaire.",
  "Ton levier (une fois) : un rugissement depuis la barrière. Pieter gagne +1 Avantage.",
  "Tu as promis de descendre dans les égouts avec eux. Tu attends qu’on te dise l’heure.",
]));
c.push(h3("Role card — Felix Scite"));
c.push(prop([
  "FELIX SCITE — l’ancien champion, revenu ce soir d’entre les morts.",
  "Tu boites. Tu as passé des semaines dans une cave. La salle vient de se lever pour toi.",
  "Ce que tu veux : voir le chien blanc humilié. C’est son maître qui a pris ta place.",
  "Ce que tu sais : il feinte à la gorge et il prend le genou. Toujours le genou d’abord. Dis-le à Pieter dans le tunnel.",
  "Ton levier (une fois pendant le combat) : tu cries au bon moment. Pieter relance un test de défense.",
]));
c.push(h3("Role card — Bertold"));
c.push(prop([
  "BERTOLD — la voix de l’Éperon d’Étain.",
  "Tu annonces, tu commentes, tu inventes. La salle répète ce que tu dis.",
  "Ce que tu veux : un combat long. On te paie pour vendre le chien, et davantage si ça dure.",
  "Ton levier (à chaque round) : un test de Divertissement à 55. Si tu réussis, la foule monte ou descend d’un cran. À toi de choisir.",
  "Ta phrase d’ouverture : « Le colosse… contre le chien blanc ! »",
]));
c.push(h3("Role card — Lena « Deux-Sous »"));
c.push(prop([
  "LENA « DEUX-SOUS » — preneuse de paris, tout en haut des gradins.",
  "Tu as une ardoise, une voix qui porte, et des cousins partout.",
  "Ce que tu veux : tout le monde a misé sur le chien, à quatre contre un. Si le colosse gagne, tu gardes tout. Personne ne doit le deviner.",
  "Ton levier (une fois) : tu lances un chant dans les gradins. La foule monte ou descend de deux crans.",
  "Entre les rounds, annonce les cotes. Elles bougent.",
]));
c.push(h3("Johanna’s letter — already in Kaspar’s hand on the Great Bridge"));
c.push(prop([
  "Kaspar,",
  "Viens ce soir. À la maison, à la huitième cloche.",
  "Je ne peux rien écrire de plus.",
  "Viens seul. Je t’en prie.",
  "Mon Kaspar, pardonne-moi.",
  "J.",
]));
c.push(h3("Summons — served at noon on the 17th, only if Pieter did not fight"));
c.push(prop([
  "COUR DU BURGERMEISTER D’UBERSREIK — CITATION À COMPARAÎTRE",
  "Sur plainte du sieur Reikhardt Gestaltenstark, champion de la Compagnie Estimée,",
  "le nommé ______________ est cité à comparaître devant la cour, le Marktag 22 Sigmarzeit, à la troisième cloche,",
  "pour y répondre des chefs de coups et blessures, tentative de meurtre, et diffamation publique.",
  "Il lui est interdit de quitter la ville et ses faubourgs. Tout défaut vaudra aveu.",
  "Fait à la caserne de la Garde, le 17 Sigmarzeit. — Sgt. K. Bleich",
]));

// ─────────────────────────────────────────────────────────────
section("15. TRACKING — NOTE DURING PLAY");
c.push(dataTable(["TOPIC", "RECORD"], [
  ["Table business", "Endurance or Cool above threshold. Carrier of the coffer and tongs. −1 Corruption announced."],
  ["Eisfange", "Won, lost, yielded; flank struck; crowd step at the end; which levers the four roles used and in which direction. Pieter’s Wounds, Critical Wounds, Fate, purse."],
  ["Silvi", "Ledger and Pfennig given? Did Pieter pass it on?"],
  ["Rolf", "Did Pieter carry the message; did Ludwig and Silas go; stitches or not."],
  ["Elsa", "Did she see Ludwig’s face; did they accept; did they warn Kaspar."],
  ["Errands", "Who told Gunnar the hour; who told Ursula it was not tonight."],
  ["Pfennig", "Ledger found? Copy made? Who knows."],
  ["Pious Cup", "Who went. What Pieter said; the test and its margin; Ingrid’s choice and where she is now. Hannah taken, killed, escaped or left. Thucydion alive? Bounty paid; Giordano paid."],
  ["Stiegler house", "Who came, by which door; which lever, at which beat. THE HAND. Johanna and her father. Did Kaspar take his gear and the talisman?"],
  ["Silas’s table", "Place; the three rolls and total SL; result; infection; Grat’s needle taken or refused; the book."],
  ["Ludwig and Ursula", "Did she see the face. What she said."],
  ["Roster at the grate", "Every PC: Wounds, Fate, Resilience, Corruption, hands, Fatigued or not, Engel’s kit. Every ally present."],
], [2520, 6840]));
c.push(h2("What is waiting on the other side of the grate"));
c.push(bullet("Sigmartag, third bell of the morning", "Pfeffer’s review and Geldrecht’s pyre in front of the Barracks. K&H in the crowd. Ursula due on the platform. Otto has promised Johanna the review."));
c.push(bullet("Below", "The bomb, its place still unknown to the PCs. Vielfrass and his last men, somewhere in the tunnels. A Clawleader who remembers them."));
c.push(bullet("Carried into the crawl", "Silas above his Corruption threshold; Kaspar and Pieter one point from theirs; Thucydion without Fate; Ludwig with an eagle’s head; Kaspar’s hand, whatever is left of it."));
c.push(bullet("After the feast", "Elsa’s account with Ludwig and Silas; Otto and the ledger; Ursula and what she saw; Grat’s fortifiant; Reikhardt’s hearing if summoned; the Herald’s last issue."));

const styles = {
  default: { document: { run: { font: "Georgia", size: 22, color: C.ink }, paragraph: { spacing: { after: 80, line: 264 } } } },
  paragraphStyles: [
    { id: "Normal", name: "Normal", next: "Normal", quickFormat: true,
      run: { font: "Georgia", size: 22, color: C.ink },
      paragraph: { spacing: { before: 0, after: 80, line: 264 } } },
    { id: "CampaignTitle", name: "Campaign Title", basedOn: "Normal", next: "Normal", quickFormat: true,
      run: { font: "Arial", size: 52, bold: true, color: C.darkRed },
      paragraph: { spacing: { before: 0, after: 60, line: 520 } } },
    { id: "CampaignSubtitle", name: "Campaign Subtitle", basedOn: "Normal", next: "Normal", quickFormat: true,
      run: { font: "Arial", size: 29, bold: true, color: C.red },
      paragraph: { spacing: { before: 0, after: 80, line: 320 } } },
    { id: "CampaignHeading1", name: "Campaign Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
      run: { font: "Arial", size: 32, bold: true, color: C.red },
      paragraph: { spacing: { before: 0, after: 140, line: 280 }, outlineLevel: 0, keepNext: true } },
    { id: "CampaignHeading2", name: "Campaign Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
      run: { font: "Arial", size: 26, bold: true, color: C.darkRed },
      paragraph: { spacing: { before: 160, after: 80, line: 270 }, outlineLevel: 1, keepNext: true } },
    { id: "CampaignHeading3", name: "Campaign Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
      run: { font: "Arial", size: 24, bold: true, color: C.blue },
      paragraph: { spacing: { before: 140, after: 70, line: 260 }, outlineLevel: 2, keepNext: true } },
  ],
};

const numbering = { config: [
  { reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
    style: { paragraph: { indent: { left: 540, hanging: 270 }, spacing: { after: 60, line: 264 } }, run: { font: "Georgia", size: 22, color: C.ink } } }] },
  { reference: "steps", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT,
    style: { paragraph: { indent: { left: 540, hanging: 270 }, spacing: { after: 60, line: 264 } }, run: { font: "Georgia", size: 22, color: C.darkRed, bold: true } } }] },
] };

const header = new Header({ children: [new Paragraph({
  alignment: AlignmentType.RIGHT, spacing: { before: 0, after: 0 },
  children: [run("WARHAMMER FANTASY ROLEPLAY — UBERSREIK", { font: "Arial", size: 16, color: C.grey, smallCaps: true })],
})] });

const footer = new Footer({ children: [new Paragraph({
  alignment: AlignmentType.CENTER, spacing: { before: 0, after: 0 },
  children: [
    run("Session 23 — Before First Light — ", { font: "Arial", size: 16, color: C.grey }),
    new TextRun({ children: [PageNumber.CURRENT], font: "Arial", size: 16, color: C.grey }),
  ],
})] });

const doc = new Document({
  creator: "Ubersreik Campaign",
  title: "Session 23 — Before First Light",
  description: "GM guide: Pieter vs Eisfange, the Pious Cup, the Stiegler house, Silas’s table and the sewergate.",
  styles, numbering,
  sections: [{
    headers: { default: header }, footers: { default: footer },
    properties: { page: { size: { width: PAGE.width, height: PAGE.height }, margin: {
      top: PAGE.margin, right: PAGE.margin, bottom: PAGE.margin, left: PAGE.margin,
      header: PAGE.header, footer: PAGE.footer,
    } } },
    children: c,
  }],
});

const outputDir = path.resolve("campaign_docs", "output");
fs.mkdirSync(outputDir, { recursive: true });
const outputPath = path.join(outputDir, "Session 23 - Before First Light.docx");
const buffer = await Packer.toBuffer(doc);
fs.writeFileSync(outputPath, buffer);
console.log(`Generated ${outputPath} (${c.length} blocks, ${buffer.length} bytes)`);
