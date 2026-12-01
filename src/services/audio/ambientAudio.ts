/**
 * Procedural Web Audio API soundscape generator (Zero external audio assets).
 * Synthesizes a soothing mountain brook / waterfall + optional gentle rainfall.
 */

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private streamGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private isInitialized = false;
  private isEnabled = false;
  private isRaining = false;
  private volume = 0.7;

  private init(): void {
    if (this.isInitialized || typeof window === 'undefined') return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    this.ctx = ctx;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.connect(ctx.destination);
    this.masterGain = masterGain;

    // Shared 4-second looping pink-ish noise buffer
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 4;
    const noiseBuffer = ctx.createBuffer(2, length, sampleRate);

    for (let ch = 0; ch < 2; ch += 1) {
      const data = noiseBuffer.getChannelData(ch);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;

      for (let i = 0; i < length; i += 1) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
        b6 = white * 0.115926;
      }
    }

    // --- Layer 1: Babbling stream & soft waterfall ---
    const streamSource = ctx.createBufferSource();
    streamSource.buffer = noiseBuffer;
    streamSource.loop = true;

    const streamBand = ctx.createBiquadFilter();
    streamBand.type = 'bandpass';
    streamBand.frequency.setValueAtTime(540, ctx.currentTime);
    streamBand.Q.setValueAtTime(0.85, ctx.currentTime);

    const streamWarmth = ctx.createBiquadFilter();
    streamWarmth.type = 'lowpass';
    streamWarmth.frequency.setValueAtTime(1450, ctx.currentTime);

    // Gentle LFO breathing on the stream filter
    const streamLfo = ctx.createOscillator();
    streamLfo.type = 'sine';
    streamLfo.frequency.setValueAtTime(0.22, ctx.currentTime);
    const streamLfoGain = ctx.createGain();
    streamLfoGain.gain.setValueAtTime(150, ctx.currentTime);
    streamLfo.connect(streamLfoGain);
    streamLfoGain.connect(streamBand.frequency);

    const streamGain = ctx.createGain();
    streamGain.gain.setValueAtTime(0.42, ctx.currentTime);
    this.streamGain = streamGain;

    streamSource.connect(streamBand);
    streamBand.connect(streamWarmth);
    streamWarmth.connect(streamGain);
    streamGain.connect(masterGain);

    // --- Layer 2: Soft rainfall texture ---
    const rainSource = ctx.createBufferSource();
    rainSource.buffer = noiseBuffer;
    rainSource.loop = true;
    rainSource.playbackRate.setValueAtTime(1.18, ctx.currentTime);

    const rainHigh = ctx.createBiquadFilter();
    rainHigh.type = 'highpass';
    rainHigh.frequency.setValueAtTime(950, ctx.currentTime);

    const rainLow = ctx.createBiquadFilter();
    rainLow.type = 'lowpass';
    rainLow.frequency.setValueAtTime(4200, ctx.currentTime);

    const rainGain = ctx.createGain();
    rainGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    this.rainGain = rainGain;

    rainSource.connect(rainHigh);
    rainHigh.connect(rainLow);
    rainLow.connect(rainGain);
    rainGain.connect(masterGain);

    streamSource.start();
    streamLfo.start();
    rainSource.start();

    this.isInitialized = true;
  }

  public setEnabled(enabled: boolean): void {
    this.isEnabled = enabled;
    if (enabled) {
      this.init();
    }
    if (!this.ctx || !this.masterGain) return;

    if (enabled && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(
      enabled ? 0.55 * this.volume : 0.0001,
      now + 0.6,
    );

    this.syncRainGain();
  }

  public setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
    if (!this.ctx || !this.masterGain || !this.isEnabled) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(
      Math.max(0.0001, 0.55 * this.volume),
      now + 0.25,
    );
  }

  public setRaining(raining: boolean): void {
    this.isRaining = raining;
    this.syncRainGain();
  }

  private syncRainGain(): void {
    if (!this.ctx || !this.rainGain || !this.streamGain) return;
    const now = this.ctx.currentTime;
    const rainTarget = this.isEnabled && this.isRaining ? 0.44 : 0.0001;
    const streamTarget = this.isRaining ? 0.32 : 0.45;

    this.rainGain.gain.cancelScheduledValues(now);
    this.rainGain.gain.setValueAtTime(this.rainGain.gain.value, now);
    this.rainGain.gain.linearRampToValueAtTime(rainTarget, now + 0.8);

    this.streamGain.gain.cancelScheduledValues(now);
    this.streamGain.gain.setValueAtTime(this.streamGain.gain.value, now);
    this.streamGain.gain.linearRampToValueAtTime(streamTarget, now + 0.8);
  }
}

export const ambientAudio = new AmbientAudioEngine();
