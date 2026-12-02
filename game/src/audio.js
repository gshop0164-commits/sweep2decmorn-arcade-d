// Orbit Guard — synthesized sound effects. One job: every shot, blast and
// alarm, made with WebAudio oscillators, no audio files at all.
const AudioFX = {
  ctx: null,
  enabled: true,

  ensure() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },

  tone(freq, dur, type, vol, slideTo) {
    if (!this.enabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    gain.gain.setValueAtTime(vol || 0.07, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  },

  noise(dur, vol) {
    if (!this.enabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol || 0.14, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(gain).connect(ctx.destination);
    src.start(t);
  },

  shoot() { this.tone(1040, 0.07, 'square', 0.045, 420); },
  explosion() { this.noise(0.24, 0.16); this.tone(130, 0.22, 'sawtooth', 0.09, 45); },
  repair() { [523, 784, 1047].forEach((f, i) => setTimeout(() => this.tone(f, 0.11, 'sine', 0.09), i * 70)); },
  alarm() { this.tone(440, 0.3, 'sawtooth', 0.11, 330); },
  waveClear() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this.tone(f, 0.13, 'triangle', 0.09), i * 85)); },
  gameOver() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => this.tone(f, 0.22, 'triangle', 0.11), i * 160)); },
};
