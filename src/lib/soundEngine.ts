// Atmospheric ambient soundtrack generator using Web Audio API
// Provides three calm, loopable focus soundscapes without broken external audio URLs.

export type SoundtrackId = 'infinite-void' | 'midnight-tokyo' | 'six-eyes-focus';

interface TrackMeta {
  id: SoundtrackId;
  title: string;
  subtitle: string;
  baseFreqs: number[];
  lfoRate: number;
  filterFreq: number;
  pulseGain: number;
}

export const SOUNDTRACKS: TrackMeta[] = [
  {
    id: 'infinite-void',
    title: 'Infinite Void Ambience',
    subtitle: 'Deep indigo celestial drone for deep reading',
    baseFreqs: [110, 164.81, 220, 261.63, 329.63],
    lfoRate: 0.08,
    filterFreq: 520,
    pulseGain: 0.045,
  },
  {
    id: 'midnight-tokyo',
    title: 'Midnight Tokyo Study',
    subtitle: 'Warm minor-9th synth pad for late-night practice',
    baseFreqs: [130.81, 155.56, 196, 233.08, 293.66],
    lfoRate: 0.14,
    filterFreq: 680,
    pulseGain: 0.04,
  },
  {
    id: 'six-eyes-focus',
    title: 'Six Eyes Concentration',
    subtitle: 'Crisp harmonic shimmer for numerical solving',
    baseFreqs: [146.83, 220, 293.66, 369.99, 440],
    lfoRate: 0.22,
    filterFreq: 860,
    pulseGain: 0.032,
  },
];

class AmbientSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscillators: OscillatorNode[] = [];
  private lfoOsc: OscillatorNode | null = null;
  private isPlaying = false;
  private currentVolume = 0.28;

  private ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public start(trackId: SoundtrackId, volume = this.currentVolume) {
    this.stop();
    this.ensureContext();
    if (!this.ctx) return;

    this.currentVolume = volume;
    const track = SOUNDTRACKS.find((t) => t.id === trackId) || SOUNDTRACKS[0];

    const master = this.ctx.createGain();
    master.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(Math.max(0.001, volume * 0.45), this.ctx.currentTime + 1.2);
    master.connect(this.ctx.destination);
    this.masterGain = master;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(track.filterFreq, this.ctx.currentTime);
    filter.Q.setValueAtTime(1.8, this.ctx.currentTime);
    filter.connect(master);

    // Gentle LFO breathing filter sweep
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(track.lfoRate, this.ctx.currentTime);
    lfoGain.gain.setValueAtTime(180, this.ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();
    this.lfoOsc = lfo;

    this.oscillators = track.baseFreqs.map((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const oscGain = this.ctx!.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, this.ctx!.currentTime);
      osc.detune.setValueAtTime((idx - 2) * 4.5, this.ctx!.currentTime);
      oscGain.gain.setValueAtTime(track.pulseGain / (idx * 0.4 + 1), this.ctx!.currentTime);
      osc.connect(oscGain);
      oscGain.connect(filter);
      osc.start();
      return osc;
    });

    this.isPlaying = true;
  }

  public setVolume(volume: number) {
    this.currentVolume = Math.max(0, Math.min(1, volume));
    if (this.masterGain && this.ctx && this.isPlaying) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(Math.max(0.0001, this.currentVolume * 0.45), this.ctx.currentTime, 0.12);
    }
  }

  public stop() {
    if (this.masterGain && this.ctx) {
      try {
        this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.08);
      } catch {
        // ignore audio teardown errors
      }
    }
    const oldOscs = this.oscillators;
    const oldLfo = this.lfoOsc;
    this.oscillators = [];
    this.lfoOsc = null;
    this.isPlaying = false;

    window.setTimeout(() => {
      oldOscs.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // ignore already stopped
        }
      });
      if (oldLfo) {
        try {
          oldLfo.stop();
          oldLfo.disconnect();
        } catch {
          // ignore already stopped
        }
      }
    }, 240);
  }
}

export const soundEngine = new AmbientSoundEngine();
