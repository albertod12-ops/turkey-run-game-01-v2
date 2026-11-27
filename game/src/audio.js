// Tiny synthesized sound effects for Turkey Heist. No audio files, no
// network: every sound is an oscillator shaped in code, created on the
// first user gesture.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo, delay) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const t = c.currentTime + (delay || 0);
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    gain.gain.setValueAtTime(vol || 0.1, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    click() { tone(700, 0.05, 'sine', 0.08); },
    step() { tone(140, 0.05, 'triangle', 0.04, 90); },
    gobble() {
      // A turkey gobble: three quick descending blips.
      tone(520, 0.09, 'square', 0.09, 300);
      tone(480, 0.09, 'square', 0.09, 280, 0.1);
      tone(420, 0.14, 'square', 0.09, 220, 0.2);
    },
    key() { tone(880, 0.1, 'sine', 0.11, 1320); tone(1320, 0.14, 'sine', 0.09, 1760, 0.09); },
    corn() { tone(980, 0.07, 'sine', 0.09, 1400); },
    knife() { tone(900, 0.22, 'sawtooth', 0.08, 180); },
    sizzle() { tone(2400, 0.3, 'sawtooth', 0.03, 1800); },
    alert() { tone(330, 0.14, 'square', 0.12, 660); tone(330, 0.14, 'square', 0.12, 660, 0.16); },
    caught() { tone(220, 0.5, 'sawtooth', 0.13, 55); tone(110, 0.7, 'sawtooth', 0.11, 40, 0.22); },
    escaped() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.11, 0, i * 0.13));
    },
  };
}
