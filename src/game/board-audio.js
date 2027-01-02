/**
 * Synthesized Web Audio Engine for Tokyo Railway Board Game
 * 100% procedurally generated audio: zero downloads, zero JASRAC licensing risks.
 */

export class BoardAudioEngine {
  constructor() {
    this.context = null;
    this.master = null;
    this.motorOsc = null;
    this.motorGain = null;
    this.motorFilter = null;
    this.jointTimer = null;
    this.muted = false;
    this.unlocked = false;
  }

  initialize() {
    if (this.context) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    this.context = new AudioContext();
    this.master = this.context.createGain();
    this.master.gain.value = 0.45;
    this.master.connect(this.context.destination);
  }

  async unlock() {
    this.initialize();
    if (!this.context) return false;
    if (this.context.state === "suspended") {
      await this.context.resume();
    }
    this.unlocked = this.context.state === "running";
    return this.unlocked;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.master) {
      this.master.gain.value = this.muted ? 0 : 0.45;
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  // 1. Dice Roll Rattle Sound
  async playDiceRoll() {
    if (!await this.unlock() || this.muted) return;
    const now = this.context.currentTime;
    const taps = 8;
    for (let i = 0; i < taps; i += 1) {
      const delay = (i / taps) * 0.45 + Math.random() * 0.03;
      const osc = this.context.createOscillator();
      const gain = this.context.createGain();
      const freq = 420 + Math.random() * 380;

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + delay);
      osc.frequency.exponentialRampToValueAtTime(120, now + delay + 0.04);

      gain.gain.setValueAtTime(0.18 * (1 - i / taps), now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.045);

      osc.connect(gain).connect(this.master);
      osc.start(now + delay);
      osc.stop(now + delay + 0.05);
    }
  }

  // 2. Victory / Reward Fanfare (Pentatonic C-E-G-A-C Arpeggio)
  async playFanfare() {
    if (!await this.unlock() || this.muted) return;
    const now = this.context.currentTime;
    const notes = [523.25, 659.25, 783.99, 880.0, 1046.5]; // C5, E5, G5, A5, C6
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.11;
      const osc = this.context.createOscillator();
      const gain = this.context.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.18, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + (idx === notes.length - 1 ? 0.75 : 0.22));

      osc.connect(gain).connect(this.master);
      osc.start(start);
      osc.stop(start + 0.8);
    });
  }

  // 3. Debuff / Warning Buzzer (Dual-Tone Caution)
  async playDebuffBuzzer() {
    if (!await this.unlock() || this.muted) return;
    const now = this.context.currentTime;
    for (const freq of [185, 142]) {
      const osc = this.context.createOscillator();
      const gain = this.context.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

      osc.connect(gain).connect(this.master);
      osc.start(now);
      osc.stop(now + 0.48);
    }
  }

  // 4. VVVF Inverter Motor Hum (Continuous during Train Travel)
  startMotor() {
    if (!this.context || this.motorOsc || this.muted) return;
    this.motorOsc = this.context.createOscillator();
    this.motorGain = this.context.createGain();
    this.motorFilter = this.context.createBiquadFilter();

    this.motorOsc.type = "sawtooth";
    this.motorOsc.frequency.value = 140;

    this.motorFilter.type = "lowpass";
    this.motorFilter.frequency.value = 650;
    this.motorFilter.Q.value = 2.5;

    this.motorGain.gain.value = 0.04;

    this.motorOsc.connect(this.motorFilter).connect(this.motorGain).connect(this.master);
    this.motorOsc.start();
  }

  updateMotor(speedNorm) {
    if (!this.motorOsc || !this.context) return;
    const now = this.context.currentTime;
    const freq = 120 + Math.pow(speedNorm, 0.8) * 480;
    this.motorOsc.frequency.setTargetAtTime(freq, now, 0.08);
    this.motorFilter.frequency.setTargetAtTime(450 + speedNorm * 800, now, 0.08);
  }

  stopMotor() {
    if (!this.motorOsc) return;
    try {
      this.motorOsc.stop();
    } catch (_) {}
    this.motorOsc = null;
    this.motorGain = null;
    this.motorFilter = null;
  }

  // 5. Rail Joint Click-Clack (ta-tak ... ta-tak)
  async playRailJoint() {
    if (!await this.unlock() || this.muted) return;
    const now = this.context.currentTime;
    for (const offset of [0, 0.065]) {
      const osc = this.context.createOscillator();
      const gain = this.context.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(280, now + offset);
      osc.frequency.exponentialRampToValueAtTime(70, now + offset + 0.035);

      gain.gain.setValueAtTime(0.11, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.04);

      osc.connect(gain).connect(this.master);
      osc.start(now + offset);
      osc.stop(now + offset + 0.045);
    }
  }

  // 6. Air Brake Hiss (Pneumatic release upon stopping)
  async playAirBrake() {
    if (!await this.unlock() || this.muted) return;
    const now = this.context.currentTime;
    const bufferSize = Math.floor(this.context.sampleRate * 0.4);
    const buffer = this.context.createBuffer(1, bufferSize, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) data[i] = Math.random() * 2 - 1;

    const noise = this.context.createBufferSource();
    noise.buffer = buffer;

    const filter = this.context.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1600;
    filter.Q.value = 1.2;

    const gain = this.context.createGain();
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    noise.connect(filter).connect(gain).connect(this.master);
    noise.start(now);
    noise.stop(now + 0.4);
  }

  // 7. Dual-Tone Train Air Horn (Spacebar / button)
  async playHorn() {
    if (!await this.unlock() || this.muted) return;
    const now = this.context.currentTime;
    for (const freq of [415, 520]) { // Japanese commuter dual-tone chord
      const osc = this.context.createOscillator();
      const gain = this.context.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.08, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

      osc.connect(gain).connect(this.master);
      osc.start(now);
      osc.stop(now + 0.6);
    }
  }

  // 8. Original Station Arrival Jingle
  async playStationChime() {
    if (!await this.unlock() || this.muted) return;
    const now = this.context.currentTime;
    const jingle = [587.33, 739.99, 880.0, 739.99]; // D5, F#5, A5, F#5
    jingle.forEach((freq, idx) => {
      const t = now + idx * 0.14;
      const osc = this.context.createOscillator();
      const gain = this.context.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);

      osc.connect(gain).connect(this.master);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  dispose() {
    this.stopMotor();
    this.context?.close();
    this.context = null;
  }
}
