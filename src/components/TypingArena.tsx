import {
  Bot,
  Disc3,
  Flame,
  Gauge,
  Keyboard,
  ListMusic,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RACE_BOTS } from '../data/songs';
import type {
  GameMode,
  KeySound,
  KeyStat,
  RaceBot,
  RunResult,
  Song,
  TypingOptions,
  WpmSample,
} from '../types';
import { audioEngine } from '../utils/audioEngine';
import {
  calculateAccuracy,
  calculateRawWpm,
  calculateWpm,
  computeGrade,
  evaluateLine,
  formatTime,
  getComboMultiplier,
  normalizeLyricText,
} from '../utils/typingEngine';
import { LiveKeyboard } from './LiveKeyboard';

interface TypingArenaProps {
  song: Song;
  options: TypingOptions;
  keySound: KeySound;
  musicEnabled: boolean;
  personalBest?: RunResult;
  onUpdateOptions: (next: Partial<TypingOptions>) => void;
  onOpenSongs: () => void;
  onFinishRun: (result: RunResult) => void;
}

export function TypingArena({
  song,
  options,
  keySound,
  musicEnabled,
  personalBest,
  onUpdateOptions,
  onOpenSongs,
  onFinishRun,
}: TypingArenaProps) {
  const [mode, setMode] = useState<GameMode>('flow');
  const [selectedBotId, setSelectedBotId] = useState<string>(RACE_BOTS[1].id);
  const [lineIndex, setLineIndex] = useState(0);
  const [typed, setTyped] = useState('');
  const [started, setStarted] = useState(false);
  const [isFocused, setIsFocused] = useState(true);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [beatPulse, setBeatPulse] = useState(0.3);
  const [lastKeyHit, setLastKeyHit] = useState<{ key: string; ok: boolean; seq: number } | null>(
    null,
  );

  // Cumulative stats across completed lines in the current run
  const [doneCorrect, setDoneCorrect] = useState(0);
  const [doneIncorrect, setDoneIncorrect] = useState(0);
  const [doneExtra, setDoneExtra] = useState(0);
  const [doneMissed, setDoneMissed] = useState(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [score, setScore] = useState(0);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const samplesRef = useRef<WpmSample[]>([]);
  const weakKeysRef = useRef<Record<string, KeyStat>>({});
  const lastSampleSecRef = useRef<number>(0);
  const tabPressedRef = useRef<boolean>(false);
  const finishedRef = useRef<boolean>(false);

  const normalizedLines = useMemo(
    () =>
      song.lines
        .map((l) => normalizeLyricText(l.text, options))
        .filter((txt) => txt.length > 0),
    [song.lines, options],
  );

  const totalTargetChars = useMemo(
    () => normalizedLines.reduce((sum, l) => sum + l.length, 0),
    [normalizedLines],
  );

  const activeTarget = normalizedLines[lineIndex] ?? '';
  const prevLine = lineIndex > 0 ? normalizedLines[lineIndex - 1] : '';
  const nextLine = lineIndex + 1 < normalizedLines.length ? normalizedLines[lineIndex + 1] : '';

  const lineEval = useMemo(() => evaluateLine(activeTarget, typed), [activeTarget, typed]);

  const activeBot: RaceBot = useMemo(() => {
    if (selectedBotId === 'pb-ghost' && personalBest) {
      return {
        id: 'pb-ghost',
        name: 'Your PB Ghost',
        label: 'Personal Best',
        wpm: Math.max(20, personalBest.wpm),
        color: '#22c55e',
        avatar: '👻',
      };
    }
    return RACE_BOTS.find((b) => b.id === selectedBotId) ?? RACE_BOTS[1];
  }, [selectedBotId, personalBest]);

  const liveCorrectChars = doneCorrect + lineEval.correctChars;
  const liveIncorrectChars = doneIncorrect + lineEval.incorrectChars;
  const liveExtraChars = doneExtra + lineEval.extraChars;
  const liveTypedAttempts = Math.max(
    totalKeystrokes,
    liveCorrectChars + liveIncorrectChars + liveExtraChars,
  );

  const liveWpm = calculateWpm(liveCorrectChars, elapsedSec);
  const liveRawWpm = calculateRawWpm(liveTypedAttempts, elapsedSec);
  const liveAccuracy = calculateAccuracy(correctKeystrokes, totalKeystrokes);
  const multiplier = getComboMultiplier(combo);

  const completedCharsBeforeCurrent = useMemo(
    () => normalizedLines.slice(0, lineIndex).reduce((sum, l) => sum + l.length, 0),
    [normalizedLines, lineIndex],
  );
  const currentProgressChars = Math.min(
    totalTargetChars,
    completedCharsBeforeCurrent + Math.min(typed.length, activeTarget.length),
  );
  const userProgressPct =
    totalTargetChars > 0 ? Math.min(100, (currentProgressChars / totalTargetChars) * 100) : 0;

  const botCharsTyped = started ? (activeBot.wpm * 5 * elapsedSec) / 60 : 0;
  const botProgressPct =
    totalTargetChars > 0 ? Math.min(100, (botCharsTyped / totalTargetChars) * 100) : 0;

  const resetRun = useCallback(() => {
    audioEngine.stopBeat();
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
    }
    setLineIndex(0);
    setTyped('');
    setStarted(false);
    setElapsedSec(0);
    setDoneCorrect(0);
    setDoneIncorrect(0);
    setDoneExtra(0);
    setDoneMissed(0);
    setTotalKeystrokes(0);
    setCorrectKeystrokes(0);
    setCombo(0);
    setMaxCombo(0);
    setScore(0);
    setLastKeyHit(null);
    startTimeRef.current = null;
    samplesRef.current = [];
    weakKeysRef.current = {};
    lastSampleSecRef.current = 0;
    finishedRef.current = false;
    window.setTimeout(() => inputRef.current?.focus(), 20);
  }, []);

  // Reset when song or normalization options change
  useEffect(() => {
    resetRun();
    return () => {
      audioEngine.stopBeat();
    };
  }, [song.id, options.punctuation, options.capitalization, resetRun]);

  // Subscribe to audio beat pulse for equalizer animation
  useEffect(() => {
    const unsub = audioEngine.subscribeBeat((pulse) => {
      setBeatPulse(pulse);
    });
    return unsub;
  }, []);

  // Keep focus synced and auto-capture first printable keypress anywhere on the arena
  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
    setIsFocused(document.activeElement === inputRef.current);
  }, [song.id]);

  // Start/stop beat when musicEnabled toggles mid-run
  useEffect(() => {
    if (!started || finishedRef.current) return;
    if (musicEnabled && mode !== 'speed') {
      audioEngine.startBeat(song);
    } else {
      audioEngine.stopBeat();
    }
  }, [musicEnabled, mode, song, started]);

  // High-precision run clock & per-second WPM sampling
  useEffect(() => {
    if (!started || finishedRef.current) return;
    const timer = window.setInterval(() => {
      if (!startTimeRef.current || finishedRef.current) return;
      const sec = (performance.now() - startTimeRef.current) / 1000;
      setElapsedSec(sec);

      const wholeSec = Math.floor(sec);
      if (wholeSec > lastSampleSecRef.current && wholeSec > 0) {
        lastSampleSecRef.current = wholeSec;
        samplesRef.current.push({
          sec: wholeSec,
          wpm: calculateWpm(liveCorrectChars, sec),
          rawWpm: calculateRawWpm(liveTypedAttempts, sec),
          errors: liveIncorrectChars + liveExtraChars,
        });
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [started, liveCorrectChars, liveTypedAttempts, liveIncorrectChars, liveExtraChars]);

  const finishSong = useCallback(
    (
      finalDoneCorrect: number,
      finalDoneIncorrect: number,
      finalDoneExtra: number,
      finalDoneMissed: number,
      finalComboMax: number,
      finalScore: number,
      finalTotalKeys: number,
      finalCorrectKeys: number,
    ) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      audioEngine.stopBeat();
      if (audioElRef.current) {
        audioElRef.current.pause();
      }
      audioEngine.playFinishFanfare();

      const finalElapsed = startTimeRef.current
        ? Math.max(0.5, (performance.now() - startTimeRef.current) / 1000)
        : Math.max(0.5, elapsedSec);

      const finalWpm = calculateWpm(finalDoneCorrect, finalElapsed);
      const finalRaw = calculateRawWpm(
        Math.max(finalTotalKeys, finalDoneCorrect + finalDoneIncorrect + finalDoneExtra),
        finalElapsed,
      );
      const finalAcc = calculateAccuracy(finalCorrectKeys, finalTotalKeys);
      const grade = computeGrade(finalWpm, finalAcc);

      const finalSamples = [...samplesRef.current];
      finalSamples.push({
        sec: Math.max(1, Math.round(finalElapsed)),
        wpm: finalWpm,
        rawWpm: finalRaw,
        errors: finalDoneIncorrect + finalDoneExtra,
      });

      const botFinishedPct =
        totalTargetChars > 0
          ? Math.min(100, (((activeBot.wpm * 5 * finalElapsed) / 60) / totalTargetChars) * 100)
          : 0;

      onFinishRun({
        id: `run-${Date.now()}`,
        songId: song.id,
        songTitle: song.title,
        artist: song.artist,
        mode,
        wpm: finalWpm,
        rawWpm: finalRaw,
        accuracy: finalAcc,
        maxCombo: finalComboMax,
        score: finalScore,
        grade,
        correctChars: finalDoneCorrect,
        incorrectChars: finalDoneIncorrect,
        extraChars: finalDoneExtra,
        missedChars: finalDoneMissed,
        elapsedSec: Math.round(finalElapsed * 10) / 10,
        completedAt: new Date().toISOString(),
        samples: finalSamples,
        weakKeys: { ...weakKeysRef.current },
        raceWon: mode === 'race' ? botFinishedPct < 100 : undefined,
        opponentName: mode === 'race' ? activeBot.name : undefined,
      });
    },
    [activeBot, elapsedSec, mode, onFinishRun, song, totalTargetChars],
  );

  const commitLineAndAdvance = useCallback(
    (
      evalSnapshot: ReturnType<typeof evaluateLine>,
      nextComboMax: number,
      nextScore: number,
      nextTotalKeys: number,
      nextCorrectKeys: number,
    ) => {
      const nextDoneCorrect = doneCorrect + evalSnapshot.correctChars;
      const nextDoneIncorrect = doneIncorrect + evalSnapshot.incorrectChars;
      const nextDoneExtra = doneExtra + evalSnapshot.extraChars;
      const nextDoneMissed = doneMissed + evalSnapshot.missedChars;

      setDoneCorrect(nextDoneCorrect);
      setDoneIncorrect(nextDoneIncorrect);
      setDoneExtra(nextDoneExtra);
      setDoneMissed(nextDoneMissed);

      if (lineIndex + 1 >= normalizedLines.length) {
        finishSong(
          nextDoneCorrect,
          nextDoneIncorrect,
          nextDoneExtra,
          nextDoneMissed,
          nextComboMax,
          nextScore,
          nextTotalKeys,
          nextCorrectKeys,
        );
      } else {
        audioEngine.playLineComplete();
        setLineIndex((idx) => idx + 1);
        setTyped('');
      }
    },
    [doneCorrect, doneExtra, doneIncorrect, doneMissed, finishSong, lineIndex, normalizedLines.length],
  );

  const beginRunIfNeeded = () => {
    if (started) return;
    setStarted(true);
    startTimeRef.current = performance.now();
    if (song.audioUrl && audioElRef.current) {
      audioElRef.current.currentTime = 0;
      void audioElRef.current.play();
    } else if (musicEnabled && mode !== 'speed') {
      audioEngine.startBeat(song);
    }
  };

  const handleInputChange = (nextVal: string) => {
    if (finishedRef.current) return;
    beginRunIfNeeded();

    // Handle newly added characters
    if (nextVal.length > typed.length) {
      const addedChar = nextVal.slice(-1);
      const pos = typed.length;
      const expectedChar = activeTarget[pos];

      const isCorrect = expectedChar !== undefined && addedChar === expectedChar;

      // In Strict Mode, block advancing past a mistake
      if (options.strictMode && !isCorrect) {
        audioEngine.playKeySound(keySound, true);
        setCombo(0);
        setTotalKeystrokes((n) => n + 1);
        setLastKeyHit({ key: addedChar, ok: false, seq: Date.now() });
        if (expectedChar) {
          const k = expectedChar.toLowerCase();
          const prevStat = weakKeysRef.current[k] ?? { hits: 0, misses: 0 };
          weakKeysRef.current[k] = { ...prevStat, misses: prevStat.misses + 1 };
        }
        return;
      }

      audioEngine.playKeySound(keySound, !isCorrect);
      setLastKeyHit({ key: addedChar, ok: isCorrect, seq: Date.now() });

      const nextTotalKeys = totalKeystrokes + 1;
      const nextCorrectKeys = correctKeystrokes + (isCorrect ? 1 : 0);
      setTotalKeystrokes(nextTotalKeys);
      setCorrectKeystrokes(nextCorrectKeys);

      if (expectedChar) {
        const k = expectedChar.toLowerCase();
        const prevStat = weakKeysRef.current[k] ?? { hits: 0, misses: 0 };
        weakKeysRef.current[k] = {
          hits: prevStat.hits + (isCorrect ? 1 : 0),
          misses: prevStat.misses + (isCorrect ? 0 : 1),
        };
      }

      const nextCombo = isCorrect ? combo + 1 : 0;
      const nextComboMax = Math.max(maxCombo, nextCombo);
      const mult = getComboMultiplier(nextCombo);
      const nextScore = score + (isCorrect ? 10 * mult : 0);

      setCombo(nextCombo);
      setMaxCombo(nextComboMax);
      setScore(nextScore);
      setTyped(nextVal);

      const nextEval = evaluateLine(activeTarget, nextVal);
      if (nextEval.isExactMatch) {
        commitLineAndAdvance(nextEval, nextComboMax, nextScore, nextTotalKeys, nextCorrectKeys);
      }
      return;
    }

    // Backspace / deletion
    setTyped(nextVal);
  };

  const typedRef = useRef(typed);
  typedRef.current = typed;
  const handleInputChangeRef = useRef(handleInputChange);
  handleInputChangeRef.current = handleInputChange;
  const resetRunRef = useRef(resetRun);
  resetRunRef.current = resetRun;

  useEffect(() => {
    const onWindowKeyDown = (e: KeyboardEvent) => {
      if (finishedRef.current) return;
      if (document.activeElement === inputRef.current) return;

      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') {
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        resetRunRef.current();
        return;
      }

      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        inputRef.current?.focus({ preventScroll: true });
        setIsFocused(true);
        handleInputChangeRef.current(typedRef.current + e.key);
      }
    };

    window.addEventListener('keydown', onWindowKeyDown);
    return () => window.removeEventListener('keydown', onWindowKeyDown);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      resetRun();
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      tabPressedRef.current = true;
      window.setTimeout(() => {
        tabPressedRef.current = false;
      }, 900);
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      if (tabPressedRef.current) {
        tabPressedRef.current = false;
        resetRun();
        return;
      }
      // Allow Enter to submit a completed line even if there was a typo (when not in strictMode)
      if (!options.strictMode && typed.length >= activeTarget.length && activeTarget.length > 0) {
        commitLineAndAdvance(lineEval, maxCombo, score, totalKeystrokes, correctKeystrokes);
      }
    }
  };

  const expectedNextChar =
    typed.length < activeTarget.length ? activeTarget[typed.length] : null;

  const eqHeights = useMemo(() => {
    const base = started ? beatPulse : 0.18;
    return [0.55, 0.9, 0.72, 1.0, 0.65, 0.85, 0.5].map((scale, i) =>
      Math.max(4, Math.round(28 * base * scale * (0.85 + ((i * 7) % 3) * 0.12))),
    );
  }, [beatPulse, started]);

  return (
    <div className="arena-shell">
      {song.audioUrl && (
        <audio ref={audioElRef} src={song.audioUrl} preload="auto" style={{ display: 'none' }} />
      )}

      {/* Top Now-Playing Bar */}
      <section className="glass-panel arena-top-bar">
        <div className="now-playing">
          <div
            className={`album-disc ${started ? 'spinning' : ''}`}
            style={{
              background: `linear-gradient(135deg, ${song.accent}, ${song.accentSecondary})`,
            }}
          >
            <Disc3 size={24} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700 }}>{song.title}</h2>
              <span className={`diff-badge diff-${song.difficulty}`}>{song.difficulty}</span>
              <span className="filter-pill" style={{ padding: '2px 9px', cursor: 'default' }}>
                {song.bpm} BPM · {song.genre}
              </span>
            </div>
            <p style={{ margin: '3px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              {song.artist}
              {personalBest ? ` · Personal Best: ${personalBest.wpm} WPM (${personalBest.grade})` : ''}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div className="equalizer" aria-hidden="true" title="Live BPM Visualizer">
            {eqHeights.map((h, i) => (
              <div key={i} className="eq-bar" style={{ height: `${h}px` }} />
            ))}
          </div>

          <button type="button" className="btn-secondary" onClick={onOpenSongs}>
            <ListMusic size={16} />
            Change Song
          </button>
          <button type="button" className="btn-primary" onClick={resetRun}>
            <RotateCcw size={15} />
            Restart
          </button>
        </div>
      </section>

      {/* Mode & Options Bar */}
      <section className="glass-panel mode-bar">
        <div className="pill-row">
          <button
            type="button"
            className={`icon-chip ${mode === 'flow' ? 'active' : ''}`}
            onClick={() => {
              setMode('flow');
              resetRun();
            }}
          >
            <Sparkles size={14} />
            Lyric Flow (With Beat)
          </button>
          <button
            type="button"
            className={`icon-chip ${mode === 'speed' ? 'active' : ''}`}
            onClick={() => {
              setMode('speed');
              resetRun();
            }}
          >
            <Zap size={14} />
            Speed Run
          </button>
          <button
            type="button"
            className={`icon-chip ${mode === 'race' ? 'active' : ''}`}
            onClick={() => {
              setMode('race');
              resetRun();
            }}
          >
            <Bot size={14} />
            Bot Race
          </button>

          {mode === 'race' && (
            <select
              aria-label="Race opponent"
              className="theme-select"
              value={selectedBotId}
              onChange={(e) => {
                setSelectedBotId(e.target.value);
                resetRun();
              }}
            >
              {RACE_BOTS.map((bot) => (
                <option key={bot.id} value={bot.id}>
                  {bot.avatar} {bot.name} ({bot.wpm} WPM)
                </option>
              ))}
              {personalBest && (
                <option value="pb-ghost">👻 Your PB Ghost ({personalBest.wpm} WPM)</option>
              )}
            </select>
          )}
        </div>

        <div className="pill-row">
          <button
            type="button"
            className={`icon-chip ${options.punctuation ? 'active' : ''}`}
            onClick={() => onUpdateOptions({ punctuation: !options.punctuation })}
          >
            Punctuation
          </button>
          <button
            type="button"
            className={`icon-chip ${options.capitalization ? 'active' : ''}`}
            onClick={() => onUpdateOptions({ capitalization: !options.capitalization })}
          >
            Capitalization
          </button>
          <button
            type="button"
            className={`icon-chip ${options.strictMode ? 'active' : ''}`}
            onClick={() => onUpdateOptions({ strictMode: !options.strictMode })}
            title="Strict Mode: must fix typos before continuing"
          >
            <ShieldAlert size={14} />
            Strict
          </button>
          <button
            type="button"
            className={`icon-chip ${options.showKeyboard ? 'active' : ''}`}
            onClick={() => onUpdateOptions({ showKeyboard: !options.showKeyboard })}
          >
            <Keyboard size={14} />
            Keys
          </button>
        </div>
      </section>

      {/* Live HUD */}
      <section className="hud-grid">
        <div className="hud-tile">
          <span className="hud-label">Net WPM</span>
          <span className="hud-value" style={{ color: 'var(--accent-2)' }}>
            {liveWpm}
          </span>
        </div>
        <div className="hud-tile">
          <span className="hud-label">Accuracy</span>
          <span
            className="hud-value"
            style={{ color: liveAccuracy >= 94 ? 'var(--good)' : 'var(--warn)' }}
          >
            {liveAccuracy}%
          </span>
        </div>
        <div className="hud-tile">
          <span className="hud-label">Combo Streak</span>
          <span className="hud-value" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Flame size={20} style={{ color: combo >= 20 ? 'var(--warn)' : 'var(--text-muted)' }} />
            {combo}
            <span style={{ fontSize: '0.85rem', color: 'var(--accent)' }}>x{multiplier}</span>
          </span>
        </div>
        <div className="hud-tile">
          <span className="hud-label">Score</span>
          <span className="hud-value">{score.toLocaleString()}</span>
        </div>
        <div className="hud-tile">
          <span className="hud-label">Line / Time</span>
          <span className="hud-value" style={{ fontSize: '1.25rem' }}>
            {lineIndex + 1}/{normalizedLines.length}{' '}
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              · {formatTime(elapsedSec)}
            </span>
          </span>
        </div>
      </section>

      {/* Bot Race Progress Lanes */}
      {mode === 'race' && (
        <section className="glass-panel race-panel">
          <div className="race-lane">
            <span style={{ fontWeight: 700 }}>🎤 You ({liveWpm} WPM)</span>
            <div className="race-track-bar">
              <div
                className="race-track-fill"
                style={{
                  width: `${userProgressPct}%`,
                  background: `linear-gradient(90deg, ${song.accent}, ${song.accentSecondary})`,
                }}
              />
            </div>
            <span style={{ textAlign: 'right', fontWeight: 700 }}>
              {Math.round(userProgressPct)}%
            </span>
          </div>

          <div className="race-lane">
            <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>
              {activeBot.avatar} {activeBot.name} ({activeBot.wpm} WPM)
            </span>
            <div className="race-track-bar">
              <div
                className="race-track-fill"
                style={{
                  width: `${botProgressPct}%`,
                  background: activeBot.color,
                }}
              />
            </div>
            <span style={{ textAlign: 'right', color: 'var(--text-secondary)' }}>
              {Math.round(botProgressPct)}%
            </span>
          </div>
        </section>
      )}

      {/* Main Typing Stage */}
      <section
        className={`glass-panel typing-stage ${isFocused ? 'focused' : ''}`}
        onClick={() => inputRef.current?.focus()}
      >
        <input
          ref={inputRef}
          type="text"
          className="hidden-typer-input"
          aria-label="Type song lyrics here"
          value={typed}
          autoFocus
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onPaste={(e) => e.preventDefault()}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
        />

        {!isFocused && (
          <div className="blur-overlay" onClick={() => inputRef.current?.focus()}>
            <Play size={28} />
            <strong>Click here or press any key to resume typing</strong>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Audio &amp; timer stay ready
            </span>
          </div>
        )}

        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${userProgressPct}%` }} />
        </div>

        <div className="lyrics-window">
          <div className="lyric-prev">{prevLine || '♪ Ready on the first keystroke...'}</div>

          <div className="lyric-active" aria-live="polite">
            {lineEval.chars.map((c, idx) => {
              const isCaret = idx === typed.length;
              const isEndCaret =
                idx === lineEval.chars.length - 1 && typed.length >= lineEval.chars.length;
              const classes = ['char-cell', `char-${c.status}`];
              if (isCaret) classes.push('char-caret');
              if (isEndCaret) classes.push('char-caret-end');
              const displayChar = c.status === 'extra' ? c.typed : c.expected;
              return (
                <span key={idx} className={classes.join(' ')}>
                  {displayChar === ' ' ? '\u00A0' : displayChar}
                </span>
              );
            })}
          </div>

          <div className="lyric-next">
            {nextLine ? `Next: ${nextLine}` : 'Final line — finish strong!'}
          </div>
        </div>

        <div className="stage-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <span>
              <Gauge size={14} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
              Raw: <strong>{liveRawWpm} WPM</strong>
            </span>
            {!started && (
              <span style={{ color: 'var(--accent-2)', fontWeight: 600 }}>
                Start typing the highlighted lyric to begin the track
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span>
              <span className="kbd-hint">Esc</span> Restart
            </span>
            <span>
              <span className="kbd-hint">Tab</span> + <span className="kbd-hint">Enter</span> Quick
              Reset
            </span>
            {!options.strictMode && (
              <span>
                <span className="kbd-hint">Enter</span> Skip line if complete with typos
              </span>
            )}
          </div>
        </div>
      </section>

      {options.showKeyboard && (
        <LiveKeyboard expectedChar={expectedNextChar} lastKeyHit={lastKeyHit} />
      )}
    </div>
  );
}
