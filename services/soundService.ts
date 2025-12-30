
/**
 * Retro Sound Service
 * Synthesizes classic game sounds using Web Audio API to avoid external assets.
 * Refined for a more authentic 16-bit feel with volume control.
 */

let audioCtx: AudioContext | null = null;
let sfxVolume = Number(localStorage.getItem('polo_sfx_vol') ?? 0.5);
let musicVolume = Number(localStorage.getItem('polo_music_vol') ?? 0.3);

const getCtx = () => {
  if (!audioCtx) {
    const AudioContextClass = (window as any).AudioContext || (window as any).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
};

export const soundService = {
  setSfxVolume(vol: number) {
    sfxVolume = Math.max(0, Math.min(1, vol));
    localStorage.setItem('polo_sfx_vol', sfxVolume.toString());
  },

  setMusicVolume(vol: number) {
    musicVolume = Math.max(0, Math.min(1, vol));
    localStorage.setItem('polo_music_vol', musicVolume.toString());
    // If music was playing, we would adjust its gain node here.
  },

  getVolumes() {
    return { sfx: sfxVolume, music: musicVolume };
  },

  /**
   * Play a synthesized sound effect.
   */
  play(type: 'click' | 'transition' | 'msgSend' | 'msgReceive' | 'boot' | 'beep' | 'modalOpen' | 'modalClose' | 'gameOver' | 'loadTick' | 'startup' | 'pointScored') {
    if (sfxVolume <= 0) return;

    try {
      const ctx = getCtx();
      const now = ctx.currentTime;
      
      const playSquare = (freq: number, duration: number, volume: number, freqEnd?: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(freq, now);
        if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
        
        // Multiply requested volume by global sfxVolume
        const finalVol = volume * sfxVolume;
        gain.gain.setValueAtTime(finalVol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration);
      };

      const playNoise = (duration: number, volume: number) => {
        const bufferSize = ctx.sampleRate * duration;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const gain = ctx.createGain();
        
        const finalVol = volume * sfxVolume;
        gain.gain.setValueAtTime(finalVol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        
        noise.connect(gain);
        gain.connect(ctx.destination);
        noise.start(now);
        noise.stop(now + duration);
      };

      switch (type) {
        case 'click':
          playSquare(600, 0.05, 0.05, 100);
          setTimeout(() => playSquare(400, 0.03, 0.03, 50), 20);
          break;

        case 'transition':
          const oscT = ctx.createOscillator();
          const gainT = ctx.createGain();
          const filterT = ctx.createBiquadFilter();
          oscT.type = 'sawtooth';
          filterT.type = 'lowpass';
          oscT.frequency.setValueAtTime(110, now);
          oscT.frequency.exponentialRampToValueAtTime(440, now + 0.3);
          filterT.frequency.setValueAtTime(200, now);
          filterT.frequency.exponentialRampToValueAtTime(2000, now + 0.3);
          gainT.gain.setValueAtTime(0.05 * sfxVolume, now);
          gainT.gain.linearRampToValueAtTime(0, now + 0.3);
          oscT.connect(filterT);
          filterT.connect(gainT);
          gainT.connect(ctx.destination);
          oscT.start(now);
          oscT.stop(now + 0.3);
          break;

        case 'msgSend':
          playSquare(400, 0.05, 0.03);
          setTimeout(() => playSquare(600, 0.05, 0.03), 40);
          setTimeout(() => playSquare(800, 0.1, 0.02), 80);
          break;

        case 'msgReceive':
          playSquare(1000, 0.1, 0.03, 800);
          setTimeout(() => playSquare(800, 0.1, 0.03, 600), 100);
          break;
          
        case 'boot':
          [110, 138.59, 164.81].forEach((f, i) => {
             const oscB = ctx.createOscillator();
             const gainB = ctx.createGain();
             oscB.type = 'square';
             oscB.frequency.setValueAtTime(f, now);
             oscB.frequency.exponentialRampToValueAtTime(f * 4, now + 1.5);
             gainB.gain.setValueAtTime(0, now);
             gainB.gain.linearRampToValueAtTime(0.03 * sfxVolume, now + 0.5);
             gainB.gain.linearRampToValueAtTime(0, now + 1.5);
             oscB.connect(gainB);
             gainB.connect(ctx.destination);
             oscB.start(now);
             oscB.stop(now + 1.5);
          });
          break;

        case 'beep':
          playSquare(1200, 0.04, 0.015);
          break;

        case 'modalOpen':
          [440, 554, 659].forEach((f, i) => {
            setTimeout(() => playSquare(f, 0.1, 0.02), i * 50);
          });
          break;

        case 'modalClose':
          playSquare(800, 0.15, 0.03, 200);
          break;

        case 'gameOver':
          const notes = [440, 349, 311, 261];
          notes.forEach((f, i) => {
            setTimeout(() => {
              const oscG = ctx.createOscillator();
              const gainG = ctx.createGain();
              oscG.type = 'square';
              oscG.frequency.setValueAtTime(f, ctx.currentTime);
              oscG.frequency.exponentialRampToValueAtTime(f - 50, ctx.currentTime + 0.4);
              gainG.gain.setValueAtTime(0.05 * sfxVolume, ctx.currentTime);
              gainG.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.4);
              oscG.connect(gainG);
              gainG.connect(ctx.destination);
              oscG.start();
              oscG.stop(ctx.currentTime + 0.4);
            }, i * 250);
          });
          break;

        case 'loadTick':
          playSquare(120 + Math.random() * 40, 0.03, 0.03);
          playNoise(0.015, 0.02);
          break;

        case 'startup':
          const chord = [261.63, 329.63, 392.00, 523.25];
          chord.forEach((f, i) => {
            setTimeout(() => {
              const oscS = ctx.createOscillator();
              const gainS = ctx.createGain();
              oscS.type = 'square';
              oscS.frequency.setValueAtTime(f, ctx.currentTime);
              gainS.gain.setValueAtTime(0.04 * sfxVolume, ctx.currentTime);
              gainS.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.0);
              oscS.connect(gainS);
              gainS.connect(ctx.destination);
              oscS.start();
              oscS.stop(ctx.currentTime + 1.0);
            }, i * 100);
          });
          break;

        case 'pointScored':
          // Rapid ascending arpeggio for point feedback
          [523.25, 659.25, 783.99].forEach((f, i) => {
            setTimeout(() => {
              const oscP = ctx.createOscillator();
              const gainP = ctx.createGain();
              oscP.type = 'square';
              oscP.frequency.setValueAtTime(f, ctx.currentTime);
              gainP.gain.setValueAtTime(0.04 * sfxVolume, ctx.currentTime);
              gainP.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
              oscP.connect(gainP);
              gainP.connect(ctx.destination);
              oscP.start();
              oscP.stop(ctx.currentTime + 0.1);
            }, i * 60);
          });
          break;
      }
    } catch (e) {
      // Audio autoplay policy might block this
      // console.debug("Audio blocked or not ready:", e);
    }
  }
};
