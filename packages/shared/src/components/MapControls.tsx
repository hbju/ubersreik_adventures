import React from 'react';
import styles from './MapControls.module.css';
import { Icon } from '../theme/Icon';

export interface MapFilters {
    showLocations: boolean;
    showTokens: boolean;
    showMyPins: boolean;
    showTerritories: boolean;
}

interface MapControlsProps {
    filters: MapFilters;
    onFiltersChange: (filters: MapFilters) => void;
    isGM?: boolean;
}

const MapControls: React.FC<MapControlsProps> = ({
    filters,
    onFiltersChange,
    isGM = false,
}) => {
    const handleToggle = (key: keyof MapFilters) => {
        onFiltersChange({
            ...filters,
            [key]: !filters[key],
        });
    };

    return (
        <div className={styles.controlsPanel}>
            <div className={styles.header}>
                <span className={styles.icon}><Icon name="nav.map" size={18} /></span>
                Map Filters
            </div>
            <div className={styles.filterList}>
                <label className={styles.filterItem}>
                    <input
                        type="checkbox"
                        checked={filters.showLocations}
                        onChange={() => handleToggle('showLocations')}
                        className={styles.checkbox}
                    />
                    <span className={styles.filterIcon}><Icon name="action.search" size={16} framed /></span>
                    <span className={styles.filterLabel}>
                        {isGM ? 'All Locations' : 'Discovered Locations'}
                    </span>
                </label>

                <label className={styles.filterItem}>
                    <input
                        type="checkbox"
                        checked={filters.showTokens}
                        onChange={() => handleToggle('showTokens')}
                        className={styles.checkbox}
                    />
                    <span className={styles.filterIcon}><Icon name="nav.character" size={16} framed /></span>
                    <span className={styles.filterLabel}>Player Tokens</span>
                </label>

                <label className={styles.filterItem}>
                    <input
                        type="checkbox"
                        checked={filters.showMyPins}
                        onChange={() => handleToggle('showMyPins')}
                        className={styles.checkbox}
                    />
                    <span className={styles.filterIcon}><Icon name="action.write" size={16} framed /></span>
                    <span className={styles.filterLabel}>My Notes</span>
                </label>

                <label className={styles.filterItem}>
                    <input
                        type="checkbox"
                        checked={filters.showTerritories}
                        onChange={() => handleToggle('showTerritories')}
                        className={styles.checkbox}
                    />
                    <span className={styles.filterIcon}><Icon name="nav.reputation" size={16} framed /></span>
                    <span className={styles.filterLabel}>Faction Territories</span>
                </label>
            </div>
        </div>
    );
};

export default MapControls;
