import { Heart, Pause, Play, RotateCcw, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { GameMode, KeySound, KeyStat, LyricLine, RunResult, Song, TypingOptions } from '../types';
import { audioEngine } from '../utils/audioEngine';
import { fetchSyncedLyricsForSong } from '../utils/lrclib';
import {
  calculateAccuracy,
  calculateRawWpm,
  calculateWpm,
  computeGrade,
  evaluateLine,
  formatTime,
  getComboMultiplier,
  normalizeLyricText,
  parseLyricsInput,
} from '../utils/typingEngine';
import { extractYouTubeId } from '../utils/youtube';
import type { PageRoute } from './Header';
import { SongCard } from './SongCard';
import { YouTubePlayer, type YouTubePlayerHandle } from './YouTubePlayer';

interface SongPlayerPageProps {
  song: Song;
  allSongs: Song[];
  isFavorite: boolean;
  personalBest?: RunResult;
  options: TypingOptions;
  keySound: KeySound;
  marathonMode: boolean;
  onToggleFavorite: (songId: string) => void;
  onAttachYouTubeVideo: (songId: string, youtubeId: string) => void;
  onSelectSong: (song: Song) => void;
  onSelectArtist: (artist: string) => void;
  onNavigate: (route: PageRoute) => void;
  onNextSong: () => void;
  onFinishRun: (result: RunResult) => void;
}

type PlayPhase = 'ready' | 'playing' | 'results';

export function SongPlayerPage({
  song,
  allSongs,
  isFavorite,
  personalBest,
  options,
  keySound,
  marathonMode,
  onToggleFavorite,
  onAttachYouTubeVideo,
  onSelectSong,
  onSelectArtist,
  onNavigate,
  onNextSong,
  onFinishRun,
}: SongPlayerPageProps) {
  const [phase, setPhase] = useState<PlayPhase>('ready');
  const [mode, setMode] = useState<GameMode>('flow');
  const [lines, setLines] = useState<LyricLine[]>(song.lines);
  const [loadingLyrics, setLoadingLyrics] = useState(false);
  const [lyricsSourceLabel, setLyricsSourceLabel] = useState<string>('');
  const [showCustomLyricsEditor, setShowCustomLyricsEditor] = useState(false);
  const [customLyricsDraft, setCustomLyricsDraft] = useState('');
  const [attachYtInput, setAttachYtInput] = useState('');

  const [playbackRate, setPlaybackRate] = useState(1);
  const [muted, setMuted] = useState(false);
  const [videoTimeSec, setVideoTimeSec] = useState(0);
  const [videoError, setVideoError] = useState(false);
  const [waitingInPractice, setWaitingInPractice] = useState(false);

  // Active typing state
  const [lineIndex, setLineIndex] = useState(0);
  const [typed, setTyped] = useState('');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [doneCorrect, setDoneCorrect] = useState(0);
  const [doneIncorrect, setDoneIncorrect] = useState(0);
  const [doneExtra, setDoneExtra] = useState(0);
  const [doneMissed, setDoneMissed] = useState(0);
  const [totalKeys, setTotalKeys] = useState(0);
  const [correctKeys, setCorrectKeys] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [lastRun, setLastRun] = useState<RunResult | null>(null);
  const [isNewBest, setIsNewBest] = useState(false);

  const ytRef = useRef<YouTubePlayerHandle | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const weakKeysRef = useRef<Record<string, KeyStat>>({});
  const pausedForPracticeRef = useRef(false);

  // Load synced lyrics from LRCLIB when song changes (unless custom song already has multi-line lyrics)
  useEffect(() => {
    let active = true;
    setPhase('ready');
    setLastRun(null);
    setVideoError(false);
    setVideoTimeSec(0);
    setWaitingInPractice(false);
    pausedForPracticeRef.current = false;
    setShowCustomLyricsEditor(false);
    setLines(song.lines);

    if (song.isCustom && song.lines.length > 1) {
      setLyricsSourceLabel('Custom synced lyrics');
      return;
    }

    setLoadingLyrics(true);
    setLyricsSourceLabel('Loading synced lyrics...');
    void fetchSyncedLyricsForSong(song.title, song.artist, song.bpm).then((res) => {
      if (!active) return;
      setLoadingLyrics(false);
      if (res && res.lines.length > 1) {
        setLines(res.lines);
        setLyricsSourceLabel(
          res.hasSyncedTimestamps ? 'Synced with music timestamps' : 'Loaded lyrics',
        );
      } else {
        setLyricsSourceLabel('Paste custom lyrics if needed');
      }
    });

    return () => {
      active = false;
    };
  }, [song]);

  const normalizedLines = useMemo(
    () =>
      lines
        .map((l) => ({
          ...l,
          normalized: normalizeLyricText(l.text, options),
        }))
        .filter((l) => l.normalized.length > 0),
    [lines, options],
  );

  const totalWords = useMemo(
    () =>
      normalizedLines.reduce(
        (sum, l) => sum + l.normalized.split(/\s+/).filter(Boolean).length,
        0,
      ),
    [normalizedLines],
  );

  const totalChars = useMemo(
    () => normalizedLines.reduce((sum, l) => sum + l.normalized.length, 0),
    [normalizedLines],
  );

  const activeLineObj = normalizedLines[lineIndex];
  const activeTarget = activeLineObj?.normalized ?? '';
  const prevText = lineIndex > 0 ? normalizedLines[lineIndex - 1]?.normalized : '';
  const nextText =
    lineIndex + 1 < normalizedLines.length ? normalizedLines[lineIndex + 1]?.normalized : '';

  const lineEval = useMemo(() => evaluateLine(activeTarget, typed), [activeTarget, typed]);

  const liveCorrect = doneCorrect + lineEval.correctChars;
  const liveIncorrect = doneIncorrect + lineEval.incorrectChars;
  const liveExtra = doneExtra + lineEval.extraChars;
  const liveWpm = calculateWpm(liveCorrect, elapsedSec);
  const liveAccuracy = calculateAccuracy(correctKeys, totalKeys);

  const resetTypingCounters = useCallback(() => {
    setLineIndex(0);
    setTyped('');
    setElapsedSec(0);
    setDoneCorrect(0);
    setDoneIncorrect(0);
    setDoneExtra(0);
    setDoneMissed(0);
    setTotalKeys(0);
    setCorrectKeys(0);
    setCombo(0);
    setMaxCombo(0);
    setScore(0);
    setWaitingInPractice(false);
    pausedForPracticeRef.current = false;
    weakKeysRef.current = {};
    startTimeRef.current = null;
  }, []);

  const startMediaPlayback = useCallback(() => {
    const firstStart = normalizedLines[0]?.startSec ?? 0;
    const seekTarget = firstStart > 4 ? Math.max(0, firstStart - 2) : 0;

    if (song.audioUrl && audioElRef.current) {
      audioElRef.current.currentTime = seekTarget;
      audioElRef.current.playbackRate = playbackRate;
      audioElRef.current.muted = muted;
      void audioElRef.current.play();
    } else if (song.youtubeId && !videoError) {
      ytRef.current?.setRate(playbackRate);
      ytRef.current?.setMuted(muted);
      ytRef.current?.seekTo(seekTarget);
      ytRef.current?.play();
    } else {
      audioEngine.startBeat(song);
    }
  }, [muted, normalizedLines, playbackRate, song, videoError]);

  const stopMediaPlayback = useCallback(() => {
    ytRef.current?.pause();
    if (audioElRef.current) {
      audioElRef.current.pause();
    }
    audioEngine.stopBeat();
  }, []);

  useEffect(() => {
    return () => {
      stopMediaPlayback();
    };
  }, [stopMediaPlayback]);

  const startTypingSession = useCallback(() => {
    if (normalizedLines.length === 0) return;
    resetTypingCounters();
    setPhase('playing');
    startTimeRef.current = performance.now();
    startMediaPlayback();
    window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 30);
  }, [normalizedLines.length, resetTypingCounters, startMediaPlayback]);

  const completeSession = useCallback(
    (
      finalCorrect: number,
      finalIncorrect: number,
      finalExtra: number,
      finalMissed: number,
      finalMaxCombo: number,
      finalScore: number,
      finalTotalKeys: number,
      finalCorrectKeys: number,
    ) => {
      stopMediaPlayback();
      audioEngine.playFinishFanfare();

      const finalElapsed = startTimeRef.current
        ? Math.max(0.5, (performance.now() - startTimeRef.current) / 1000)
        : Math.max(0.5, elapsedSec);

      const finalWpm = calculateWpm(finalCorrect, finalElapsed);
      const finalCpm = Math.max(0, Math.round((finalCorrect / finalElapsed) * 60));
      const finalRawWpm = calculateRawWpm(
        Math.max(finalTotalKeys, finalCorrect + finalIncorrect + finalExtra),
        finalElapsed,
      );
      const finalAcc = calculateAccuracy(finalCorrectKeys, finalTotalKeys);
      const grade = computeGrade(finalWpm, finalAcc);

      const result: RunResult = {
        id: `run-${Date.now()}`,
        songId: song.id,
        songTitle: song.title,
        artist: song.artist,
        mode,
        wpm: finalWpm,
        cpm: finalCpm,
        rawWpm: finalRawWpm,
        accuracy: finalAcc,
        maxCombo: finalMaxCombo,
        score: finalScore,
        grade,
        correctChars: finalCorrect,
        incorrectChars: finalIncorrect,
        extraChars: finalExtra,
        missedChars: finalMissed,
        elapsedSec: Math.round(finalElapsed * 10) / 10,
        completedAt: new Date().toISOString(),
        samples: [],
        weakKeys: { ...weakKeysRef.current },
      };

      const beatBest = !personalBest || result.score > personalBest.score;
      setIsNewBest(beatBest);
      setLastRun(result);
      setPhase('results');
      onFinishRun(result);
    },
    [elapsedSec, mode, onFinishRun, personalBest, song, stopMediaPlayback],
  );

  // Elapsed timer while playing
  useEffect(() => {
    if (phase !== 'playing') return;
    const t = window.setInterval(() => {
      if (!startTimeRef.current) return;
      setElapsedSec((performance.now() - startTimeRef.current) / 1000);
    }, 150);
    return () => window.clearInterval(t);
  }, [phase]);

  // Video timestamp synchronization for Flow and Practice modes
  const handleVideoTimeUpdate = useCallback(
    (sec: number) => {
      setVideoTimeSec(sec);
      if (phase !== 'playing' || !activeLineObj) return;

      if (mode === 'flow') {
        // Auto-advance line if YouTube video moved past current line's end timestamp
        const syncedIdx = normalizedLines.findIndex((l, idx) => {
          const nextStart = normalizedLines[idx + 1]?.startSec ?? l.endSec + 2;
          return sec >= l.startSec && sec < nextStart;
        });
        if (syncedIdx > lineIndex) {
          setDoneCorrect((n) => n + lineEval.correctChars);
          setDoneIncorrect((n) => n + lineEval.incorrectChars);
          setDoneExtra((n) => n + lineEval.extraChars);
          setDoneMissed((n) => n + lineEval.missedChars);
          setLineIndex(syncedIdx);
          setTyped('');
        }
      } else if (mode === 'practice') {
        // Pause YouTube video at end of active line until user finishes typing it
        if (sec >= activeLineObj.endSec - 0.15 && !pausedForPracticeRef.current) {
          pausedForPracticeRef.current = true;
          setWaitingInPractice(true);
          ytRef.current?.pause();
          if (audioElRef.current) audioElRef.current.pause();
        }
      }
    },
    [activeLineObj, lineEval, lineIndex, mode, normalizedLines, phase],
  );

  const advanceOrFinishLine = useCallback(
    (
      evalSnap: ReturnType<typeof evaluateLine>,
      nextMaxCombo: number,
      nextScore: number,
      nextTotalKeys: number,
      nextCorrectKeys: number,
    ) => {
      const nextDoneCorrect = doneCorrect + evalSnap.correctChars;
      const nextDoneIncorrect = doneIncorrect + evalSnap.incorrectChars;
      const nextDoneExtra = doneExtra + evalSnap.extraChars;
      const nextDoneMissed = doneMissed + evalSnap.missedChars;

      setDoneCorrect(nextDoneCorrect);
      setDoneIncorrect(nextDoneIncorrect);
      setDoneExtra(nextDoneExtra);
      setDoneMissed(nextDoneMissed);

      if (pausedForPracticeRef.current) {
        pausedForPracticeRef.current = false;
        setWaitingInPractice(false);
        if (song.audioUrl && audioElRef.current) void audioElRef.current.play();
        else if (song.youtubeId && !videoError) ytRef.current?.play();
      }

      if (lineIndex + 1 >= normalizedLines.length) {
        completeSession(
          nextDoneCorrect,
          nextDoneIncorrect,
          nextDoneExtra,
          nextDoneMissed,
          nextMaxCombo,
          nextScore,
          nextTotalKeys,
          nextCorrectKeys,
        );
      } else {
        setLineIndex((i) => i + 1);
        setTyped('');
      }
    },
    [
      completeSession,
      doneCorrect,
      doneExtra,
      doneIncorrect,
      doneMissed,
      lineIndex,
      normalizedLines.length,
      song.audioUrl,
      song.youtubeId,
      videoError,
    ],
  );

  const handleInputChange = useCallback(
    (nextVal: string) => {
      if (phase !== 'playing') return;

      if (nextVal.length > typed.length) {
        const addedChar = nextVal.slice(-1);
        const pos = typed.length;
        const expectedChar = activeTarget[pos];
        const isCorrect = expectedChar !== undefined && addedChar === expectedChar;

        if (options.strictMode && !isCorrect) {
          audioEngine.playKeySound(keySound, true);
          setCombo(0);
          setTotalKeys((n) => n + 1);
          return;
        }

        audioEngine.playKeySound(keySound, !isCorrect);

        const nextTotalKeys = totalKeys + 1;
        const nextCorrectKeys = correctKeys + (isCorrect ? 1 : 0);
        setTotalKeys(nextTotalKeys);
        setCorrectKeys(nextCorrectKeys);

        if (expectedChar) {
          const k = expectedChar.toLowerCase();
          const prevStat = weakKeysRef.current[k] ?? { hits: 0, misses: 0 };
          weakKeysRef.current[k] = {
            hits: prevStat.hits + (isCorrect ? 1 : 0),
            misses: prevStat.misses + (isCorrect ? 0 : 1),
          };
        }

        const nextCombo = isCorrect ? combo + 1 : 0;
        const nextMaxCombo = Math.max(maxCombo, nextCombo);
        const mult = getComboMultiplier(nextCombo);
        const nextScore = score + (isCorrect ? 10 * mult : 0);

        setCombo(nextCombo);
        setMaxCombo(nextMaxCombo);
        setScore(nextScore);
        setTyped(nextVal);

        const nextEval = evaluateLine(activeTarget, nextVal);
        if (nextEval.isExactMatch) {
          advanceOrFinishLine(nextEval, nextMaxCombo, nextScore, nextTotalKeys, nextCorrectKeys);
        }
        return;
      }

      setTyped(nextVal);
    },
    [
      activeTarget,
      advanceOrFinishLine,
      combo,
      correctKeys,
      keySound,
      maxCombo,
      options.strictMode,
      phase,
      score,
      totalKeys,
      typed,
    ],
  );

  // Global keyboard shortcuts: Space on ready/results, Esc while playing, auto-focus while playing
  const typedRef = useRef(typed);
  typedRef.current = typed;
  const changeRef = useRef(handleInputChange);
  changeRef.current = handleInputChange;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'TEXTAREA' || tag === 'SELECT' || (tag === 'INPUT' && target !== inputRef.current)) {
        return;
      }

      if (phase === 'ready' && e.code === 'Space') {
        e.preventDefault();
        startTypingSession();
        return;
      }

      if (phase === 'results' && e.code === 'Space') {
        e.preventDefault();
        onNextSong();
        return;
      }

      if (phase === 'playing') {
        if (e.key === 'Escape') {
          e.preventDefault();
          if (totalKeys > 0) {
            completeSession(
              liveCorrect,
              liveIncorrect,
              liveExtra,
              doneMissed,
              maxCombo,
              score,
              totalKeys,
              correctKeys,
            );
          } else {
            stopMediaPlayback();
            setPhase('ready');
          }
          return;
        }

        if (document.activeElement !== inputRef.current) {
          if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
            e.preventDefault();
            inputRef.current?.focus({ preventScroll: true });
            changeRef.current(typedRef.current + e.key);
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    completeSession,
    correctKeys,
    doneMissed,
    liveCorrect,
    liveExtra,
    liveIncorrect,
    maxCombo,
    onNextSong,
    phase,
    score,
    startTypingSession,
    stopMediaPlayback,
    totalKeys,
  ]);

  // Auto-advance in Marathon mode
  useEffect(() => {
    if (phase === 'results' && marathonMode) {
      const timer = window.setTimeout(() => {
        onNextSong();
      }, 2400);
      return () => window.clearTimeout(timer);
    }
  }, [marathonMode, onNextSong, phase]);

  const moreFromArtist = useMemo(() => {
    const sameArtist = allSongs.filter((s) => s.artist === song.artist && s.id !== song.id);
    if (sameArtist.length > 0) return sameArtist.slice(0, 6);
    return allSongs.filter((s) => s.id !== song.id).slice(0, 6);
  }, [allSongs, song.artist, song.id]);

  const handleApplyCustomLyrics = () => {
    const parsed = parseLyricsInput(customLyricsDraft, song.bpm);
    if (parsed.length > 0) {
      setLines(parsed);
      setLyricsSourceLabel('Custom lyrics applied');
      setShowCustomLyricsEditor(false);
    }
  };

  return (
    <div style={{ paddingTop: '6px' }}>
      {/* Breadcrumb */}
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <button type="button" onClick={() => onNavigate('home')}>
          Home
        </button>
        <span>›</span>
        <button type="button" onClick={() => onSelectArtist(song.artist)}>
          {song.artist}
        </button>
        <span>›</span>
        <span style={{ color: 'var(--txt)' }}>{song.title}</span>
      </nav>

      {/* Song Hero Header */}
      <section className="song-hero">
        <div className="song-artwork">
          {song.coverUrl ? (
            <img src={song.coverUrl} alt={song.title} />
          ) : (
            <div
              style={{
                width: '100%',
                height: '100%',
                background: `linear-gradient(135deg, ${song.accent}, ${song.accentSecondary})`,
                display: 'grid',
                placeItems: 'center',
                fontSize: '3rem',
                fontWeight: 900,
              }}
            >
              ♫
            </div>
          )}
        </div>

        <div className="song-info">
          <h1>{song.title}</h1>
          <button
            type="button"
            className="song-artist-link"
            onClick={() => onSelectArtist(song.artist)}
          >
            {song.artist}
          </button>

          <div className="song-stat-row">
            <div className="song-stat-box">
              <span className="song-stat-val">{song.viewsLabel}</span>
              <span className="song-stat-lbl">Views</span>
            </div>
            <div className="song-stat-box">
              <span className="song-stat-val">{song.durationLabel}</span>
              <span className="song-stat-lbl">Duration</span>
            </div>
            <div className="song-stat-box">
              <span className="song-stat-val">{song.released}</span>
              <span className="song-stat-lbl">Released</span>
            </div>
            <div className="song-stat-box">
              <span className="song-stat-val">{normalizedLines.length}</span>
              <span className="song-stat-lbl">Lines</span>
            </div>
            <div className="song-stat-box">
              <span className="song-stat-val">{totalWords}</span>
              <span className="song-stat-lbl">Words</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              type="button"
              className={`btn-coral ${isFavorite ? 'saved' : ''}`}
              onClick={() => onToggleFavorite(song.id)}
            >
              <Heart size={15} fill={isFavorite ? 'currentColor' : 'none'} />
              {isFavorite ? 'Favorited' : 'Add to Favorites'}
            </button>
            <button
              type="button"
              className="btn-outline"
              onClick={() => setShowCustomLyricsEditor((v) => !v)}
            >
              {showCustomLyricsEditor ? 'Close Lyrics Editor' : 'Paste / Edit Lyrics'}
            </button>
          </div>
        </div>
      </section>

      {showCustomLyricsEditor && (
        <section className="panel-box" style={{ marginBottom: '18px' }}>
          <p style={{ fontSize: '0.86rem', color: 'var(--txt2)', marginBottom: '8px' }}>
            Paste plain lyrics or <code>[mm:ss.xx]</code> LRC timestamps for this video:
          </p>
          <textarea
            className="field-textarea"
            style={{ width: '100%' }}
            placeholder="[00:09.00]The club isn't the best place to find a lover..."
            value={customLyricsDraft}
            onChange={(e) => setCustomLyricsDraft(e.target.value)}
          />
          <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" className="btn-accent" onClick={handleApplyCustomLyrics}>
              Apply Lyrics
            </button>
          </div>
        </section>
      )}

      {/* Embedded YouTube Video + Audio Player */}
      {song.audioUrl && (
        <section className="video-section" style={{ padding: '16px', background: 'var(--bg2)' }}>
          <audio
            ref={audioElRef}
            src={song.audioUrl}
            controls
            style={{ width: '100%' }}
            onTimeUpdate={(e) => handleVideoTimeUpdate(e.currentTarget.currentTime)}
          />
        </section>
      )}

      {!song.audioUrl && !song.youtubeId && (
        <section className="panel-box" style={{ marginBottom: '18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <div>
              <strong style={{ display: 'block', marginBottom: '4px' }}>
                🎬 Attach YouTube Music Video (Optional)
              </strong>
              <span style={{ fontSize: '0.84rem', color: 'var(--txt2)' }}>
                Find on YouTube and paste the link below to play video + audio in sync with these lyrics, or press Start Typing for studio beat mode.
              </span>
            </div>
            <a
              href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${song.title} ${song.artist} official video`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline"
            >
              🔍 Search on YouTube
            </a>
          </div>
          <div style={{ display: 'flex', gap: '10px', marginTop: '12px', flexWrap: 'wrap' }}>
            <input
              type="text"
              className="field-input"
              style={{ flex: 1, minWidth: '220px' }}
              placeholder="Paste YouTube URL or Video ID..."
              value={attachYtInput}
              onChange={(e) => setAttachYtInput(e.target.value)}
            />
            <button
              type="button"
              className="btn-accent"
              onClick={() => {
                const ytId = extractYouTubeId(attachYtInput);
                if (ytId) {
                  onAttachYouTubeVideo(song.id, ytId);
                  setAttachYtInput('');
                }
              }}
            >
              Attach Video
            </button>
          </div>
        </section>
      )}

      {!song.audioUrl && song.youtubeId && (
        <section className="video-section">
          {videoError ? (
            <div style={{ padding: '26px', textAlign: 'center', background: 'var(--bg2)' }}>
              <p style={{ color: 'var(--txt2)', marginBottom: '10px' }}>
                YouTube embed was blocked for this video — playing synthesized studio beat fallback.
              </p>
              <a
                href={`https://www.youtube.com/watch?v=${song.youtubeId}`}
                target="_blank"
                rel="noreferrer"
                className="btn-outline"
              >
                Watch on YouTube
              </a>
            </div>
          ) : (
            <YouTubePlayer
              ref={ytRef}
              videoId={song.youtubeId}
              onTimeUpdate={handleVideoTimeUpdate}
              onError={() => setVideoError(true)}
            />
          )}

          <div className="video-controls-bar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <span>
                {waitingInPractice ? (
                  <strong style={{ color: 'var(--gold)' }}>
                    <Pause size={13} style={{ verticalAlign: 'middle' }} /> Paused — finish line to
                    resume
                  </strong>
                ) : (
                  <>
                    🎬 {formatTime(videoTimeSec)} · {lyricsSourceLabel}
                  </>
                )}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span>Speed:</span>
              {[0.75, 1, 1.25].map((rate) => (
                <button
                  key={rate}
                  type="button"
                  className={`pill-btn ${playbackRate === rate ? 'active' : ''}`}
                  style={{ padding: '4px 10px', fontSize: '0.76rem' }}
                  onClick={() => {
                    setPlaybackRate(rate);
                    ytRef.current?.setRate(rate);
                    if (audioElRef.current) audioElRef.current.playbackRate = rate;
                  }}
                >
                  {rate}x
                </button>
              ))}
              <button
                type="button"
                className="pill-btn"
                style={{ padding: '4px 10px', fontSize: '0.76rem' }}
                onClick={() => {
                  const nextMuted = !muted;
                  setMuted(nextMuted);
                  ytRef.current?.setMuted(nextMuted);
                  if (audioElRef.current) audioElRef.current.muted = nextMuted;
                }}
              >
                {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 5 Live HUD Cards */}
      <section className="hud-5">
        <div className="hud-box">
          <span className="hud-num" style={{ color: 'var(--accent2)' }}>
            {phase === 'results' && lastRun ? lastRun.wpm : liveWpm}
          </span>
          <span className="hud-lbl">WPM</span>
        </div>
        <div className="hud-box">
          <span className="hud-num" style={{ color: 'var(--teal)' }}>
            {phase === 'results' && lastRun ? lastRun.accuracy : liveAccuracy}%
          </span>
          <span className="hud-lbl">Accuracy</span>
        </div>
        <div className="hud-box">
          <span className="hud-num">
            {phase === 'results' && lastRun ? lastRun.score : score}
          </span>
          <span className="hud-lbl">Score</span>
        </div>
        <div className="hud-box">
          <span className="hud-num">
            {formatTime(phase === 'results' && lastRun ? lastRun.elapsedSec : elapsedSec)}
          </span>
          <span className="hud-lbl">Time</span>
        </div>
        <div className="hud-box">
          <span className="hud-num" style={{ color: 'var(--gold)' }}>
            {phase === 'results' && lastRun ? lastRun.maxCombo : combo}
          </span>
          <span className="hud-lbl">Combo</span>
        </div>
      </section>

      {/* Main Typing Stage */}
      <section
        className="typing-card"
        onClick={() => {
          if (phase === 'playing') inputRef.current?.focus({ preventScroll: true });
        }}
      >
        <input
          ref={inputRef}
          type="text"
          className="hidden-typer-input"
          aria-label="Type lyrics input"
          value={typed}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          onPaste={(e) => e.preventDefault()}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && typed.length >= activeTarget.length && activeTarget.length > 0) {
              e.preventDefault();
              advanceOrFinishLine(lineEval, maxCombo, score, totalKeys, correctKeys);
            }
          }}
        />

        {phase === 'ready' && (
          <div className="ready-box">
            <h2 style={{ fontSize: '1.45rem', fontWeight: 800 }}>🎵 Ready to Type?</h2>
            <p style={{ color: 'var(--txt2)', fontSize: '0.95rem' }}>
              {song.title} — {song.artist}
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
              <span style={{ fontSize: '0.84rem', color: 'var(--txt3)' }}>
                {loadingLyrics
                  ? 'Fetching synced lyrics...'
                  : `${normalizedLines.length} lines · ${totalWords} words · ${totalChars} chars`}
              </span>
              <span className="diff-pill">{song.difficulty}</span>
            </div>

            <div className="mode-pills">
              <button
                type="button"
                className={`mode-btn ${mode === 'flow' ? 'active' : ''}`}
                onClick={() => setMode('flow')}
              >
                🎵 Flow
              </button>
              <button
                type="button"
                className={`mode-btn ${mode === 'sprint' ? 'active' : ''}`}
                onClick={() => setMode('sprint')}
              >
                ⚡ Sprint
              </button>
              <button
                type="button"
                className={`mode-btn ${mode === 'practice' ? 'active' : ''}`}
                onClick={() => setMode('practice')}
              >
                📝 Practice
              </button>
            </div>

            <p style={{ fontSize: '0.86rem', color: 'var(--txt2)', minHeight: '1.4rem' }}>
              {mode === 'flow' &&
                '🎵 Lyrics advance automatically in sync with YouTube playback timing.'}
              {mode === 'sprint' &&
                '⚡ Race through all lyrics at max speed while the music video plays.'}
              {mode === 'practice' &&
                '📝 Type at your own pace. Video pauses automatically if you fall behind.'}
            </p>

            <button
              type="button"
              className="btn-accent"
              disabled={loadingLyrics}
              onClick={startTypingSession}
            >
              <Play size={16} fill="currentColor" />
              {loadingLyrics ? 'Loading Lyrics...' : 'Start Typing'}
            </button>

            <p style={{ fontSize: '0.8rem', color: 'var(--txt3)' }}>
              Press <span className="kbd-hint">Space</span> to start ·{' '}
              <span className="kbd-hint">Esc</span> to stop
            </p>
          </div>
        )}

        {phase === 'playing' && (
          <div className="lyrics-stage">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--txt3)' }}>
              <span>
                Line {lineIndex + 1} / {normalizedLines.length}
              </span>
              <span>
                Press <span className="kbd-hint">Esc</span> to finish / stop
              </span>
            </div>

            <div className="lyric-prev">{prevText || '♪ Follow the music video...'}</div>

            <div className="lyric-current" aria-live="polite">
              {lineEval.chars.map((c, idx) => {
                const isCaret = idx === typed.length;
                const cls = [
                  c.status === 'correct'
                    ? 'c-ok'
                    : c.status === 'incorrect' || c.status === 'extra'
                      ? 'c-bad'
                      : 'c-wait',
                  isCaret ? 'c-caret' : '',
                ]
                  .filter(Boolean)
                  .join(' ');
                const ch = c.status === 'extra' ? c.typed : c.expected;
                return (
                  <span key={idx} className={cls}>
                    {ch === ' ' ? '\u00A0' : ch}
                  </span>
                );
              })}
            </div>

            <div className="lyric-next">
              {nextText ? nextText : 'Final line — keep going!'}
            </div>
          </div>
        )}

        {phase === 'results' && lastRun && (
          <div className="results-box">
            <div className="grade-big">{lastRun.grade}</div>
            {isNewBest && (
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>🎉 New Best Score!</div>
            )}
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--accent2)' }}>
              {lastRun.score} pts
            </div>

            <div className="results-grid-6">
              <div className="hud-box">
                <span className="hud-num">{lastRun.wpm}</span>
                <span className="hud-lbl">WPM</span>
              </div>
              <div className="hud-box">
                <span className="hud-num">{lastRun.cpm}</span>
                <span className="hud-lbl">CPM</span>
              </div>
              <div className="hud-box">
                <span className="hud-num" style={{ color: 'var(--teal)' }}>
                  {lastRun.accuracy}%
                </span>
                <span className="hud-lbl">Accuracy</span>
              </div>
              <div className="hud-box">
                <span className="hud-num">{lastRun.maxCombo}</span>
                <span className="hud-lbl">Max Combo</span>
              </div>
              <div className="hud-box">
                <span className="hud-num" style={{ color: 'var(--teal)' }}>
                  {lastRun.correctChars}
                </span>
                <span className="hud-lbl">Correct</span>
              </div>
              <div className="hud-box">
                <span className="hud-num" style={{ color: 'var(--coral)' }}>
                  {lastRun.incorrectChars + lastRun.extraChars}
                </span>
                <span className="hud-lbl">Misses</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center', marginTop: '6px' }}>
              <button type="button" className="btn-accent" onClick={onNextSong}>
                <SkipForward size={16} />
                Next Song (Space)
              </button>
              <button type="button" className="btn-outline" onClick={startTypingSession}>
                <RotateCcw size={15} />
                Retry
              </button>
            </div>
            {marathonMode && (
              <p style={{ fontSize: '0.82rem', color: 'var(--teal)' }}>
                Marathon Mode: Loading next song automatically...
              </p>
            )}
          </div>
        )}
      </section>

      {/* More from Artist */}
      {moreFromArtist.length > 0 && (
        <section className="section">
          <div className="section-head">
            <h2>More Songs</h2>
            <button type="button" className="section-link" onClick={() => onNavigate('popular')}>
              View All →
            </button>
          </div>
          <div className="grid">
            {moreFromArtist.map((s) => (
              <SongCard key={s.id} song={s} onSelect={onSelectSong} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
