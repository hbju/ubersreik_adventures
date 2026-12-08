import { IconName } from '@wfrp/shared';

/** Icon shown for a faction that has no emblem of its own (same set as the player app). */
const CATEGORY_ICONS: Record<string, IconName> = {
    government: 'item.scroll',
    noble_house: 'item.jewelry',
    guild: 'skill.trade',
    criminal: 'weapon.dagger',
    religious: 'skill.pray',
    military: 'skill.melee',
    cult: 'stat.corruption',
};

export const iconForFactionCategory = (category: string): IconName =>
    CATEGORY_ICONS[category] ?? 'nav.reputation';

/** Colour band of a reputation bar (see the data-tier rules in the CSS). */
export const getStandingTier = (value: number): string => {
    if (value <= -60) return 'hostile';
    if (value <= -20) return 'wary';
    if (value < 20) return 'neutral';
    if (value < 60) return 'friendly';
    if (value < 100) return 'trusted';
    return 'champion';
};
