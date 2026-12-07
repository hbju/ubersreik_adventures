/**
 * ShortcutsHelpOverlay — generic help overlay showing all active keyboard shortcuts.
 * Triggered by the '?' shortcut.
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import type { ResolvedShortcut } from '../../types/shortcuts.types';
import { formatBinding } from '../../utils/shortcuts';
import './Shortcuts.css';

interface ShortcutsHelpOverlayProps {
    shortcuts: ResolvedShortcut[];
    isOpen: boolean;
    onClose: () => void;
    onOpenSettings?: () => void;
}

export const ShortcutsHelpOverlay: React.FC<ShortcutsHelpOverlayProps> = ({ shortcuts, isOpen, onClose, onOpenSettings }) => {
    const { t } = useTranslation();

    if (!isOpen) return null;

    // Group shortcuts by category
    const grouped = shortcuts.reduce<Record<string, ResolvedShortcut[]>>((acc, s) => {
        const cat = t(s.category);
        if (!acc[cat]) acc[cat] = [];
        acc[cat].push(s);
        return acc;
    }, {});

    return (
        <div className="shortcuts-overlay" onClick={onClose}>
            <div className="shortcuts-dialog" onClick={(e) => e.stopPropagation()}>
                <div className="shortcuts-header">
                    <h2 className="shortcuts-title">
                        {t('shortcuts.title')}
                    </h2>
                    <button className="wow-close" onClick={onClose}>
                        ✕
                    </button>
                </div>

                {Object.entries(grouped).map(([category, items]) => (
                    <div key={category} className="shortcuts-group">
                        <h3 className="shortcuts-category">
                            {category}
                        </h3>
                        <div className="shortcuts-grid">
                            {items.map((shortcut) => (
                                <React.Fragment key={shortcut.id}>
                                    <span className="shortcuts-label">
                                        {t(shortcut.label)}
                                    </span>
                                    <kbd className="shortcuts-key">
                                        {formatBinding(shortcut.binding)}
                                    </kbd>
                                </React.Fragment>
                            ))}
                        </div>
                    </div>
                ))}

                <div className="shortcuts-footer">
                    <p className="shortcuts-hint">
                        {t('shortcuts.helpHint')}
                    </p>
                    {onOpenSettings && (
                        <button
                            className="wow-btn"
                            onClick={() => { onClose(); onOpenSettings(); }}
                        >
                            {t('shortcuts.customize')}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};
