/**
 * ShortcutsSettings — rebinding panel.
 * Lists all actions with current bindings. Click to capture a new key combo.
 * Shows live conflict warnings.
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import type { KeyBinding, ResolvedShortcut, ShortcutConflict } from '../../types/shortcuts.types';
import { formatBinding, bindingsEqual } from '../../utils/shortcuts';
import './Shortcuts.css';

interface ShortcutsSettingsProps {
    shortcuts: ResolvedShortcut[];
    conflicts: ShortcutConflict[];
    onRebind: (actionId: string, binding: KeyBinding) => void;
    onResetBinding: (actionId: string) => void;
    onResetAll: () => void;
    onClose: () => void;
}

export const ShortcutsSettings: React.FC<ShortcutsSettingsProps> = ({
    shortcuts,
    conflicts,
    onRebind,
    onResetBinding,
    onResetAll,
    onClose,
}) => {
    const { t } = useTranslation();
    const [capturing, setCapturing] = useState<string | null>(null);

    // Capture keydown when in rebind mode
    useEffect(() => {
        if (!capturing) return;

        const handler = (e: KeyboardEvent) => {
            e.preventDefault();
            e.stopPropagation();

            // Ignore lone modifier keys
            if (['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) return;

            const newBinding: KeyBinding = {
                key: e.key,
                ctrl: e.ctrlKey || e.metaKey || undefined,
                shift: e.shiftKey || undefined,
                alt: e.altKey || undefined,
            };
            // Clean up falsy modifiers
            if (!newBinding.ctrl) delete newBinding.ctrl;
            if (!newBinding.shift) delete newBinding.shift;
            if (!newBinding.alt) delete newBinding.alt;

            onRebind(capturing, newBinding);
            setCapturing(null);
        };

        window.addEventListener('keydown', handler, true);
        return () => window.removeEventListener('keydown', handler, true);
    }, [capturing, onRebind]);

    // Cancel capture on Escape
    const handleEscape = useCallback((e: KeyboardEvent) => {
        if (capturing && e.key === 'Escape') {
            setCapturing(null);
        }
    }, [capturing]);

    useEffect(() => {
        window.addEventListener('keydown', handleEscape);
        return () => window.removeEventListener('keydown', handleEscape);
    }, [handleEscape]);

    const getConflictForAction = (actionId: string): ShortcutConflict | undefined => {
        return conflicts.find(c => c.actionIds.includes(actionId));
    };

    // Group by category
    const grouped = shortcuts.reduce<Record<string, ResolvedShortcut[]>>((acc, s) => {
        const cat = t(s.category);
        if (!acc[cat]) acc[cat] = [];
        acc[cat].push(s);
        return acc;
    }, {});

    return (
        <div className="shortcuts-overlay" onClick={onClose}>
            <div className="shortcuts-dialog shortcuts-dialog--settings" onClick={e => e.stopPropagation()}>
                <div className="shortcuts-header">
                    <h2 className="shortcuts-title">
                        {t('shortcuts.settings')}
                    </h2>
                    <div className="shortcuts-header-actions">
                        <button className="wow-btn" onClick={onResetAll}>
                            {t('shortcuts.resetAll')}
                        </button>
                        <button className="wow-close" onClick={onClose}>
                            ✕
                        </button>
                    </div>
                </div>

                {Object.entries(grouped).map(([category, items]) => (
                    <div key={category} className="shortcuts-group">
                        <h3 className="shortcuts-category">
                            {category}
                        </h3>
                        {items.map(shortcut => {
                            const conflict = getConflictForAction(shortcut.id);
                            const isCapturing = capturing === shortcut.id;
                            return (
                                <div key={shortcut.id} className="shortcuts-row">
                                    <span className="shortcuts-label">
                                        {t(shortcut.label)}
                                    </span>

                                    <button
                                        onClick={() => setCapturing(isCapturing ? null : shortcut.id)}
                                        className={`shortcuts-key${isCapturing ? ' is-capturing' : ''}${conflict ? ' is-conflict' : ''}`}
                                    >
                                        {isCapturing ? t('shortcuts.pressKey') : formatBinding(shortcut.binding)}
                                    </button>

                                    <button
                                        onClick={() => onResetBinding(shortcut.id)}
                                        title={t('shortcuts.resetOne')}
                                        className="shortcuts-reset"
                                    >
                                        ↺
                                    </button>

                                    {conflict && (
                                        <span className="shortcuts-conflict">
                                            ⚠ {t('shortcuts.conflict')}
                                        </span>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ))}

                <p className="shortcuts-hint">
                    {t('shortcuts.settingsHint')}
                </p>
            </div>
        </div>
    );
};
