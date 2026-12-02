import type { CameraPresetId, IslandSlotId, SmallIslandThemeId } from '@/types/world';
import type { AirshipFlightState } from '@/features/airship/types';
import { isLobbyDock } from '@/features/airship/registry';

export type MusicThemeId = 'overview' | 'lobby' | SmallIslandThemeId;

export interface MusicTrackMeta {
  id: MusicThemeId;
  title: string;
  instrumentLabel: string;
  /** Future hook: drop in real mp3/ogg URLs without altering caller API. */
  audioUrl?: string;
}

export const MUSIC_TRACKS: Record<MusicThemeId, MusicTrackMeta> = {
  overview: {
    id: 'overview',
    title: 'Khúc Mây Trời',
    instrumentLabel: 'Warm Pad & Chuông gió',
  },
  lobby: {
    id: 'lobby',
    title: 'Hộp Nhạc Đêm Đông',
    instrumentLabel: 'Celesta & Nền Tuyết Ấm',
  },
  japanese: {
    id: 'japanese',
    title: 'Gió Rừng Tre',
    instrumentLabel: 'Đàn Koto & Sáo trúc',
  },
  roman: {
    id: 'roman',
    title: 'Đàn Hạc Địa Trung Hải',
    instrumentLabel: 'Lyre & Dây đàn cổ điển',
  },
  hobbit: {
    id: 'hobbit',
    title: 'Khúc Đồng Quê Đồi Xanh',
    instrumentLabel: 'Sáo gỗ & Đàn Lute',
  },
  meadow: {
    id: 'meadow',
    title: 'Trà Chiều Bình Yên',
    instrumentLabel: 'Lo-fi Piano & Kalimba',
  },
};

interface ThemeSynthProfile {
  tempoMs: number;
  padChords: number[][];
  melodyNotes: number[];
  melodyWave: OscillatorType;
  subWave: OscillatorType;
  filterHz: number;
  attack: number;
  release: number;
  melodyGain: number;
  padGain: number;
  pluckChance: number;
}

const PROFILES: Record<MusicThemeId, ThemeSynthProfile> = {
  overview: {
    tempoMs: 1150,
    padChords: [
      [130.81, 196.0, 246.94],
      [146.83, 220.0, 293.66],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
    ],
    melodyNotes: [523.25, 587.33, 659.25, 783.99, 987.77, 1046.5],
    melodyWave: 'sine',
    subWave: 'triangle',
    filterHz: 1500,
    attack: 0.08,
    release: 2.1,
    melodyGain: 0.14,
    padGain: 0.13,
    pluckChance: 0.68,
  },
  lobby: {
    tempoMs: 760,
    padChords: [
      [174.61, 220.0, 261.63],
      [130.81, 196.0, 261.63],
      [146.83, 220.0, 261.63],
      [196.0, 246.94, 293.66],
    ],
    melodyNotes: [523.25, 659.25, 698.46, 783.99, 880.0, 1046.5, 1174.66],
    melodyWave: 'sine',
    subWave: 'sine',
    filterHz: 2100,
    attack: 0.015,
    release: 1.75,
    melodyGain: 0.15,
    padGain: 0.12,
    pluckChance: 0.78,
  },
  japanese: {
    // Yo / Hirajoshi pentatonic inspired (D, E, G, A, B, D5, E5)
    tempoMs: 840,
    padChords: [
      [146.83, 220.0, 293.66],
      [164.81, 220.0, 246.94],
      [196.0, 246.94, 293.66],
      [146.83, 196.0, 220.0],
    ],
    melodyNotes: [293.66, 329.63, 392.0, 440.0, 493.88, 587.33, 659.25],
    melodyWave: 'triangle',
    subWave: 'sine',
    filterHz: 1650,
    attack: 0.012,
    release: 1.5,
    melodyGain: 0.16,
    padGain: 0.1,
    pluckChance: 0.76,
  },
  roman: {
    // Classical warm Mediterranean Lydian/Dorian lyre & strings
    tempoMs: 920,
    padChords: [
      [146.83, 185.0, 220.0],
      [164.81, 196.0, 246.94],
      [185.0, 220.0, 277.18],
      [196.0, 246.94, 293.66],
    ],
    melodyNotes: [293.66, 369.99, 440.0, 493.88, 554.37, 587.33, 659.25],
    melodyWave: 'triangle',
    subWave: 'sine',
    filterHz: 1550,
    attack: 0.025,
    release: 1.85,
    melodyGain: 0.15,
    padGain: 0.14,
    pluckChance: 0.74,
  },
  hobbit: {
    // Warm folk G-major whistle & plucked lute
    tempoMs: 680,
    padChords: [
      [196.0, 246.94, 293.66],
      [130.81, 196.0, 246.94],
      [146.83, 220.0, 293.66],
      [164.81, 196.0, 246.94],
    ],
    melodyNotes: [392.0, 440.0, 493.88, 587.33, 659.25, 783.99],
    melodyWave: 'sine',
    subWave: 'triangle',
    filterHz: 1700,
    attack: 0.045,
    release: 1.25,
    melodyGain: 0.15,
    padGain: 0.11,
    pluckChance: 0.82,
  },
  meadow: {
    // Relaxed Lo-fi Piano / Kalimba major-7th voicings
    tempoMs: 960,
    padChords: [
      [130.81, 164.81, 196.0, 246.94],
      [174.61, 220.0, 261.63, 329.63],
      [146.83, 174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66, 329.63],
    ],
    melodyNotes: [329.63, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25],
    melodyWave: 'sine',
    subWave: 'triangle',
    filterHz: 1380,
    attack: 0.02,
    release: 1.9,
    melodyGain: 0.15,
    padGain: 0.12,
    pluckChance: 0.72,
  },
};

export function resolveMusicThemeId(
  activeWorldId: string,
  activeCameraPreset: CameraPresetId,
  islandThemes: Record<IslandSlotId, SmallIslandThemeId>,
  airshipFlight?: AirshipFlightState,
): MusicThemeId {
  if (activeWorldId === 'island-meadow') return 'meadow';
  if (activeCameraPreset === 'overview') return 'overview';
  if (activeCameraPreset === 'lobby') return 'lobby';
  if (activeCameraPreset === 'airship') {
    if (!airshipFlight || airshipFlight.status === 'flying') return 'overview';
    return isLobbyDock(airshipFlight.dockId) ? 'lobby' : islandThemes[airshipFlight.dockId];
  }
  if (
    activeCameraPreset === 'island-1' ||
    activeCameraPreset === 'island-2' ||
    activeCameraPreset === 'island-3' ||
    activeCameraPreset === 'island-4'
  ) {
    return islandThemes[activeCameraPreset];
  }
  return 'overview';
}

interface MusicDeck {
  bus: GainNode;
  timerId: number | null;
  step: number;
  themeId: MusicThemeId | null;
}

/**
 * Procedural per-island background music engine with warm low-pass filtering,
 * gentle algorithmic reverb, and 1.8s smooth crossfades between themes.
 */
class ThemeMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private decks: [MusicDeck, MusicDeck] | null = null;
  private activeDeckIndex: 0 | 1 = 0;

  private isInitialized = false;
  private isEnabled = false;
  private volume = 0.7;
  private currentThemeId: MusicThemeId = 'overview';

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

    const warmthFilter = ctx.createBiquadFilter();
    warmthFilter.type = 'lowpass';
    warmthFilter.frequency.setValueAtTime(1750, ctx.currentTime);
    warmthFilter.Q.setValueAtTime(0.6, ctx.currentTime);
    this.filterNode = warmthFilter;

    // Gentle algorithmic stereo reverb impulse (1.9s soft decay)
    const convolver = ctx.createConvolver();
    const irLen = Math.floor(ctx.sampleRate * 1.9);
    const ir = ctx.createBuffer(2, irLen, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch += 1) {
      const data = ir.getChannelData(ch);
      for (let i = 0; i < irLen; i += 1) {
        const decay = Math.pow(1 - i / irLen, 2.6);
        data[i] = (Math.random() * 2 - 1) * decay * 0.24;
      }
    }
    convolver.buffer = ir;

    const dryGain = ctx.createGain();
    dryGain.gain.setValueAtTime(0.76, ctx.currentTime);
    const wetGain = ctx.createGain();
    wetGain.gain.setValueAtTime(0.38, ctx.currentTime);

    warmthFilter.connect(dryGain);
    warmthFilter.connect(convolver);
    convolver.connect(wetGain);
    dryGain.connect(masterGain);
    wetGain.connect(masterGain);

    const makeDeck = (): MusicDeck => {
      const bus = ctx.createGain();
      bus.gain.setValueAtTime(0.0001, ctx.currentTime);
      bus.connect(warmthFilter);
      return { bus, timerId: null, step: 0, themeId: null };
    };

    this.decks = [makeDeck(), makeDeck()];
    this.isInitialized = true;
  }

  public setEnabled(enabled: boolean): void {
    this.isEnabled = enabled;
    if (enabled) {
      this.init();
    }
    if (!this.ctx || !this.masterGain || !this.decks) return;

    if (enabled && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(
      enabled ? Math.max(0.0001, this.volume * 0.65) : 0.0001,
      now + 0.7,
    );

    if (enabled) {
      const activeDeck = this.decks[this.activeDeckIndex];
      if (activeDeck.themeId !== this.currentThemeId || activeDeck.timerId === null) {
        this.crossfadeToTheme(this.currentThemeId);
      }
    } else {
      this.stopDeckTimer(this.decks[0]);
      this.stopDeckTimer(this.decks[1]);
    }
  }

  public setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
    if (!this.ctx || !this.masterGain || !this.isEnabled) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(
      Math.max(0.0001, this.volume * 0.65),
      now + 0.25,
    );
  }

  public setTheme(themeId: MusicThemeId): void {
    const changed = themeId !== this.currentThemeId;
    this.currentThemeId = themeId;
    if (!this.isEnabled || !this.isInitialized || !this.decks) return;
    if (changed || this.decks[this.activeDeckIndex].timerId === null) {
      this.crossfadeToTheme(themeId);
    }
  }

  private crossfadeToTheme(themeId: MusicThemeId): void {
    if (!this.ctx || !this.decks || !this.filterNode) return;
    const now = this.ctx.currentTime;
    const fadeSec = 1.75;

    const prevDeck = this.decks[this.activeDeckIndex];
    const nextIdx: 0 | 1 = this.activeDeckIndex === 0 ? 1 : 0;
    const nextDeck = this.decks[nextIdx];
    this.activeDeckIndex = nextIdx;

    // Fade out previous deck smoothly
    prevDeck.bus.gain.cancelScheduledValues(now);
    prevDeck.bus.gain.setValueAtTime(prevDeck.bus.gain.value, now);
    prevDeck.bus.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
    window.setTimeout(() => {
      if (this.decks && this.decks[this.activeDeckIndex] !== prevDeck) {
        this.stopDeckTimer(prevDeck);
      }
    }, fadeSec * 1000 + 120);

    // Start & fade in next deck
    this.stopDeckTimer(nextDeck);
    nextDeck.themeId = themeId;
    nextDeck.step = 0;

    const profile = PROFILES[themeId];
    this.filterNode.frequency.cancelScheduledValues(now);
    this.filterNode.frequency.setValueAtTime(this.filterNode.frequency.value, now);
    this.filterNode.frequency.linearRampToValueAtTime(profile.filterHz, now + fadeSec);

    nextDeck.bus.gain.cancelScheduledValues(now);
    nextDeck.bus.gain.setValueAtTime(0.0001, now);
    nextDeck.bus.gain.linearRampToValueAtTime(1.0, now + fadeSec);

    this.triggerStep(nextDeck, themeId);
    nextDeck.timerId = window.setInterval(() => {
      this.triggerStep(nextDeck, themeId);
    }, profile.tempoMs);
  }

  private stopDeckTimer(deck: MusicDeck): void {
    if (deck.timerId !== null) {
      window.clearInterval(deck.timerId);
      deck.timerId = null;
    }
  }

  private triggerStep(deck: MusicDeck, themeId: MusicThemeId): void {
    if (!this.ctx || !this.isEnabled) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const profile = PROFILES[themeId];
    const step = deck.step;
    deck.step += 1;

    // Every 4 steps, play a warm sustained chord pad
    if (step % 4 === 0) {
      const chordIdx = Math.floor(step / 4) % profile.padChords.length;
      const chord = profile.padChords[chordIdx];
      const padDur = (profile.tempoMs / 1000) * 4.2;
      chord.forEach((freq) => {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        const peak = profile.padGain / chord.length;
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(peak, now + 0.75);
        env.gain.exponentialRampToValueAtTime(0.0001, now + padDur);

        osc.connect(env);
        env.connect(deck.bus);
        osc.start(now);
        osc.stop(now + padDur + 0.08);
      });
    }

    // Melodic instrument voice (musical phrase pattern with gentle variation)
    if (step % 4 === 0 || Math.random() < profile.pluckChance) {
      const notes = profile.melodyNotes;
      const patternIndex = (step * 2 + Math.floor(step / 3) + (step % 5 === 0 ? 1 : 0)) % notes.length;
      const freq = notes[patternIndex];

      const osc = ctx.createOscillator();
      const harmonic = ctx.createOscillator();
      const env = ctx.createGain();
      const harmGain = ctx.createGain();

      osc.type = profile.melodyWave;
      osc.frequency.setValueAtTime(freq, now);

      harmonic.type = profile.subWave;
      // Celesta/koto sparkle harmonic
      harmonic.frequency.setValueAtTime(
        themeId === 'lobby' ? freq * 2 : themeId === 'japanese' ? freq * 1.5 : freq * 0.5,
        now,
      );
      harmGain.gain.setValueAtTime(themeId === 'lobby' ? 0.22 : 0.18, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(profile.melodyGain, now + profile.attack);
      env.gain.exponentialRampToValueAtTime(0.0001, now + profile.release);

      osc.connect(env);
      harmonic.connect(harmGain);
      harmGain.connect(env);
      env.connect(deck.bus);

      osc.start(now);
      harmonic.start(now);
      osc.stop(now + profile.release + 0.08);
      harmonic.stop(now + profile.release + 0.08);
    }
  }
}

export const themeMusicEngine = new ThemeMusicEngine();
