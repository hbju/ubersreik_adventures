import React from 'react';
import manifest from './icons.json';

/**
 * Icons come from the Classic WoW icon set. `icons.json` maps the names used
 * in the app to icon files; scripts/wow-theme/build_assets.py copies exactly
 * those files into ./wow/icons/. To add an icon, add a line to icons.json and
 * rerun the script.
 */
export type IconName = keyof typeof manifest;

const files = import.meta.glob<string>('./wow/icons/*.png', {
    eager: true,
    query: '?url',
    import: 'default',
});

const urlFor = (name: IconName): string | undefined =>
    files[`./wow/icons/${manifest[name]}.png`];

export const iconNames = Object.keys(manifest) as IconName[];

export const isIconName = (name: string): name is IconName => name in manifest;

interface IconProps {
    name: IconName;
    /** Pixel size (icons are square). */
    size?: number;
    /** Draw the dark bevel WoW puts around item and spell icons. */
    framed?: boolean;
    className?: string;
    title?: string;
    style?: React.CSSProperties;
}

export const Icon: React.FC<IconProps> = ({ name, size = 20, framed = false, className, title, style }) => {
    const url = urlFor(name);
    const classes = ['wow-icon', framed ? 'wow-icon--framed' : '', className ?? ''].filter(Boolean).join(' ');
    if (!url) {
        // Assets not built: keep the layout, show nothing broken.
        return <span className={classes} style={{ width: size, height: size, ...style }} title={title} />;
    }
    return (
        <img
            className={classes}
            src={url}
            width={size}
            height={size}
            alt={title ?? ''}
            title={title}
            draggable={false}
            style={style}
        />
    );
};
