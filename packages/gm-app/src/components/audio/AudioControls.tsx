import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useAudio } from '../../context/AudioContext';
import styles from './AudioControls.module.css';

/**
 * Format seconds to mm:ss display
 */
function formatTime(seconds: number): string {
    if (!isFinite(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/** Transport glyphs, drawn in the button's text colour. */
const GLYPHS = {
    play: 'M5 3l9 5-9 5z',
    pause: 'M4 3h3v10H4zM9 3h3v10H9z',
    stop: 'M4 4h8v8H4z',
    previous: 'M3 3h2v10H3zM14 3v10L6 8z',
    next: 'M11 3h2v10h-2zM2 3l8 5-8 5z',
    shuffle: 'M1 4h3l6 8h2v2l3-3-3-3v2h-1L5 2H1zM1 12h3l1.6-2.1-1.3-1.7L3 10H1zM8.4 6.1L10 4h2v2l3-3-3-3v2H9L7.1 4.4z',
    repeat: 'M4 3h7V1l3 3-3 3V5H5v3H3V4a1 1 0 0 1 1-1zM12 13H5v2l-3-3 3-3v2h6V8h2v4a1 1 0 0 1-1 1z',
    speaker: 'M1 6h3l4-3v10l-4-3H1z',
    wave1: 'M10 6a3 3 0 0 1 0 4l-.8-.8a1.8 1.8 0 0 0 0-2.4z',
    wave2: 'M11.7 4.3a5.2 5.2 0 0 1 0 7.4l-.8-.8a4 4 0 0 0 0-5.8z',
    wave3: 'M13.4 2.6a7.6 7.6 0 0 1 0 10.8l-.8-.8a6.4 6.4 0 0 0 0-9.2z',
    muted: 'M10 5.7l.8-.8L12.5 6.6l1.7-1.7.8.8L13.3 7.4 15 9.1l-.8.8-1.7-1.7-1.7 1.7-.8-.8 1.7-1.7z',
} as const;

const Glyph: React.FC<{ name: (keyof typeof GLYPHS)[]; size?: number }> = ({ name, size = 16 }) => (
    <svg viewBox="0 0 16 16" width={size} height={size} fill="currentColor" aria-hidden="true">
        {name.map(n => <path key={n} d={GLYPHS[n]} />)}
    </svg>
);

interface AudioControlsProps {
    compact?: boolean;
}

export const AudioControls: React.FC<AudioControlsProps> = ({ compact = false }) => {
    const { t } = useTranslation();
    const {
        playbackState,
        pause,
        resume,
        stop,
        next,
        previous,
        seek,
        setVolume,
        fadeIn,
        fadeOut,
        toggleShuffle,
        toggleRepeat,
    } = useAudio();

    const {
        currentTrack,
        isPlaying,
        volume,
        currentTime,
        duration,
        isShuffled,
        isRepeating,
        playbackSource,
    } = playbackState;

    const handlePlayPause = useCallback(() => {
        if (isPlaying) {
            pause();
        } else {
            resume();
        }
    }, [isPlaying, pause, resume]);

    const handleNext = useCallback(async () => {
        await fadeOut(500);
        next();

    }, [fadeOut, fadeIn, next]);

    const handleStop = useCallback(async () => {
        await fadeOut(1500);
        stop();
    }, [fadeOut, stop]);

    const handleSeek = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        console.log('Seek event value:', e.target.value);
        seek(parseFloat(e.target.value));
    }, [seek]);

    const handleVolumeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        setVolume(parseFloat(e.target.value));
    }, [setVolume]);

    const handleMuteToggle = useCallback(() => {
        setVolume(volume > 0 ? 0 : 0.7);
    }, [volume, setVolume]);

    const getVolumeIcon = () => {
        if (volume === 0) return <Glyph name={['speaker', 'muted']} size={18} />;
        if (volume < 0.3) return <Glyph name={['speaker', 'wave1']} size={18} />;
        if (volume < 0.7) return <Glyph name={['speaker', 'wave1', 'wave2']} size={18} />;
        return <Glyph name={['speaker', 'wave1', 'wave2', 'wave3']} size={18} />;
    };

    return (
        <div className={styles.audioControls}>
            {/* Now Playing */}
            <div className={styles.nowPlaying}>
                <div className={styles.nowPlayingLabel}>
                    {t('audio.nowPlaying', 'Now Playing')}
                </div>
                {currentTrack ? (
                    <>
                        <div className={styles.trackInfo}>
                            <span className={styles.musicIcon}>♪</span>
                            <span className={styles.trackName}>
                                {currentTrack.displayName || currentTrack.filename}
                            </span>
                        </div>
                        {playbackSource && (
                            <div className={styles.sourceInfo}>
                                {playbackSource.type === 'tag' && playbackSource.name}
                                {playbackSource.type === 'playlist' && playbackSource.name}
                            </div>
                        )}
                    </>
                ) : (
                    <div className={styles.noTrack}>
                        {t('audio.noTrackPlaying', 'No track playing')}
                    </div>
                )}
            </div>

            {/* Progress Bar */}
            <div className={styles.progressSection}>
                <div className={styles.progressBar}>
                    <span className={styles.time}>{formatTime(currentTime)}</span>
                    <input
                        type="range"
                        className={styles.progressSlider}
                        min="0"
                        max={duration || 0}
                        value={currentTime}
                        onChange={handleSeek}
                        disabled={!currentTrack}
                    />
                    <span className={styles.time}>{formatTime(duration)}</span>
                </div>
            </div>

            {/* Transport Controls */}
            <div className={styles.transportControls}>
                <button
                    className={`${styles.transportButton} ${styles.toggleButton} ${isShuffled ? styles.active : ''}`}
                    onClick={toggleShuffle}
                    title={t('audio.shuffle', 'Shuffle')}
                >
                    <Glyph name={['shuffle']} size={14} />
                </button>
                <button
                    className={styles.transportButton}
                    onClick={previous}
                    disabled={!currentTrack}
                    title={t('audio.previous', 'Previous')}
                >
                    <Glyph name={['previous']} />
                </button>
                <button
                    className={`${styles.transportButton} ${styles.playButton}`}
                    onClick={handlePlayPause}
                    disabled={!currentTrack}
                    title={isPlaying ? t('audio.pause', 'Pause') : t('audio.play', 'Play')}
                >
                    <Glyph name={[isPlaying ? 'pause' : 'play']} size={18} />
                </button>
                <button
                    className={`${styles.transportButton} ${styles.stopButton}`}
                    onClick={handleStop}
                    disabled={!currentTrack}
                    title={t('audio.stop', 'Stop (Fade Out)')}
                >
                    <Glyph name={['stop']} />
                </button>
                <button
                    className={styles.transportButton}
                    onClick={handleNext}
                    disabled={!currentTrack}
                    title={t('audio.next', 'Next')}
                >
                    <Glyph name={['next']} />
                </button>
                <button
                    className={`${styles.transportButton} ${styles.toggleButton} ${isRepeating ? styles.active : ''}`}
                    onClick={toggleRepeat}
                    title={t('audio.repeat', 'Repeat')}
                >
                    <Glyph name={['repeat']} size={14} />
                </button>
            </div>

            {/* Volume Control */}
            <div className={styles.volumeSection}>
                <span 
                    className={styles.volumeIcon}
                    onClick={handleMuteToggle}
                    title={volume > 0 ? t('audio.mute', 'Mute') : t('audio.unmute', 'Unmute')}
                >
                    {getVolumeIcon()}
                </span>
                <input
                    type="range"
                    className={styles.volumeSlider}
                    min="0"
                    max="1"
                    step="0.01"
                    value={volume}
                    onChange={handleVolumeChange}
                />
                <span className={styles.volumeValue}>
                    {Math.round(volume * 100)}%
                </span>
            </div>
        </div>
    );
};

export default AudioControls;
