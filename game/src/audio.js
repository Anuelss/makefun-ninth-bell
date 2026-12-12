// Synthesized sound: bell partials and soft noise, no audio files.
// Everything is created on first user gesture; muted state lives in G.
import { G } from './state.js';

let ctx = null;
function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function bell(freq, when, gain, decay) {
  const ac = audio();
  if (!ac) return;
  // A struck bell: fundamental plus two inharmonic partials.
  for (const [mult, level] of [[1, 1], [2.76, 0.45], [5.4, 0.18]]) {
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq * mult;
    amp.gain.setValueAtTime(gain * level, when);
    amp.gain.exponentialRampToValueAtTime(0.0001, when + decay);
    osc.connect(amp).connect(ac.destination);
    osc.start(when);
    osc.stop(when + decay + 0.05);
  }
}

function thud(when, gain) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(140, when);
  osc.frequency.exponentialRampToValueAtTime(55, when + 0.16);
  amp.gain.setValueAtTime(gain, when);
  amp.gain.exponentialRampToValueAtTime(0.0001, when + 0.18);
  osc.connect(amp).connect(ac.destination);
  osc.start(when);
  osc.stop(when + 0.2);
}

export function sfx(name) {
  if (G.muted) return;
  const ac = audio();
  if (!ac) return;
  const now = ac.currentTime;
  switch (name) {
    case 'card': bell(880, now, 0.05, 0.35); break;
    case 'attack': thud(now, 0.22); bell(196, now, 0.1, 0.5); break;
    case 'block': bell(523, now, 0.08, 0.6); break;
    case 'hurt': thud(now, 0.3); bell(147, now, 0.12, 0.7); break;
    case 'die': bell(98, now, 0.2, 1.6); bell(147, now + 0.12, 0.12, 1.4); break;
    case 'coin': bell(1568, now, 0.06, 0.3); bell(2093, now + 0.07, 0.05, 0.4); break;
    case 'relic': [392, 523, 659, 784].forEach((f, i) => bell(f, now + i * 0.11, 0.09, 1.1)); break;
    case 'turn': bell(659, now, 0.05, 0.4); break;
    case 'win': [262, 392, 523, 659, 784, 1047].forEach((f, i) => bell(f, now + i * 0.16, 0.12, 1.8)); break;
    case 'lose': [392, 330, 262, 196].forEach((f, i) => bell(f, now + i * 0.3, 0.12, 1.8)); break;
    case 'click': bell(1175, now, 0.03, 0.18); break;
    default: break;
  }
}
