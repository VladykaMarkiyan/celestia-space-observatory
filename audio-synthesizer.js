/**
 * Celestia - Procedural Deep Space Audio Synthesizer (Web Audio API)
 * Generates astronomical radio frequencies, pulsars, and cosmic drone soundscapes.
 */

export class CosmicAudioSynthesizer {
  constructor(visualizerCanvasId) {
    this.canvas = document.getElementById(visualizerCanvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.audioCtx = null;
    this.masterGain = null;
    this.analyser = null;
    this.isPlaying = false;
    this.activePreset = "deep-space";
    this.nodes = [];
    this.visualizerAnimId = null;

    if (this.canvas) {
      this.resizeCanvas();
      window.addEventListener('resize', () => this.resizeCanvas(), { passive: true });
    }
  }

  resizeCanvas() {
    if (!this.canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = (rect.width || 300) * dpr;
    this.canvas.height = (rect.height || 64) * dpr;
    if (this.ctx) {
      this.ctx.resetTransform();
      this.ctx.scale(dpr, dpr);
    }
  }

  ensureContext() {
    if (!this.audioCtx) {
      const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = new AudioCtxClass();

      this.masterGain = this.audioCtx.createGain();
      this.masterGain.gain.setValueAtTime(0.25, this.audioCtx.currentTime);

      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.85;

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.audioCtx.destination);
    }

    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  stopCurrentSounds() {
    for (const node of this.nodes) {
      try {
        if (node.stop) node.stop();
        if (node.disconnect) node.disconnect();
      } catch (e) {
        // Node already stopped
      }
    }
    this.nodes = [];
  }

  setVolume(volumeFraction) {
    if (this.masterGain && this.audioCtx) {
      const vol = Math.max(0, Math.min(1, volumeFraction));
      this.masterGain.gain.setTargetAtTime(vol * 0.35, this.audioCtx.currentTime, 0.05);
    }
  }

  setPreset(preset) {
    this.activePreset = preset;
    if (this.isPlaying) {
      this.play(preset);
    }
  }

  play(preset = null) {
    this.ensureContext();
    this.stopCurrentSounds();

    if (preset) this.activePreset = preset;
    this.isPlaying = true;

    const t = this.audioCtx.currentTime;

    switch (this.activePreset) {
      case "solar-wind":
        this.buildSolarWind();
        break;
      case "pulsar":
        this.buildPulsar();
        break;
      case "plasma-waves":
        this.buildPlasmaWaves();
        break;
      case "deep-space":
      default:
        this.buildDeepSpaceDrone();
        break;
    }

    this.startVisualizer();
  }

  pause() {
    this.stopCurrentSounds();
    this.isPlaying = false;
    if (this.visualizerAnimId) {
      cancelAnimationFrame(this.visualizerAnimId);
    }
    this.drawIdleVisualizer();
  }

  toggle() {
    if (this.isPlaying) {
      this.pause();
      return false;
    } else {
      this.play();
      return true;
    }
  }

  buildDeepSpaceDrone() {
    // 3-Oscillator Harmonic Drone (108Hz, 216Hz, 432Hz) with binaural beating
    const freqs = [108, 108.5, 216, 432];
    const gains = [0.4, 0.35, 0.2, 0.1];

    freqs.forEach((f, idx) => {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      const filter = this.audioCtx.createBiquadFilter();

      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, this.audioCtx.currentTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(450, this.audioCtx.currentTime);

      gain.gain.setValueAtTime(gains[idx], this.audioCtx.currentTime);

      // Slow amplitude breathing LFO
      const lfo = this.audioCtx.createOscillator();
      const lfoGain = this.audioCtx.createGain();
      lfo.frequency.setValueAtTime(0.08 + idx * 0.03, this.audioCtx.currentTime);
      lfoGain.gain.setValueAtTime(0.05, this.audioCtx.currentTime);
      lfo.connect(lfoGain.gain);
      lfo.start();

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start();

      this.nodes.push(osc, lfo, gain, lfoGain, filter);
    });
  }

  buildSolarWind() {
    // Generate pinkish resonant noise buffer
    const bufferSize = this.audioCtx.sampleRate * 2;
    const noiseBuffer = this.audioCtx.createBuffer(1, bufferSize, this.audioCtx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      output[i] = (b0 + b1 + b2) * 0.3;
    }

    const whiteNoise = this.audioCtx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    // Resonant lowpass filter with slow frequency sweep
    const filter = this.audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(260, this.audioCtx.currentTime);
    filter.Q.setValueAtTime(4.0, this.audioCtx.currentTime);

    const filterLfo = this.audioCtx.createOscillator();
    const filterLfoGain = this.audioCtx.createGain();
    filterLfo.frequency.setValueAtTime(0.12, this.audioCtx.currentTime);
    filterLfoGain.gain.setValueAtTime(140, this.audioCtx.currentTime);

    filterLfo.connect(filter.frequency);

    const gain = this.audioCtx.createGain();
    gain.gain.setValueAtTime(0.6, this.audioCtx.currentTime);

    whiteNoise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    whiteNoise.start();
    filterLfo.start();

    this.nodes.push(whiteNoise, filterLfo, filter, gain, filterLfoGain);
  }

  buildPulsar() {
    // Rhythmic electromagnetic metronome pulses (1.33 Hz)
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    const filter = this.audioCtx.createBiquadFilter();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(84, this.audioCtx.currentTime);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(320, this.audioCtx.currentTime);
    filter.Q.setValueAtTime(6.0, this.audioCtx.currentTime);

    // Pulse modulator
    const pulseLfo = this.audioCtx.createOscillator();
    pulseLfo.type = 'square';
    pulseLfo.frequency.setValueAtTime(1.4, this.audioCtx.currentTime);

    const pulseGain = this.audioCtx.createGain();
    pulseGain.gain.setValueAtTime(0.4, this.audioCtx.currentTime);

    pulseLfo.connect(gain.gain);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start();
    pulseLfo.start();

    this.nodes.push(osc, pulseLfo, filter, gain, pulseGain);
  }

  buildPlasmaWaves() {
    // Frequency Modulated (FM) sine sweeps
    const carrier = this.audioCtx.createOscillator();
    const modulator = this.audioCtx.createOscillator();
    const modGain = this.audioCtx.createGain();
    const mainGain = this.audioCtx.createGain();

    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(380, this.audioCtx.currentTime);

    modulator.type = 'sine';
    modulator.frequency.setValueAtTime(3.2, this.audioCtx.currentTime);
    modGain.gain.setValueAtTime(120, this.audioCtx.currentTime);

    mainGain.gain.setValueAtTime(0.3, this.audioCtx.currentTime);

    modulator.connect(carrier.frequency);
    carrier.connect(mainGain);
    mainGain.connect(this.masterGain);

    carrier.start();
    modulator.start();

    this.nodes.push(carrier, modulator, modGain, mainGain);
  }

  startVisualizer() {
    if (!this.canvas || !this.ctx || !this.analyser) return;

    const bufferLength = this.analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      this.visualizerAnimId = requestAnimationFrame(draw);
      this.analyser.getByteFrequencyData(dataArray);

      const rect = this.canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;

      this.ctx.clearRect(0, 0, w, h);

      const barWidth = (w / (bufferLength * 0.75));
      let x = 0;

      for (let i = 0; i < bufferLength * 0.75; i++) {
        const barHeight = (dataArray[i] / 255) * (h * 0.85);

        const grad = this.ctx.createLinearGradient(0, h, 0, h - barHeight);
        grad.addColorStop(0, '#38bdf8');
        grad.addColorStop(0.6, '#818cf8');
        grad.addColorStop(1, '#c084fc');

        this.ctx.fillStyle = grad;
        this.ctx.fillRect(x, h - barHeight, Math.max(1, barWidth - 1.5), barHeight);

        x += barWidth;
      }
    };

    draw();
  }

  drawIdleVisualizer() {
    if (!this.canvas || !this.ctx) return;
    const rect = this.canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;

    this.ctx.clearRect(0, 0, w, h);
    this.ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
    this.ctx.lineWidth = 1.5;
    this.ctx.setLineDash([4, 4]);
    this.ctx.beginPath();
    this.ctx.moveTo(0, h / 2);
    this.ctx.lineTo(w, h / 2);
    this.ctx.stroke();
    this.ctx.setLineDash([]);
  }
}
