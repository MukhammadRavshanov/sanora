// Web Audio API synthesizer engine for playing each track's unique musical pattern

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.filter = null;
    this.timer = null;
    this.step = 0;
    this.volume = 0.7;
    this.isMuted = false;
    this.currentSynth = null;
    this.isPlaying = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.value = 2200;
      this.filter.Q.value = 0.8;

      this.filter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.applyVolume();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  applyVolume() {
    if (!this.masterGain || !this.ctx) return;
    const target = this.isMuted ? 0 : this.volume * 0.28;
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.04);
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, vol));
    this.applyVolume();
  }

  setMuted(muted) {
    this.isMuted = muted;
    this.applyVolume();
  }

  playNote(freq, durationSec, waveform = 'triangle', gainPeak = 0.35, detune = 0) {
    if (!this.ctx || !this.filter) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();

    osc.type = waveform;
    osc.frequency.setValueAtTime(freq, now);
    if (detune !== 0) {
      osc.detune.setValueAtTime(detune, now);
    }

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.035);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(noteGain);
    noteGain.connect(this.filter);

    osc.start(now);
    osc.stop(now + durationSec + 0.05);
  }

  start(synthPreset) {
    this.stop();
    this.init();
    this.currentSynth = synthPreset;
    this.step = 0;
    this.isPlaying = true;

    const tempo = synthPreset?.tempo || 90;
    const stepMs = (60 / tempo) * 500; // eighth-note pulse

    const tick = () => {
      if (!this.isPlaying || !this.currentSynth) return;
      const { notes, bass, waveform, padWave } = this.currentSynth;
      const noteFreq = notes[this.step % notes.length];
      const durSec = (stepMs / 1000) * 1.45;

      // Main melody voice
      this.playNote(noteFreq, durSec, waveform || 'triangle', 0.32, 0);
      // Subtle stereo-like shimmer detune
      this.playNote(noteFreq, durSec * 0.9, 'sine', 0.14, 4);

      // Bass / pad every 2 steps
      if (this.step % 2 === 0 && bass?.length) {
        const bassFreq = bass[Math.floor(this.step / 2) % bass.length];
        this.playNote(bassFreq, durSec * 2.1, padWave || 'sine', 0.28, 0);
      }

      this.step += 1;
    };

    tick();
    this.timer = window.setInterval(tick, stepMs);
  }

  stop() {
    this.isPlaying = false;
    if (this.timer) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }
}

export const audioEngine = new AudioEngine();
