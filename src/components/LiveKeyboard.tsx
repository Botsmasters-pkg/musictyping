interface LiveKeyboardProps {
  expectedChar: string | null;
  lastKeyHit: { key: string; ok: boolean; seq: number } | null;
}

const ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', "'"],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '?'],
];

export function LiveKeyboard({ expectedChar, lastKeyHit }: LiveKeyboardProps) {
  const expectedLower = expectedChar?.toLowerCase() ?? null;
  const lastLower = lastKeyHit?.key.toLowerCase() ?? null;

  const getKeyClass = (key: string) => {
    const classes = ['kb-key'];
    if (key === ' ') classes.push('kb-space');
    if (expectedLower === key) classes.push('kb-expected');
    if (lastLower === key && lastKeyHit) {
      classes.push(lastKeyHit.ok ? 'kb-hit' : 'kb-miss');
    }
    return classes.join(' ');
  };

  return (
    <div className="glass-panel keyboard-wrap" aria-label="On-screen keyboard guide">
      {ROWS.map((row, idx) => (
        <div key={idx} className="kb-row">
          {row.map((key) => (
            <div key={key} className={getKeyClass(key)}>
              {key.toUpperCase()}
            </div>
          ))}
        </div>
      ))}
      <div className="kb-row">
        <div className={getKeyClass(' ')}>SPACE</div>
      </div>
    </div>
  );
}
