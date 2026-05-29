let muted = false;
let ctx: AudioContext | null = null;

export function setSfxMuted(value: boolean): void {
  muted = value;
}

function getCtx(): AudioContext {
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq: number, duration: number, type: OscillatorType = 'sine', gain = 0.15): void {
  if (muted) return;
  const ac = getCtx();
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start(ac.currentTime);
  osc.stop(ac.currentTime + duration);
}

export function playTap(): void {
  tone(440, 0.06, 'sine', 0.12);
}

export function playCollect(): void {
  tone(523, 0.08, 'sine', 0.14);
  setTimeout(() => tone(659, 0.1, 'sine', 0.12), 60);
}

export function playSuccess(): void {
  tone(523, 0.1, 'triangle', 0.14);
  setTimeout(() => tone(659, 0.1, 'triangle', 0.12), 80);
  setTimeout(() => tone(784, 0.15, 'triangle', 0.1), 160);
}

export function playWrong(): void {
  tone(180, 0.12, 'sine', 0.1);
}

export function playPurchase(): void {
  tone(392, 0.08, 'square', 0.1);
  setTimeout(() => tone(523, 0.12, 'square', 0.1), 70);
}
