import type { Genre, KeySound, Song } from '../types';

class AudioEngine {
  private ctx: AudioContext | null = null;
  private beatTimer: number | null = null;
  private step = 0;
  private isPlayingBeat = false;
  private musicEnabled = true;
  private musicVolume = 0.35;
  private sfxVolume = 0.55;
  private currentGenre: Genre = 'Electronic';
  private lastBeatTime = 0;
  private beatListeners = new Set<(pulse: number, step: number) => void>();

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public subscribeBeat(listener: (pulse: number, step: number) => void): () => void {
    this.beatListeners.add(listener);
    return () => {
      this.beatListeners.delete(listener);
    };
  }

  public setMusicConfig(enabled: boolean, volume: number): void {
    this.musicEnabled = enabled;
    this.musicVolume = Math.max(0, Math.min(1, volume));
    if (!enabled) {
      this.stopBeat();
    }
  }

  public setSfxVolume(volume: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, volume));
  }

  public startBeat(song: Song): void {
    this.stopBeat();
    if (!this.musicEnabled || song.audioUrl) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.currentGenre = song.genre;
    this.step = 0;
    this.isPlayingBeat = true;
    const sixteenthMs = (60 / Math.max(60, song.bpm) / 4) * 1000;

    const tick = () => {
      if (!this.isPlayingBeat || !this.musicEnabled) return;
      this.triggerStep(this.step);
      const isDownbeat = this.step % 4 === 0;
      const pulse = this.step % 16 === 0 ? 1 : isDownbeat ? 0.72 : 0.32;
      this.lastBeatTime = performance.now();
      this.beatListeners.forEach((fn) => fn(pulse, this.step));
      this.step = (this.step + 1) % 32;
    };

    tick();
    this.beatTimer = window.setInterval(tick, sixteenthMs);
  }

  public stopBeat(): void {
    this.isPlayingBeat = false;
    if (this.beatTimer !== null) {
      window.clearInterval(this.beatTimer);
      this.beatTimer = null;
    }
  }

  public getLastBeatAgeMs(): number {
    return performance.now() - this.lastBeatTime;
  }

  private triggerStep(step: number): void {
    const ctx = this.ctx;
    if (!ctx || this.musicVolume <= 0.01) return;
    const now = ctx.currentTime;
    const vol = this.musicVolume * 0.45;

    // Kick pattern
    const kickSteps =
      this.currentGenre === 'Hip-Hop'
        ? [0, 6, 10, 16, 22, 26]
        : this.currentGenre === 'Classic'
          ? [0, 7, 16, 23]
          : [0, 4, 8, 12, 16, 20, 24, 28];

    if (kickSteps.includes(step)) {
      this.playKick(ctx, now, vol * 0.9);
    }

    // Snare / rimshot on 4 & 12
    if (step % 16 === 4 || step % 16 === 12) {
      this.playSnare(ctx, now, vol * (this.currentGenre === 'Classic' ? 0.35 : 0.55));
    }

    // Crisp hi-hat
    if (step % 2 === 0 || (this.currentGenre === 'Hip-Hop' && step % 4 === 3)) {
      this.playHat(ctx, now, vol * (step % 4 === 2 ? 0.28 : 0.14));
    }

    // Chord & bass progression (Am - F - C - G style in Hz)
    const bassFreqs = [110, 87.31, 130.81, 98.0]; // A2, F2, C3, G2
    const chordIdx = Math.floor(step / 8) % bassFreqs.length;
    const root = bassFreqs[chordIdx];

    if (step % 8 === 0) {
      // Warm pad chord
      this.playPadChord(ctx, now, [root * 2, root * 2.5, root * 3], vol * 0.24);
    }

    if (step % 4 === 0 || (this.currentGenre === 'Electronic' && step % 2 === 0)) {
      this.playBass(ctx, now, root, vol * 0.32);
    }

    // Gentle arpeggio sparkle
    if (this.currentGenre !== 'Rock' && (step % 4 === 2 || step % 8 === 5)) {
      const ratios = [2, 2.5, 3, 4];
      const freq = root * ratios[(step + chordIdx) % ratios.length];
      this.playPluck(ctx, now, freq, vol * 0.2);
    }
  }

  private playKick(ctx: AudioContext, time: number, gainVal: number): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(135, time);
    osc.frequency.exponentialRampToValueAtTime(38, time + 0.12);
    gain.gain.setValueAtTime(gainVal, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.16);
    osc.connect(gain).connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.17);
  }

  private playSnare(ctx: AudioContext, time: number, gainVal: number): void {
    const bufferSize = Math.floor(ctx.sampleRate * 0.11);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainVal, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.11);

    noise.connect(filter).connect(gain).connect(ctx.destination);
    noise.start(time);
  }

  private playHat(ctx: AudioContext, time: number, gainVal: number): void {
    const bufferSize = Math.floor(ctx.sampleRate * 0.04);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 6500;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainVal, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);

    noise.connect(filter).connect(gain).connect(ctx.destination);
    noise.start(time);
  }

  private playBass(ctx: AudioContext, time: number, freq: number, gainVal: number): void {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = this.currentGenre === 'Rock' ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, time);
    gain.gain.setValueAtTime(gainVal, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);
    osc.connect(filter).connect(gain).connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.24);
  }

  private playPadChord(ctx: AudioContext, time: number, freqs: number[], gainVal: number): void {
    freqs.forEach((f) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, time);
      filter.type = 'lowpass';
      filter.frequency.value = 950;
      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(gainVal / freqs.length, time + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.95);
      osc.connect(filter).connect(gain).connect(ctx.destination);
      osc.start(time);
      osc.stop(time + 1.0);
    });
  }

  private playPluck(ctx: AudioContext, time: number, freq: number, gainVal: number): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(gainVal, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);
    osc.connect(gain).connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.19);
  }

  public playKeySound(profile: KeySound, isError = false): void {
    if (profile === 'off' || this.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const vol = this.sfxVolume * 0.35;

    if (isError) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.08);
      gain.gain.setValueAtTime(vol * 0.7, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
      return;
    }

    if (profile === 'synth') {
      const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
      const freq = scale[Math.floor(Math.random() * scale.length)];
      this.playPluck(ctx, now, freq, vol * 0.65);
      return;
    }

    // Mechanical / Thock / Typewriter percussive click
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const jitter = 0.94 + Math.random() * 0.12;

    if (profile === 'thock') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220 * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(70, now + 0.045);
      gain.gain.setValueAtTime(vol * 1.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    } else if (profile === 'typewriter') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(980 * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.03);
      gain.gain.setValueAtTime(vol * 0.45, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    } else {
      // mechanical click
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(620 * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(150, now + 0.032);
      gain.gain.setValueAtTime(vol * 0.75, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);
    }

    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  public playLineComplete(): void {
    if (this.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const vol = this.sfxVolume * 0.18;
    [523.25, 659.25].forEach((f, idx) => {
      this.playPluck(ctx, now + idx * 0.055, f, vol);
    });
  }

  public playFinishFanfare(): void {
    if (this.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const vol = this.sfxVolume * 0.24;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this.playPluck(ctx, now + idx * 0.08, f, vol);
    });
  }
}

export const audioEngine = new AudioEngine();
