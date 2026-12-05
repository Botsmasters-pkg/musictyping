# LyricsTyping Studio

A music-themed rhythm typing web application built with React, TypeScript, Vite, and the Web Audio API.

## Features

- **3 Game Modes**:
  - **Lyric Flow**: Synthesized genre-matched backing beat synced to the track's BPM with a live equalizer visualizer.
  - **Speed Run**: Distraction-free Monkeytype-style sprint through song verses.
  - **Bot Race**: Race live against AI opponents (42–118 WPM) or your own Personal Best Ghost.
- **10 Built-in Tracks + Custom Studio**:
  - Genres include Synthwave, Lo-Fi, Pop, Bollywood (Hinglish), Hip-Hop, Rock, and Acoustic classics.
  - Import plain text lyrics or timestamped `.lrc` files, and optionally attach local `.mp3`/`.wav` audio files.
- **Real-Time Typing Engine & Audio**:
  - Live Net WPM, Raw WPM, Accuracy %, Combo streak & score multiplier (`x1`–`x4`).
  - Toggleable **Punctuation**, **Capitalization**, **Strict Mode**, and an interactive **On-Screen Keyboard Guide**.
  - 4 synthesized keystroke sound profiles (`Thock`, `Clicky`, `Typewriter`, `Synth Keys`) + 5 studio themes (`Midnight Studio`, `Neon Synth`, `Lo-Fi Paper`, `Emerald Terminal`, `Sunset Vinyl`).
- **Post-Run Analytics & Local Career Stats**:
  - Performance grade (`S+` to `D`), SVG WPM-over-time chart, weakest-keys breakdown, achievements, and session history saved in `localStorage`.

## Run Locally

```bash
npm install
npm run dev
```

## Test & Build

```bash
npm test
npm run build
```
