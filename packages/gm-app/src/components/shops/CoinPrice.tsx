import React from 'react';
import { IconName, iconForArmor, iconForItem, iconForWeapon } from '@wfrp/shared';
import styles from './CoinPrice.module.css';

/**
 * Shows a price such as "2 GC 3 S 4 B" as amounts followed by coin images,
 * as a Classic merchant frame does. Text that is not a coin amount ("Varies",
 * a trailing "+") is shown as it is.
 */
const COIN = /(\d+)\s*(GC|SS|S|BP|B)(?![A-Za-z])/g;

const coinClass = (unit: string): string =>
    unit === 'GC' ? styles.gold : unit === 'SS' || unit === 'S' ? styles.silver : styles.copper;

export const CoinPrice: React.FC<{ price: string | number | null | undefined; className?: string }> = ({ price, className }) => {
    const text = price == null ? '' : String(price);
    const parts: React.ReactNode[] = [];
    let last = 0;
    for (const match of text.matchAll(COIN)) {
        const before = text.slice(last, match.index).trim();
        if (before) parts.push(<span key={`t${last}`}>{before}</span>);
        parts.push(
            <span key={match.index} className={`${styles.coin} ${coinClass(match[2])}`} title={match[0]}>
                {match[1]}
            </span>,
        );
        last = (match.index ?? 0) + match[0].length;
    }
    const rest = text.slice(last).trim();
    if (rest || parts.length === 0) parts.push(<span key="rest">{rest || '-'}</span>);
    return <span className={`${styles.price} ${className ?? ''}`}>{parts}</span>;
};

/** Icon for any piece of gear, from its id (weapon_…, armour_…, item_…) or its known kind. */
export const iconForGear = (
    gear: { id: string; name?: string },
    kind?: 'weapon' | 'armor' | 'item',
): IconName => {
    const guess = kind ?? (/^weapon/.test(gear.id) ? 'weapon' : /^armou?r/.test(gear.id) ? 'armor' : 'item');
    if (guess === 'weapon') return iconForWeapon(gear);
    if (guess === 'armor') return iconForArmor(gear);
    return iconForItem(gear);
};
