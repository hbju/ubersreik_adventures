import React, { useState, useRef, useEffect } from 'react';
import styles from './Footer.module.css';
import { LanguageSwitcher, useCodex, Icon } from '@wfrp/shared';
import type { IconName } from '@wfrp/shared';
import { useTranslation } from 'react-i18next';

interface FooterProps {
    ip: string,
    port: number,
    clients: string[],
    onShowUserManager: () => void,
    onBackup: () => void,
    onStartSession: () => void,
    onShowJournal: () => void,
    onShowQuestJournal: () => void,
    onShowCalendar: () => void,
    onShowShop: () => void,
    onShowShopConfigurator: () => void,
    onShowDiceTray: () => void,
    onShowAtmospherePanel: () => void,
    onShowFactionManager: () => void,
    onShowReputationPanel: () => void,
    onShowTemplateManager: () => void,
    onShowDramatisPersonae: () => void,
    onShowChat: () => void,
    onShowGameLog: () => void,
}

type MenuItem = { icon: IconName; label: string; onClick: () => void };

interface DropUpMenuProps {
    label: string;
    icon: IconName;
    items: MenuItem[];
    shortcutKey?: string;
}

const DropUpMenu: React.FC<DropUpMenuProps> = ({ label, icon, items, shortcutKey }) => {
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === shortcutKey) {
                console.log('Shortcut key pressed:', shortcutKey, isOpen);
                setIsOpen(!isOpen);
            }
            else {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, shortcutKey]);

    const handleItemClick = (onClick: () => void) => {
        onClick();
        setIsOpen(false);
    };

    return (
        <div className={styles.dropUpContainer} ref={menuRef}>
            {isOpen && (
                <div className={styles.dropUpMenu}>
                    {items.map((item, index) => (
                        <button
                            key={index}
                            className={styles.dropUpMenuItem}
                            onClick={() => handleItemClick(item.onClick)}
                        >
                            <Icon name={item.icon} size={26} framed />
                            <span>{item.label}</span>
                        </button>
                    ))}
                </div>
            )}
            <button
                className={`${styles.categoryButton} ${isOpen ? styles.open : ''}`}
                onClick={() => setIsOpen(!isOpen)}
            >
                <Icon name={icon} size={30} framed />
                <span className={styles.categoryLabel}>{label}</span>
                {shortcutKey && <span className={styles.categoryKey}>{shortcutKey}</span>}
            </button>
        </div>
    );
};

export const Footer: React.FC<FooterProps> = ({
    ip,
    port,
    clients,
    onShowUserManager,
    onBackup,
    onStartSession,
    onShowJournal,
    onShowQuestJournal,
    onShowCalendar,
    onShowShop,
    onShowShopConfigurator,
    onShowDiceTray,
    onShowAtmospherePanel,
    onShowFactionManager,
    onShowReputationPanel,
    onShowTemplateManager,
    onShowDramatisPersonae,
    onShowChat,
    onShowGameLog,
}) => {
    const { t } = useTranslation();
    const { openViewer } = useCodex();
    const connectionCount = clients.length;
    const connectionStatusClass = connectionCount > 0 ? 'connected' : 'disconnected';

    const sessionItems: MenuItem[] = [
        { icon: 'gm.users', label: t('menu.users'), onClick: onShowUserManager },
        { icon: 'gm.backup', label: t('menu.backup'), onClick: onBackup },
        { icon: 'gm.start-session', label: t('menu.startSession'), onClick: onStartSession },
    ];

    const journalItems: MenuItem[] = [
        { icon: 'nav.journal', label: t('menu.journal'), onClick: onShowJournal },
        { icon: 'nav.quests', label: t('menu.quests', 'Quests'), onClick: onShowQuestJournal },
        { icon: 'nav.calendar', label: t('menu.calendar', 'Calendar'), onClick: onShowCalendar },
    ];

    const commerceItems: MenuItem[] = [
        { icon: 'action.shop', label: t('menu.shop'), onClick: onShowShop },
        { icon: 'action.settings', label: t('menu.shopConfig', 'Shop Config'), onClick: onShowShopConfigurator },
    ];

    const toolsItems: MenuItem[] = [
        { icon: 'action.roll', label: t('menu.dice'), onClick: onShowDiceTray },
        { icon: 'gm.atmosphere', label: t('menu.atmosphere'), onClick: onShowAtmospherePanel },
        { icon: 'nav.chat', label: t('menu.chat', 'Chat'), onClick: onShowChat },
        { icon: 'gm.gamelog', label: t('menu.gameLog', 'Game Log'), onClick: onShowGameLog },
        { icon: 'nav.codex', label: t('menu.codex', 'Rules Codex'), onClick: () => openViewer('md:general/welcome') },
    ];

    const worldItems: MenuItem[] = [
        { icon: 'nav.reputation', label: t('menu.factions'), onClick: onShowFactionManager },
        { icon: 'gm.reputation', label: t('menu.reputation'), onClick: onShowReputationPanel },
        { icon: 'gm.templates', label: t('menu.templates', 'NPC Templates'), onClick: onShowTemplateManager },
        { icon: 'gm.dramatis', label: t('menu.dramatisPersonae', 'Dramatis Personae'), onClick: onShowDramatisPersonae },
    ];

    return (
        <div className={styles.serverStatus}>
            <div className={styles.statusIndicatorContainer}>
                <span className={`${styles.statusIndicator} ${styles[connectionStatusClass]}`}></span>
                <span>Server <strong>{ip}:{port}</strong></span>
            </div>

            <div className={styles.menus}>
            <DropUpMenu
                label={t('menu.session', 'Session')}
                icon="gm.start-session"
                items={sessionItems}
                shortcutKey="1"
            />

            <DropUpMenu
                label={t('menu.journals', 'Journals')}
                icon="nav.journal"
                items={journalItems}
                shortcutKey="2"
            />

            <DropUpMenu
                label={t('menu.commerce', 'Commerce')}
                icon="action.shop"
                items={commerceItems}
                shortcutKey='3'
            />

            <DropUpMenu
                label={t('menu.tools', 'Tools')}
                icon="item.tool"
                items={toolsItems}
                shortcutKey='4'
            />

            <DropUpMenu
                label={t('menu.world', 'World')}
                icon="nav.map"
                items={worldItems}
                shortcutKey='5'
            />

            </div>

            <div className={styles.statusIndicatorContainer}>
                <LanguageSwitcher />
                <span>Players <strong>{connectionCount}</strong></span>
            </div>
        </div>
    );
};

export default Footer;