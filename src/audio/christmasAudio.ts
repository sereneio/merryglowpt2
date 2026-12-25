/**
 * Procedural Web Audio API Christmas cathedral ambience engine:
 * - Warm ethereal choir pad (slow sacred chord progression)
 * - Soft distant church bells
 * - Gentle winter wind/snowfall bed that quiets when entering the church
 * Zero external audio files required.
 */

const CHORD_PROGRESSION = [
  [261.63, 329.63, 392.0, 493.88], // Cmaj7
  [220.0, 261.63, 329.63, 392.0], // Am7
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [196.0, 246.94, 293.66, 392.0], // G
  [261.63, 329.63, 392.0, 523.25], // C
  [293.66, 349.23, 440.0, 523.25], // Dm7
  [196.0, 261.63, 329.63, 392.0], // C/G
  [196.0, 246.94, 293.66, 349.23], // G7
];

const BELL_MELODY = [523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 392.0];

export class ChristmasAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private padGain: GainNode | null = null;
  private bellTimer: number | null = null;
  private chordTimer: number | null = null;
  private activeOscs: OscillatorNode[] = [];
  private isPlaying = false;
  private chordIndex = 0;
  private bellIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);

      this.padGain = this.ctx.createGain();
      this.padGain.gain.value = 0.14;
      const padFilter = this.ctx.createBiquadFilter();
      padFilter.type = 'lowpass';
      padFilter.frequency.value = 920;
      padFilter.Q.value = 0.6;
      this.padGain.connect(padFilter);
      padFilter.connect(this.masterGain);

      this.windGain = this.ctx.createGain();
      this.windGain.gain.value = 0.055;
      this.setupWindNoise(this.windGain);
      this.windGain.connect(this.masterGain);
    }
    return this.ctx;
  }

  private setupWindNoise(destination: GainNode): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 2.4;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 420;
    filter.Q.value = 0.8;

    source.connect(filter);
    filter.connect(destination);
    source.start();
  }

  private playChord(): void {
    const ctx = this.ctx;
    if (!ctx || !this.padGain || !this.isPlaying) return;

    const freqs = CHORD_PROGRESSION[this.chordIndex % CHORD_PROGRESSION.length];
    this.chordIndex++;
    const now = ctx.currentTime;
    const duration = 6.2;

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const noteGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.value = f * (idx === 0 ? 0.5 : 1);
      osc2.type = 'triangle';
      osc2.frequency.value = f * 1.003;

      const osc2Gain = ctx.createGain();
      osc2Gain.gain.value = 0.16;

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.exponentialRampToValueAtTime(0.24 / freqs.length, now + 1.8);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(noteGain);
      osc2.connect(osc2Gain);
      osc2Gain.connect(noteGain);
      noteGain.connect(this.padGain!);

      osc.start(now);
      osc2.start(now);
      osc.stop(now + duration + 0.1);
      osc2.stop(now + duration + 0.1);

      this.activeOscs.push(osc, osc2);
    });

    if (this.activeOscs.length > 24) {
      this.activeOscs = this.activeOscs.slice(-16);
    }
  }

  private playBell(): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || !this.isPlaying) return;

    const freq = BELL_MELODY[this.bellIndex % BELL_MELODY.length];
    this.bellIndex++;
    const now = ctx.currentTime;

    const partials = [
      { ratio: 1, gain: 0.055, decay: 4.5 },
      { ratio: 2.0, gain: 0.025, decay: 3.1 },
      { ratio: 2.76, gain: 0.015, decay: 2.0 },
    ];

    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq * p.ratio;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(p.gain, now + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now);
      osc.stop(now + p.decay + 0.1);
    });
  }

  public start(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    if (this.isPlaying) return;
    this.isPlaying = true;

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.62, now + 1.6);

    this.playChord();
    this.playBell();

    this.chordTimer = window.setInterval(() => this.playChord(), 5400);
    this.bellTimer = window.setInterval(() => this.playBell(), 4200);
  }

  public stop(): void {
    if (!this.ctx || !this.masterGain) return;
    this.isPlaying = false;
    if (this.chordTimer !== null) {
      window.clearInterval(this.chordTimer);
      this.chordTimer = null;
    }
    if (this.bellTimer !== null) {
      window.clearInterval(this.bellTimer);
      this.bellTimer = null;
    }
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
  }

  /** Softly transitions wind ambience down as visitor enters the cathedral */
  public updateProgress(progress: number): void {
    if (!this.ctx || !this.windGain || !this.padGain || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    const inside = THREE_SMOOTH(0.24, 0.42, progress);
    const windLevel = 0.06 * (1 - inside * 0.85);
    const padLevel = 0.11 + inside * 0.11;
    this.windGain.gain.setTargetAtTime(windLevel, now, 0.35);
    this.padGain.gain.setTargetAtTime(padLevel, now, 0.35);
  }

  public dispose(): void {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

function THREE_SMOOTH(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}
