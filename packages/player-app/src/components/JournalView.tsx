import React, { useState } from 'react';
import { JournalEntry, Icon } from '@wfrp/shared';
import styles from './JournalView.module.css';

interface JournalViewProps {
  journal: JournalEntry[];
}

export const JournalView: React.FC<JournalViewProps> = ({ journal }) => {
  const [expandedEntryId, setExpandedEntryId] = useState<string | null>(null);
  const [fullscreenImage, setFullscreenImage] = useState<{ src: string; alt: string } | null>(null);

  const toggleEntry = (entryId: string) => {
    console.log(`Toggling entry ${entryId}, currently expanded: ${expandedEntryId}`);
    setExpandedEntryId((current) => (current === entryId ? null : entryId));
  };

  if (journal.length === 0) {
    return (
      <div className={`${styles.journalView} ${styles.empty}`}>
        <div className={styles.page}>
          <div className={styles.header}>
            <h1>Your Journal</h1>
          </div>
          <hr className="wow-flourish" />
          <div className={styles.emptyState}>
            Your journal is empty. The GM will share information with you as you discover it during your adventures.
          </div>
        </div>
      </div>
    );
  }

  const expandedEntry = journal.find((entry) => entry.id === expandedEntryId) ?? null;

  return (
    <>
      <div className={styles.journalView}>
        {/* Left: the list of entries */}
        <div className={styles.listPanel}>
          <div className={styles.header}>
            <Icon name="nav.journal" size={30} framed />
            <div>
              <h1>Your Journal</h1>
              <p className={styles.entryCount}>
                {journal.length} {journal.length === 1 ? 'entry' : 'entries'}
              </p>
            </div>
          </div>

          <div className={styles.entriesGrid}>
            {journal.map((entry) => {
              const isExpanded = expandedEntryId === entry.id;

              return (
                <div
                  key={entry.id}
                  className={`${styles.entryCard} ${isExpanded ? styles.expanded : ''}`}
                  onClick={() => toggleEntry(entry.id)}
                >
                  <div className={styles.entryHeader}>
                    <h2 className={styles.entryTitle}>{entry.title}</h2>
                    <span className={`${styles.expandIcon} ${isExpanded ? styles.expanded : ''}`}>
                      {isExpanded ? '▲' : '▼'}
                    </span>
                  </div>

                  {entry.content !== '' && (
                    <div className={styles.entryPreview}>{entry.content}</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: the open entry, on parchment */}
        <div className={styles.page}>
          {expandedEntry ? (
            <div className={styles.pageScroll} key={expandedEntry.id}>
              <h2 className={styles.pageTitle}>{expandedEntry.title}</h2>
              <hr className="wow-flourish" />
              {expandedEntry.content !== '' && (
                <div className={styles.entryContent}>{expandedEntry.content}</div>
              )}
              {expandedEntry.imageData && (
                <img
                  src={expandedEntry.imageData}
                  alt={expandedEntry.title}
                  className={styles.entryImage}
                  onClick={(e) => {
                    console.log('Image clicked, opening fullscreen');
                    e.stopPropagation();
                    setFullscreenImage({ src: expandedEntry.imageData!, alt: expandedEntry.title });
                  }}
                />
              )}
            </div>
          ) : (
            <div className={styles.pagePlaceholder}>
              <Icon name="nav.journal" size={64} />
              <hr className="wow-flourish" />
            </div>
          )}
        </div>
      </div>

      {fullscreenImage && (
        <div
          className={styles.fullscreenOverlay}
          onClick={() => setFullscreenImage(null)}
        >
          <img
            src={fullscreenImage.src}
            alt={fullscreenImage.alt}
            className={styles.fullscreenImage}
          />
        </div>
      )}
    </>
  );
};

export default JournalView;
