// Run state: one object the whole game reads. Screens are values on it;
// the renderer is a pure function of this state plus transient UI fields.
import { Rng } from './rng.js';
import { CHARACTERS, makeCard } from './cards.js';
import { generateMap } from './map.js';
import { RELICS } from './relics.js';

export const G = {
  screen: 'title', // title | map | combat | reward | shop | rest | event | treasure | over | victory
  run: null,
  combat: null,
  pending: null, // reward / shop / event payloads
  selectedCard: -1,
  selectedPotion: -1,
  targetCursor: 0,
  modal: null, // {kind:'pile'|'deck'|'help', title, cards}
  log: [],
  floaters: [],
  muted: false,
  seedDraft: '',
  characterDraft: 0,
};

let refreshFn = () => {};
export function setRefresh(fn) { refreshFn = fn; }
export function refresh() { refreshFn(); }

export function logLine(text) {
  G.log.push(text);
  if (G.log.length > 40) G.log.shift();
}

let floaterId = 1;
export function floatText(text, cls, slot) {
  G.floaters.push({ id: floaterId++, text, cls, slot, born: Date.now() });
  setTimeout(() => {
    G.floaters = G.floaters.filter((f) => Date.now() - f.born < 1150);
    refresh();
  }, 1180);
}

export function newRun(seedText, characterIndex) {
  const character = CHARACTERS[characterIndex];
  const rng = new Rng(seedText);
  const run = {
    seed: seedText,
    rng,
    characterId: character.id,
    characterName: character.name,
    glyph: character.glyph,
    hp: character.hp,
    maxHp: character.hp,
    gold: 99,
    deck: character.deck.map((id) => makeCard(id)),
    relics: [character.relic],
    potions: [],
    potionSlots: 3,
    map: generateMap(rng),
    position: null,
    visited: [],
    floor: 0,
    stats: { kills: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0, elites: 0, turns: 0 },
    startedAt: Date.now(),
  };
  G.run = run;
  G.combat = null;
  G.pending = null;
  G.log = [];
  G.screen = 'map';
  saveRun();
  return run;
}

export function gainRelic(run, id) {
  if (run.relics.includes(id)) return false;
  run.relics.push(id);
  const hook = RELICS[id]?.hook ?? {};
  if (hook.maxHp) { run.maxHp += hook.maxHp; run.hp = Math.min(run.maxHp, run.hp + hook.maxHp); }
  if (hook.potionSlots) run.potionSlots += hook.potionSlots;
  return true;
}

export function heal(run, amount) {
  run.hp = Math.min(run.maxHp, run.hp + amount);
}

const SAVE_KEY = 'ninth-bell-run-v1';

export function saveRun() {
  try {
    if (!G.run || G.screen === 'over' || G.screen === 'victory') {
      localStorage.removeItem(SAVE_KEY);
      return;
    }
    const { rng, ...rest } = G.run;
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...rest, rngState: rng.state, screen: G.screen === 'combat' ? 'map' : G.screen }));
  } catch { /* storage is a courtesy, never a requirement */ }
}

export function loadSavedRun() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    const rng = new Rng(data.seed);
    rng.state = data.rngState;
    G.run = { ...data, rng };
    G.screen = 'map';
    G.combat = null;
    G.pending = null;
    return true;
  } catch { return false; }
}

export function hasSavedRun() {
  try { return !!localStorage.getItem(SAVE_KEY); } catch { return false; }
}

export function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
}
