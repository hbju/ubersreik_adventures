import { IconName, isIconName } from './Icon';

/**
 * Picks an icon for game things (weapons, skills, conditions, items…).
 *
 * Game data carries no icon field, so icons are chosen from ids and names by
 * the rules below: first match wins. Ids are English in every language file,
 * which is why rules match on the id first and the display name second.
 */
type Rule = [RegExp, IconName];

const first = (rules: Rule[], text: string, fallback: IconName): IconName => {
    const hay = text.toLowerCase();
    for (const [pattern, icon] of rules) {
        if (pattern.test(hay)) return icon;
    }
    return fallback;
};

const WEAPON_RULES: Rule[] = [
    [/buckler/, 'weapon.buckler'],
    [/shield|pavise/, 'weapon.shield'],
    [/throwing_axe/, 'weapon.thrown-axe'],
    [/throwing_knife/, 'weapon.thrown-knife'],
    [/throwing_rock/, 'weapon.rock'],
    [/dart|javelin/, 'weapon.dart'],
    [/bolas|lasso|net|mancatcher/, 'weapon.net'],
    [/whip/, 'weapon.whip'],
    [/staff_sling|sling/, 'weapon.sling'],
    [/bomb|incendiary/, 'weapon.bomb'],
    [/crossbow/, 'weapon.crossbow'],
    [/bow/, 'weapon.bow'],
    [/pistol/, 'weapon.pistol'],
    [/blunderbuss|rifle|handgun|musket|jezzail/, 'weapon.gun'],
    [/garrote/, 'weapon.garrote'],
    [/unarmed/, 'weapon.unarmed'],
    [/gauntlet|knuckle|sap/, 'weapon.fist'],
    [/cloak/, 'weapon.cloak'],
    [/flail/, 'weapon.flail'],
    [/lance/, 'weapon.lance'],
    [/quarterstaff/, 'weapon.staff'],
    [/halberd|bill|glaive|partizan|pollaxe|boat_hook/, 'weapon.halberd'],
    [/spear|pike|ahlspiess/, 'weapon.spear'],
    [/twohanded.*axe|great_axe/, 'weapon.greataxe'],
    [/twohanded.*hammer/, 'weapon.greathammer'],
    [/zweihander|bastard_sword|flamberge/, 'weapon.greatsword'],
    [/pick/, 'weapon.pick'],
    [/rapier|foil|smallsword|main_gauche|swordbreaker/, 'weapon.rapier'],
    [/sabre|scimitar|saif/, 'weapon.sabre'],
    [/dagger|ballock/, 'weapon.dagger'],
    [/knife/, 'weapon.knife'],
    [/axe/, 'weapon.axe'],
    [/warhammer|hammer/, 'weapon.hammer'],
    [/mace/, 'weapon.mace'],
    [/club/, 'weapon.club'],
    [/improvised/, 'weapon.improvised'],
    [/sword/, 'weapon.sword'],
];

const ARMOR_RULES: Rule[] = [
    [/coif/, 'armor.coif'],
    [/skullcap/, 'armor.cap'],
    [/helm/, 'armor.helm'],
    [/plate_leggings/, 'armor.legs-plate'],
    [/leggings|chausses/, 'armor.legs'],
    [/bracers/, 'armor.bracers'],
    [/plate/, 'armor.plate'],
    [/mail/, 'armor.mail'],
    [/leather/, 'armor.leather'],
];

const ITEM_RULES: Rule[] = [
    [/amulet|religious symbol|symbole/, 'item.amulet'],
    [/ring|jewel|bijou|pins|sceptre/, 'item.jewelry'],
    [/boots|shoes|botte|chaussure/, 'item.boots'],
    [/cloak|coat|cape|manteau|blanket|couverture|bedroll/, 'item.cloak'],
    [/glove|gant/, 'item.gloves'],
    [/hood|mask|capuche|masque/, 'item.hat'],
    [/cloth|costume|garb|robe|uniform|rags|vêtement|habit/, 'item.clothes'],
    [/ale|spirits|wine|bière|vin|alcool|cup|tasse/, 'item.drink'],
    [/ration|meal|food|repas|nourriture|cooking|pan|plate|bowl|cutlery/, 'item.food'],
    [/antitoxin|draught|tonic|poultice|potion|perfume|parfum|lamp oil|huile/, 'item.potion'],
    [/bandage/, 'item.bandage'],
    [/lotus|heartkill|mushroom|nightshade|spit|poison/, 'item.poison'],
    [/root|moonflower|ranald|salwort|faxtoryll|herb|racine/, 'item.herb'],
    [/powder|chalk|charcoal|poudre|craie/, 'item.powder'],
    [/lock ?pick|crochet/, 'item.lockpick'],
    [/manacle|key|clé|menotte/, 'item.key'],
    [/hook|hameçon|grappin/, 'item.hook'],
    [/map|carte/, 'nav.map'],
    [/book|livre/, 'item.book'],
    [/quill|writing|plume|écriture|paint/, 'action.write'],
    [/license|leaflet|document|parchment|placard|licence|parchemin/, 'item.scroll'],
    [/candle|match|tinderbox|bougie|allumette/, 'item.candle'],
    [/lantern|lamp|lanterne|lampe/, 'item.light'],
    [/deck of cards|cartes à jouer/, 'item.cards'],
    [/dice|dés/, 'item.dice'],
    [/pipe|tobacco|tabac/, 'item.pipe'],
    [/instrument/, 'item.instrument'],
    [/telescope|lens|mirror|longue-vue|lentille|miroir/, 'action.search'],
    [/rope|corde|canvas|tent|tente/, 'item.rope'],
    [/trap|piège/, 'skill.set-trap'],
    [/pick|spade|hoe|rake|sickle|pioche|pelle/, 'item.pick'],
    [/stables|écurie/, 'item.animal'],
    [/room|chambre/, 'item.key'],
    [/hammer|chisel|crowbar|saw|tongs|nails|spike|tools|workshop|gavel|marteau|outil/, 'item.tool'],
    [/arrow|bolt|flèche|carreau/, 'item.ammo'],
    [/bullet|shot|balle/, 'item.bullet'],
];

export const iconForWeapon = (weapon: { id: string; name?: string }): IconName =>
    first(WEAPON_RULES, weapon.id, 'item.weapon');

export const iconForArmor = (armor: { id: string; name?: string }): IconName =>
    first(ARMOR_RULES, armor.id, 'item.armor');

export const iconForItem = (item: { id: string; name?: string }): IconName =>
    first(ITEM_RULES, `${item.id} ${item.name ?? ''}`, 'item.pouch');

const lookup = (prefix: string, id: string, fallback: IconName): IconName => {
    // Specialised skills look like "melee-basic" or "Melee (Basic)": use the base skill.
    const base = id.toLowerCase().replace(/^(skill|condition|char)[_.]/, '').replace(/[\s(].*$/, '');
    for (const candidate of [base, base.split(/[-_]/).slice(0, 2).join('-'), base.split(/[-_]/)[0]]) {
        const name = `${prefix}.${candidate}`;
        if (isIconName(name)) return name;
    }
    return fallback;
};

export const iconForSkill = (skillId: string): IconName => lookup('skill', skillId, 'action.roll');

export const iconForCharacteristic = (charId: string): IconName => lookup('char', charId, 'action.roll');

export const iconForCondition = (conditionId: string): IconName => lookup('condition', conditionId, 'stat.death');
