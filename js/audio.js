// Tiny procedural audio engine — no assets required.
export class AudioEngine {
  constructor(enabled = true) {
    this.enabled = enabled;
    this.ctx = null;
    this.master = null;
    this.padGain = null;
    this.padStarted = false;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.enabled ? 0.3 : 0;
        this.master.connect(this.ctx.destination);
        this.startPad();
      } catch { /* audio unavailable */ }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  setEnabled(on) {
    this.enabled = on;
    if (this.master && this.ctx) {
      this.master.gain.cancelScheduledValues(this.ctx.currentTime);
      this.master.gain.linearRampToValueAtTime(on ? 0.3 : 0, this.ctx.currentTime + 0.2);
    }
    if (on) this.unlock();
  }

  startPad() {
    if (this.padStarted || !this.ctx) return;
    this.padStarted = true;
    const ctx = this.ctx;
    this.padGain = ctx.createGain();
    this.padGain.gain.value = 0.055;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    filter.Q.value = 1.5;
    this.padGain.connect(filter);
    filter.connect(this.master);

    const freqs = [55, 82.41, 110, 164.81];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = i % 2 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      const g = ctx.createGain();
      g.gain.value = i === 0 ? 0.5 : 0.14;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.04 + i * 0.017;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.06;
      lfo.connect(lfoGain);
      lfoGain.connect(g.gain);
      osc.connect(g);
      g.connect(this.padGain);
      osc.start();
      lfo.start();
    });
  }

  tone({ freq = 440, to = null, type = 'sine', dur = 0.16, vol = 0.14, delay = 0, attack = 0.008 }) {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (to) osc.frequency.exponentialRampToValueAtTime(Math.max(30, to), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  }

  noise({ dur = 0.18, vol = 0.1, delay = 0, freq = 900, type = 'lowpass' } = {}) {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t0);
  }

  ui() { this.tone({ freq: 620, to: 760, type: 'sine', dur: 0.07, vol: 0.055 }); }
  close() { this.tone({ freq: 440, to: 320, type: 'sine', dur: 0.1, vol: 0.05 }); }
  error() { this.tone({ freq: 160, to: 110, type: 'square', dur: 0.16, vol: 0.045 }); }
  buy() {
    this.tone({ freq: 523, type: 'triangle', dur: 0.12, vol: 0.09 });
    this.tone({ freq: 659, type: 'triangle', dur: 0.14, vol: 0.08, delay: 0.08 });
    this.tone({ freq: 880, type: 'sine', dur: 0.22, vol: 0.07, delay: 0.16 });
  }
  fuse() {
    this.tone({ freq: 220, to: 880, type: 'sawtooth', dur: 0.5, vol: 0.05 });
    this.tone({ freq: 330, to: 1320, type: 'sine', dur: 0.6, vol: 0.06, delay: 0.08 });
    this.tone({ freq: 1046, type: 'triangle', dur: 0.35, vol: 0.08, delay: 0.42 });
    this.noise({ dur: 0.5, vol: 0.03, freq: 2200, type: 'highpass' });
  }
  cast(kind = 'attack') {
    if (kind === 'heal' || kind === 'sanctuary') {
      this.tone({ freq: 523, to: 1046, type: 'sine', dur: 0.35, vol: 0.07 });
      return;
    }
    if (kind === 'shield' || kind === 'haste') {
      this.tone({ freq: 300, to: 600, type: 'triangle', dur: 0.25, vol: 0.06 });
      return;
    }
    if (kind === 'buff') {
      this.tone({ freq: 200, to: 640, type: 'sawtooth', dur: 0.28, vol: 0.05 });
      return;
    }
    this.tone({ freq: 760, to: 280, type: 'sawtooth', dur: 0.18, vol: 0.055 });
    this.noise({ dur: 0.14, vol: 0.04, freq: 1800 });
  }
  hit(crit = false) {
    this.noise({ dur: crit ? 0.28 : 0.16, vol: crit ? 0.13 : 0.08, freq: crit ? 500 : 800 });
    this.tone({ freq: crit ? 120 : 170, to: 55, type: 'sine', dur: crit ? 0.3 : 0.18, vol: 0.11 });
  }
  heal() {
    this.tone({ freq: 660, to: 990, type: 'sine', dur: 0.3, vol: 0.06 });
  }
  telegraph() {
    this.tone({ freq: 300, to: 520, type: 'square', dur: 0.12, vol: 0.035 });
    this.tone({ freq: 300, to: 520, type: 'square', dur: 0.12, vol: 0.035, delay: 0.18 });
  }
  battleStart(arena = false) {
    this.tone({ freq: arena ? 110 : 90, to: 220, type: 'sawtooth', dur: 0.5, vol: 0.07 });
    this.tone({ freq: 330, type: 'triangle', dur: 0.4, vol: 0.06, delay: 0.18 });
    this.noise({ dur: 0.4, vol: 0.04, freq: 600 });
  }
  win() {
    [523, 659, 784, 1046].forEach((f, i) => this.tone({ freq: f, type: 'triangle', dur: 0.35, vol: 0.07, delay: i * 0.11 }));
  }
  lose() {
    [392, 330, 262, 196].forEach((f, i) => this.tone({ freq: f, type: 'sine', dur: 0.4, vol: 0.06, delay: i * 0.13 }));
  }
  rankUp() {
    [784, 988, 1175, 1568].forEach((f, i) => this.tone({ freq: f, type: 'sine', dur: 0.3, vol: 0.05, delay: i * 0.08 }));
  }
}
