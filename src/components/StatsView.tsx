import { Award, Trash2, Trophy } from 'lucide-react';
import type { RunResult } from '../types';
import { computeAchievements } from '../utils/storage';
import { formatTime } from '../utils/typingEngine';

interface StatsViewProps {
  results: RunResult[];
  customSongsCount: number;
  onClearHistory: () => void;
}

export function StatsView({ results, customSongsCount, onClearHistory }: StatsViewProps) {
  const totalRuns = results.length;
  const bestWpm = results.reduce((max, r) => Math.max(max, r.wpm), 0);
  const avgWpm =
    totalRuns > 0 ? Math.round(results.reduce((sum, r) => sum + r.wpm, 0) / totalRuns) : 0;
  const avgAcc =
    totalRuns > 0
      ? Math.round((results.reduce((sum, r) => sum + r.accuracy, 0) / totalRuns) * 10) / 10
      : 0;

  const achievements = computeAchievements(results, customSongsCount);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <section className="glass-panel hero-banner">
        <div>
          <div className="hero-kicker">
            <Trophy size={14} />
            Career Stats &amp; Ranks
          </div>
          <h1 className="hero-title">Your Typing Discography</h1>
          <p className="hero-desc">
            Track your WPM progression, song high scores, and unlock studio achievements.
          </p>
        </div>

        {totalRuns > 0 && (
          <button type="button" className="btn-secondary" onClick={onClearHistory}>
            <Trash2 size={15} />
            Clear History
          </button>
        )}
      </section>

      <section className="hud-grid" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
        <div className="hud-tile">
          <span className="hud-label">Tracks Completed</span>
          <span className="hud-value">{totalRuns}</span>
        </div>
        <div className="hud-tile">
          <span className="hud-label">Best WPM</span>
          <span className="hud-value" style={{ color: 'var(--accent-2)' }}>
            {bestWpm}
          </span>
        </div>
        <div className="hud-tile">
          <span className="hud-label">Average WPM</span>
          <span className="hud-value">{avgWpm}</span>
        </div>
        <div className="hud-tile">
          <span className="hud-label">Average Accuracy</span>
          <span className="hud-value" style={{ color: 'var(--good)' }}>
            {avgAcc}%
          </span>
        </div>
      </section>

      <section className="glass-panel" style={{ padding: '20px 22px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <Award size={18} style={{ color: 'var(--accent-2)' }} />
          <h2 style={{ margin: 0, fontSize: '1.05rem' }}>
            Studio Achievements ({achievements.filter((a) => a.unlocked).length}/
            {achievements.length})
          </h2>
        </div>

        <div className="badge-grid">
          {achievements.map((a) => (
            <div key={a.id} className={`achievement-card ${a.unlocked ? '' : 'locked'}`}>
              <div style={{ fontSize: '1.7rem' }}>{a.icon}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{a.title}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  {a.description}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="glass-panel" style={{ padding: '20px 22px' }}>
        <h2 style={{ margin: '0 0 14px', fontSize: '1.05rem' }}>Recent Sessions</h2>
        {results.length === 0 ? (
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
            No completed tracks yet. Pick a song and hit your first high score!
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
              <thead>
                <tr
                  style={{
                    textAlign: 'left',
                    color: 'var(--text-muted)',
                    borderBottom: '1px solid var(--border-subtle)',
                  }}
                >
                  <th style={{ padding: '8px 10px' }}>Song</th>
                  <th style={{ padding: '8px 10px' }}>Mode</th>
                  <th style={{ padding: '8px 10px' }}>WPM</th>
                  <th style={{ padding: '8px 10px' }}>Accuracy</th>
                  <th style={{ padding: '8px 10px' }}>Grade</th>
                  <th style={{ padding: '8px 10px' }}>Time</th>
                </tr>
              </thead>
              <tbody>
                {results.slice(0, 20).map((r) => (
                  <tr
                    key={r.id}
                    style={{ borderBottom: '1px solid var(--border-subtle)' }}
                  >
                    <td style={{ padding: '10px', fontWeight: 600 }}>
                      {r.songTitle}{' '}
                      <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>
                        · {r.artist}
                      </span>
                    </td>
                    <td style={{ padding: '10px', textTransform: 'capitalize' }}>{r.mode}</td>
                    <td style={{ padding: '10px', fontWeight: 700, color: 'var(--accent-2)' }}>
                      {r.wpm}
                    </td>
                    <td style={{ padding: '10px' }}>{r.accuracy}%</td>
                    <td style={{ padding: '10px', fontWeight: 800 }}>{r.grade}</td>
                    <td style={{ padding: '10px', color: 'var(--text-secondary)' }}>
                      {formatTime(r.elapsedSec)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
