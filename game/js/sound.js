// Synthesized sounds for Lumen Drift: no audio files, every blip is an
// oscillator. The context starts on the player's first gesture, so the
// page never complains about autoplay.
export function createSound() {
  const sound = { ctx: null, muted: false };
  sound.ensure = () => {
    if (!sound.ctx) {
      try {
        sound.ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        sound.ctx = null;
      }
    }
    if (sound.ctx && sound.ctx.state === 'suspended') sound.ctx.resume();
    return sound.ctx;
  };
  sound.tone = (fromFreq, toFreq, seconds, type, gainValue) => {
    if (sound.muted) return;
    const ctx = sound.ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(fromFreq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, toFreq), now + seconds);
    gain.gain.setValueAtTime(gainValue || 0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + seconds + 0.02);
  };
  sound.collect = () => sound.tone(740, 1180, 0.14, 'sine', 0.09);
  sound.scanTick = () => sound.tone(520, 520, 0.06, 'square', 0.03);
  sound.discovery = () => {
    sound.tone(392, 392, 0.22, 'triangle', 0.1);
    setTimeout(() => sound.tone(523, 523, 0.22, 'triangle', 0.1), 90);
    setTimeout(() => sound.tone(784, 784, 0.3, 'triangle', 0.1), 180);
  };
  sound.thud = () => sound.tone(140, 55, 0.25, 'sawtooth', 0.12);
  sound.refuel = () => sound.tone(300, 460, 0.12, 'sine', 0.04);
  sound.toggleMute = () => {
    sound.muted = !sound.muted;
    return sound.muted;
  };
  return sound;
}
