import { ArrowRight, ListMusic, RotateCcw, Trophy } from 'lucide-react';
import type { RunResult } from '../types';
import { formatTime, getWeakestKeys } from '../utils/typingEngine';

interface ResultsViewProps {
  result: RunResult;
  isNewBest: boolean;
  onReplay: () => void;
  onNextSong: () => void;
  onOpenSongs: () => void;
}

export function ResultsView({
  result,
  isNewBest,
  onReplay,
  onNextSong,
  onOpenSongs,
}: ResultsViewProps) {
  const weakestKeys = getWeakestKeys(result.weakKeys, 6);

  // Build SVG WPM chart coordinates
  const samples =
    result.samples.length >= 2
      ? result.samples
      : [
          { sec: 0, wpm: result.wpm, rawWpm: result.rawWpm, errors: 0 },
          { sec: Math.max(1, Math.round(result.elapsedSec)), wpm: result.wpm, rawWpm: result.rawWpm, errors: 0 },
        ];

  const width = 620;
  const height = 180;
  const padX = 28;
  const padY = 20;
  const maxWpm = Math.max(40, ...samples.map((s) => Math.max(s.wpm, s.rawWpm))) * 1.12;
  const minSec = samples[0].sec;
  const maxSec = Math.max(minSec + 1, samples[samples.length - 1].sec);

  const toX = (sec: number) =>
    padX + ((sec - minSec) / (maxSec - minSec)) * (width - padX * 2);
  const toY = (wpm: number) =>
    height - padY - (wpm / maxWpm) * (height - padY * 2);

  const netPoints = samples.map((s) => `${toX(s.sec)},${toY(s.wpm)}`).join(' ');
  const rawPoints = samples.map((s) => `${toX(s.sec)},${toY(s.rawWpm)}`).join(' ');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <section className="glass-panel" style={{ padding: '22px 26px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <span className="hero-kicker" style={{ margin: 0 }}>
                Track Complete · {result.mode.toUpperCase()} MODE
              </span>
              {isNewBest && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    background: 'rgba(34, 197, 94, 0.18)',
                    color: '#4ade80',
                    padding: '3px 10px',
                    borderRadius: '999px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                  }}
                >
                  <Trophy size={13} /> New Personal Best!
                </span>
              )}
              {result.opponentName && (
                <span
                  style={{
                    padding: '3px 10px',
                    borderRadius: '999px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    background: result.raceWon
                      ? 'rgba(34, 197, 94, 0.18)'
                      : 'rgba(239, 68, 68, 0.18)',
                    color: result.raceWon ? '#4ade80' : '#f87171',
                  }}
                >
                  {result.raceWon
                    ? `Beat ${result.opponentName}!`
                    : `${result.opponentName} finished first`}
                </span>
              )}
            </div>
            <h1 className="hero-title" style={{ marginTop: '6px', marginBottom: '4px' }}>
              {result.songTitle}
            </h1>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              {result.artist} · Completed in {formatTime(result.elapsedSec)} ({result.elapsedSec}s)
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button type="button" className="btn-primary" onClick={onReplay}>
              <RotateCcw size={16} />
              Play Again
            </button>
            <button type="button" className="btn-secondary" onClick={onNextSong}>
              Next Track
              <ArrowRight size={16} />
            </button>
            <button type="button" className="btn-secondary" onClick={onOpenSongs}>
              <ListMusic size={16} />
              All Songs
            </button>
          </div>
        </div>
      </section>

      <div className="results-grid">
        <div className="glass-panel grade-card">
          <span className="hud-label">Performance Grade</span>
          <div className="grade-letter">{result.grade}</div>
          <span style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            Score: <strong>{result.score.toLocaleString()}</strong>
          </span>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Max Combo: {result.maxCombo} chars
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div className="hud-grid" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
            <div className="hud-tile">
              <span className="hud-label">Net WPM</span>
              <span className="hud-value" style={{ color: 'var(--accent-2)' }}>
                {result.wpm}
              </span>
            </div>
            <div className="hud-tile">
              <span className="hud-label">Raw WPM</span>
              <span className="hud-value">{result.rawWpm}</span>
            </div>
            <div className="hud-tile">
              <span className="hud-label">Accuracy</span>
              <span
                className="hud-value"
                style={{ color: result.accuracy >= 94 ? 'var(--good)' : 'var(--warn)' }}
              >
                {result.accuracy}%
              </span>
            </div>
            <div className="hud-tile">
              <span className="hud-label">Characters</span>
              <span className="hud-value" style={{ fontSize: '1.15rem' }}>
                <span style={{ color: 'var(--good)' }}>{result.correctChars}</span>/
                <span style={{ color: 'var(--error)' }}>{result.incorrectChars}</span>/
                <span style={{ color: 'var(--warn)' }}>{result.extraChars}</span>
              </span>
            </div>
          </div>

          <div className="glass-panel chart-card">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '10px',
              }}
            >
              <span className="hud-label">WPM Pace Over Time</span>
              <div style={{ display: 'flex', gap: '14px', fontSize: '0.78rem' }}>
                <span style={{ color: 'var(--accent-2)', fontWeight: 700 }}>● Net WPM</span>
                <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>-- Raw WPM</span>
              </div>
            </div>

            <svg
              viewBox={`0 0 ${width} ${height}`}
              style={{ width: '100%', height: '180px', display: 'block' }}
              role="img"
              aria-label="WPM over time chart"
            >
              {[0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = height - padY - ratio * (height - padY * 2);
                const labelVal = Math.round(maxWpm * ratio);
                return (
                  <g key={ratio}>
                    <line
                      x1={padX}
                      y1={y}
                      x2={width - padX}
                      y2={y}
                      stroke="rgba(255,255,255,0.08)"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={4}
                      y={y + 4}
                      fill="currentColor"
                      opacity="0.45"
                      fontSize="10"
                    >
                      {labelVal}
                    </text>
                  </g>
                );
              })}

              <polyline
                fill="none"
                stroke="var(--text-muted)"
                strokeWidth="2"
                strokeDasharray="5 5"
                points={rawPoints}
              />
              <polyline
                fill="none"
                stroke="var(--accent-2)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={netPoints}
              />

              {samples.map((s, idx) => (
                <circle
                  key={idx}
                  cx={toX(s.sec)}
                  cy={toY(s.wpm)}
                  r="3.5"
                  fill="var(--accent)"
                />
              ))}
            </svg>
          </div>
        </div>
      </div>

      {/* Key Accuracy Breakdown */}
      <section className="glass-panel" style={{ padding: '18px 22px' }}>
        <span className="hud-label">Keys To Practice</span>
        {weakestKeys.length === 0 ? (
          <p style={{ margin: '10px 0 0', color: 'var(--good)', fontWeight: 600 }}>
            Zero missed keys this run — spotless execution!
          </p>
        ) : (
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '12px' }}>
            {weakestKeys.map((item) => (
              <div
                key={item.key}
                style={{
                  padding: '10px 14px',
                  borderRadius: '12px',
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                }}
              >
                <span className="kbd-hint" style={{ fontSize: '0.9rem', padding: '4px 10px' }}>
                  {item.key}
                </span>
                <div style={{ fontSize: '0.8rem' }}>
                  <div style={{ color: 'var(--error)', fontWeight: 700 }}>
                    {item.misses} {item.misses === 1 ? 'miss' : 'misses'}
                  </div>
                  <div style={{ color: 'var(--text-muted)' }}>{item.errorRate}% error rate</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
