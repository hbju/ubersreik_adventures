import React from 'react';
import {
  Character,
  Faction,
  ReputationEntry,
  getReputationLabel,
  getFactionCategoryName,
  useGameData,
  Icon,
  IconName
} from '@wfrp/shared';
import styles from './ReputationDisplay.module.css';
import { useTranslation } from 'react-i18next';

/** Icon shown for a faction that has no emblem of its own. */
const CATEGORY_ICONS: Record<string, IconName> = {
  government: 'item.scroll',
  noble_house: 'item.jewelry',
  guild: 'skill.trade',
  criminal: 'weapon.dagger',
  religious: 'skill.pray',
  military: 'skill.melee',
  cult: 'stat.corruption',
};

/** Colour band of the reputation bar (see the data-tier rules in the CSS). */
const getStandingTier = (value: number): string => {
  if (value <= -60) return 'hostile';
  if (value <= -20) return 'wary';
  if (value < 20) return 'neutral';
  if (value < 60) return 'friendly';
  if (value < 100) return 'trusted';
  return 'champion';
};

interface ReputationDisplayProps {
  character: Character;
  factions: Faction[];
}

export const ReputationDisplay: React.FC<ReputationDisplayProps> = ({
  character,
  factions,
}) => {
  const { t } = useTranslation();
  const { mapData } = useGameData();

  const getCharacterReputation = (factionId: string): ReputationEntry | null => {
    return character.reputations?.find(r => r.factionId === factionId) || null;
  };

  const getFactionKnowledgeLevel = (factionId: string): 'unknown' | 'rumored' | 'known' => {
    const rep = getCharacterReputation(factionId);
    return rep?.knowledgeLevel || 'unknown';
  };

  // Sort factions by knowledge level (known first, then rumored, then unknown; then by status; then name)
  const sortedFactions = [...factions].sort((a, b) => {
    const levelOrder = { known: 0, rumored: 1, unknown: 2 };
    const levelA = getFactionKnowledgeLevel(a.id);
    const levelB = getFactionKnowledgeLevel(b.id);
    if (levelOrder[levelA] !== levelOrder[levelB]) {
      return levelOrder[levelA] - levelOrder[levelB];
    }
    const repA = getCharacterReputation(a.id);
    const repB = getCharacterReputation(b.id);
    const valueA = repA?.value || 0;
    const valueB = repB?.value || 0;
    if (valueA !== valueB) {
      return valueB - valueA; // Higher reputation first
    }
    return a.name.localeCompare(b.name);
  });
  

  const knownFactions = sortedFactions.filter(f => getFactionKnowledgeLevel(f.id) === 'known');
  const rumoredFactions = sortedFactions.filter(f => getFactionKnowledgeLevel(f.id) === 'rumored');
  const unknownFactions = sortedFactions.filter(f => getFactionKnowledgeLevel(f.id) === 'unknown');

  const renderKnownFaction = (faction: Faction) => {
    const rep = getCharacterReputation(faction.id);
    const value = rep?.value ?? 0;

    return (
      <div key={faction.id} className={styles.factionCard}>
        <div className={styles.factionHeader}>
          <span className={styles.factionIcon}>
            {faction.icon !== '' ? (
              <img
                src={faction.icon!}
                alt={faction.name}
                className={styles.factionIconImage}
              />
            ) : <Icon name={CATEGORY_ICONS[faction.category] ?? 'nav.reputation'} size={40} framed />}
          </span>
          <div className={styles.factionInfo}>
            <div className={styles.factionName}>{faction.name}</div>
            <div className={styles.factionCategory}>
              {getFactionCategoryName(faction.category)}
            </div>
          </div>
          <div className={styles.standingBadge} data-tier={getStandingTier(value)}>
            <div
              className={`wow-bar ${styles.standingBar}`}
              style={{ '--bar-value': (value + 100) / 200 } as React.CSSProperties}
            >
              <span className={styles.standingLabel}>
                {t(`reputations.reputationLevels.${getReputationLabel(value).toLowerCase()}`)}
              </span>
            </div>
            <span className={styles.standingValue}>
              {value > 0 ? '+' : ''}{value}
            </span>
          </div>
        </div>
        <div className={styles.factionContent}>
          <div className={styles.factionDescription}>
            {faction.description}
          </div>
          <div className={styles.factionNotes}>
            <b className={styles.noteLabel}>Faction Leader :</b> {faction.head || t('reputations.unknown')}
            <br />
            <b className={styles.noteLabel}>Faction HQ :</b> {mapData.locations.find(loc => loc.id === faction.hq)?.name || t('reputations.unknown')}
          </div>
        </div>
      </div>
    );
  };

  const renderRumoredFaction = (faction: Faction) => {
    return (
      <div key={faction.id} className={`${styles.factionCard} ${styles.rumoredCard}`}>
        <div className={styles.factionHeader}>
          <span className={styles.factionIcon}><Icon name="action.help" size={40} framed /></span>
          <div className={styles.factionInfo}>
            <div className={styles.factionName}>{faction.name}</div>
            <div className={styles.factionCategory}>
              {t('factions.categories.' + faction.category)}
            </div>
          </div>
          <div className={styles.rumoredBadge}>
            {t('reputations.rumoredStanding')}
          </div>
        </div>
        <div className={styles.rumoredDescription}>
          {t('reputations.rumoredDescription')}
        </div>
      </div>
    );
  };

  const renderUnknownFaction = () => {
    return (
      <div className={`${styles.factionCard} ${styles.unknownCard}`}>
        <div className={styles.factionHeader}>
          <span className={styles.factionIcon}><Icon name="action.help" size={40} framed /></span>
          <div className={styles.factionInfo}>
            <div className={styles.factionName}>{t('reputations.undiscovered')}</div>
            <div className={styles.factionCategory}>
              {t('reputations.unknown')}
            </div>
          </div>
        </div>
        <div className={styles.unknownDescription}>
          {t('reputations.unknownDescription')}
        </div>
      </div>
    );
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2><Icon name="nav.reputation" size={30} framed /> {t('reputations.standings')}</h2>
        <p className={styles.subtitle}>{t('reputations.standingsDescription')}</p>
      </div>

      <div className={styles.content}>
        {/* Known Factions */}
        {knownFactions.length > 0 && (
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>
              ✓ {t('reputations.knownFactions')} ({knownFactions.length})
            </h3>
            <div className={styles.factionsGrid}>
              {knownFactions.map(renderKnownFaction)}
            </div>
          </div>
        )}

        {/* Rumored Factions */}
        {rumoredFactions.length > 0 && (
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>
              <Icon name="action.help" size={18} /> {t('reputations.rumoredFactions')} ({rumoredFactions.length})
            </h3>
            <div className={`${styles.factionsGrid} ${styles.factionsGridCompact}`}>
              {rumoredFactions.map(renderRumoredFaction)}
            </div>
          </div>
        )}

        {/* Unknown Factions */}
        {unknownFactions.length > 0 && (
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>
              <Icon name="action.help" size={18} /> {t('reputations.undiscoveredFactions')} ({unknownFactions.length})
            </h3>
            <div className={`${styles.factionsGrid} ${styles.factionsGridCompact}`}>
              {unknownFactions.map(() => renderUnknownFaction())}
            </div>
          </div>
        )}

        {factions.length === 0 && (
          <div className={styles.emptyState}>
            <p>{t('reputations.noFactionsYet')}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReputationDisplay;
