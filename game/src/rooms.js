// Everything that happens between fights: rewards, shops, rests, events,
// treasure — and walking the map from room to room.
import { G, refresh, logLine, saveRun, heal, gainRelic } from './state.js';
import { rollCardRewards, cardPrice, makeCard } from './cards.js';
import { relicHook, unownedRelics, rollPotion, RELICS } from './relics.js';
import { startCombat, setWinHandler } from './combat.js';
import { sfx } from './audio.js';

export function enterNode(floor, col) {
  const run = G.run;
  const node = run.map[floor][col];
  run.position = { floor, col };
  run.floor = floor;
  run.visited.push(`${floor}:${col}`);
  G.pending = null;
  switch (node.type) {
    case 'battle': case 'elite': case 'boss': startCombat(node.type); break;
    case 'rest': G.screen = 'rest'; G.pending = { rested: false }; break;
    case 'shop': openShop(); break;
    case 'event': openEvent(); break;
    case 'treasure': openTreasure(); break;
    default: G.screen = 'map';
  }
  saveRun();
  refresh();
}

export function backToMap() {
  G.screen = 'map';
  G.pending = null;
  G.combat = null;
  saveRun();
  refresh();
}

// --- combat rewards ---
setWinHandler((kind, gold) => {
  const run = G.run;
  if (kind === 'boss') {
    G.screen = 'victory';
    sfx('win');
    saveRun();
    refresh();
    return;
  }
  const choices = 3 + relicHook(run, 'rewardChoices');
  const boost = kind === 'elite' ? 18 : 0;
  let relic = null;
  if (kind === 'elite') {
    const pool = unownedRelics(run);
    if (pool.length) relic = run.rng.pick(pool);
  }
  let potion = null;
  if (run.potions.length < run.potionSlots && run.rng.chance(0.45)) potion = rollPotion(run.rng);
  G.pending = {
    kind, gold, relic, potion,
    cards: rollCardRewards(run.rng, choices, boost),
    picked: false,
  };
  G.screen = 'reward';
  saveRun();
  refresh();
});

export function pickRewardCard(index) {
  const p = G.pending;
  if (!p || p.picked) return;
  if (index >= 0 && p.cards[index]) {
    G.run.deck.push(p.cards[index]);
    logLine(`Added ${p.cards[index].id} to your deck.`);
  }
  p.picked = true;
  sfx('card');
  refresh();
}

export function claimRewardExtras() {
  const p = G.pending;
  if (!p) return;
  if (p.relic && gainRelic(G.run, p.relic)) { logLine(`Relic: ${RELICS[p.relic].name}.`); sfx('relic'); }
  if (p.potion && G.run.potions.length < G.run.potionSlots) G.run.potions.push(p.potion);
  p.relic = null;
  p.potion = null;
  backToMap();
}

// --- shop ---
function openShop() {
  const run = G.run;
  const discount = 1 - relicHook(run, 'shopDiscount');
  const cards = rollCardRewards(run.rng, 5, 6).map((card) => ({
    card, price: Math.round(cardPrice(card, run.rng) * discount), sold: false,
  }));
  const pool = unownedRelics(run);
  const relic = pool.length ? run.rng.pick(pool) : null;
  G.pending = {
    cards,
    relic: relic ? { id: relic, price: Math.round(160 * discount), sold: false } : null,
    potion: { id: rollPotion(run.rng), price: Math.round(48 * discount), sold: false },
    removePrice: Math.round(75 * discount),
    removed: false,
    removing: false,
  };
  G.screen = 'shop';
}

export function buyShopCard(index) {
  const item = G.pending.cards[index];
  if (!item || item.sold || G.run.gold < item.price) return;
  G.run.gold -= item.price;
  item.sold = true;
  G.run.deck.push(item.card);
  sfx('coin');
  saveRun(); refresh();
}

export function buyShopRelic() {
  const item = G.pending.relic;
  if (!item || item.sold || G.run.gold < item.price) return;
  G.run.gold -= item.price;
  item.sold = true;
  gainRelic(G.run, item.id);
  sfx('relic');
  saveRun(); refresh();
}

export function buyShopPotion() {
  const item = G.pending.potion;
  if (!item || item.sold || G.run.gold < item.price) return;
  if (G.run.potions.length >= G.run.potionSlots) return;
  G.run.gold -= item.price;
  item.sold = true;
  G.run.potions.push(item.id);
  sfx('coin');
  saveRun(); refresh();
}

export function removeDeckCard(deckIndex) {
  const p = G.pending;
  if (!p || p.removed || G.run.gold < p.removePrice) return;
  if (!G.run.deck[deckIndex]) return;
  G.run.gold -= p.removePrice;
  G.run.deck.splice(deckIndex, 1);
  p.removed = true;
  p.removing = false;
  sfx('coin');
  saveRun(); refresh();
}

// --- rest ---
export function restHeal() {
  const run = G.run;
  const amount = Math.round(run.maxHp * 0.3 * (1 + relicHook(run, 'restHealBonus')));
  heal(run, amount);
  G.pending = { rested: true, message: `You sleep beside the brazier and mend ${amount} HP.` };
  sfx('relic');
  saveRun(); refresh();
}

export function restUpgrade(deckIndex) {
  const card = G.run.deck[deckIndex];
  if (!card || card.up) return;
  card.up = true;
  G.pending = { rested: true, message: 'You hammer the card’s edge true. It is upgraded.' };
  sfx('relic');
  saveRun(); refresh();
}

// --- treasure ---
function openTreasure() {
  const run = G.run;
  const pool = unownedRelics(run);
  const relic = pool.length ? run.rng.pick(pool) : null;
  const gold = run.rng.int(30, 60);
  G.pending = { relic, gold, claimed: false };
  G.screen = 'treasure';
}

export function claimTreasure() {
  const p = G.pending;
  if (!p || p.claimed) return;
  p.claimed = true;
  G.run.gold += p.gold;
  if (p.relic) gainRelic(G.run, p.relic);
  sfx('relic');
  saveRun(); refresh();
}

// --- events ---
const EVENTS = [
  {
    id: 'shrine', title: 'A Shrine Above the Waterline',
    text: 'Candles burn in a niche the flood never reached. A brass bowl waits for an offering — or a thief.',
    choices: [
      { label: 'Offer 40 gold', hint: 'Heal 18 HP', can: (r) => r.gold >= 40, apply: (r) => { r.gold -= 40; heal(r, 18); return 'Warmth climbs your arms. +18 HP.'; } },
      { label: 'Pray', hint: 'Upgrade a random card', apply: (r) => {
        const pool = r.deck.filter((c) => !c.up);
        if (pool.length) r.rng.pick(pool).up = true;
        return 'A chime answers. One of your cards rings truer.';
      } },
      { label: 'Steal the candles', hint: '+55 gold, lose 6 HP', apply: (r) => { r.gold += 55; r.hp -= 6; return 'The dark bites back. +55 gold, −6 HP.'; } },
    ],
  },
  {
    id: 'ferryman', title: 'The Ferryman’s Ledger',
    text: 'A hooded figure poles a raft of pews. “Names for passage,” it says. “Or coin. Coin is simpler.”',
    choices: [
      { label: 'Pay 60 gold', hint: 'Gain a random relic', can: (r) => r.gold >= 60, apply: (r) => {
        r.gold -= 60;
        const pool = unownedRelics(r);
        if (pool.length) { const id = r.rng.pick(pool); gainRelic(r, id); return `It hands you the ${RELICS[id].name}.`; }
        r.gold += 60; return 'It shrugs. Nothing left to sell.';
      } },
      { label: 'Give your name', hint: 'Lose 8 Max HP, gain 2 rare cards', apply: (r) => {
        r.maxHp -= 8; r.hp = Math.min(r.hp, r.maxHp);
        for (const card of rollCardRewards(r.rng, 2, 60)) r.deck.push(card);
        return 'Your name echoes somewhere below. Two mighty cards surface.';
      } },
      { label: 'Walk away', hint: 'Nothing happens', apply: () => 'The raft drifts on without you.' },
    ],
  },
  {
    id: 'organ', title: 'The Sunken Organ',
    text: 'Pipes rise from black water. One key still sounds when pressed — but which hymn does it want?',
    choices: [
      { label: 'Play the war hymn', hint: 'Gain a rare Attack', apply: (r) => { r.deck.push(makeCard(r.rng.pick(['ninthbell', 'tollkeeper', 'drownchoir']))); return 'The tower shudders. A devastating card is yours.'; } },
      { label: 'Play the lullaby', hint: 'Heal to full, lose 30 gold', apply: (r) => { r.hp = r.maxHp; r.gold = Math.max(0, r.gold - 30); return 'You wake rested. Your purse is lighter.'; } },
      { label: 'Smash the pipes', hint: '+80 gold', apply: (r) => { r.gold += 80; return 'Brass is brass. +80 gold.'; } },
    ],
  },
  {
    id: 'mirror', title: 'A Mirror of Still Water',
    text: 'Your reflection holds a card you do not own, and smiles a half-second too late.',
    choices: [
      { label: 'Reach through', hint: 'Copy a random card in your deck', apply: (r) => {
        const src = r.rng.pick(r.deck);
        r.deck.push(makeCard(src.id, src.up));
        return 'Cold fingers pass you a twin of your own card.';
      } },
      { label: 'Shatter it', hint: 'Remove a random card, heal 10', apply: (r) => {
        r.deck.splice(r.rng.int(0, r.deck.length - 1), 1);
        heal(r, 10);
        return 'The reflection screams, then is only water. −1 card, +10 HP.';
      } },
      { label: 'Look away', hint: 'Nothing happens', apply: () => 'Some doors stay shut.' },
    ],
  },
];

function openEvent() {
  const event = G.run.rng.pick(EVENTS);
  G.pending = { event, resolved: null };
  G.screen = 'event';
}

export function chooseEvent(index) {
  const p = G.pending;
  if (!p || p.resolved) return;
  const choice = p.event.choices[index];
  if (choice.can && !choice.can(G.run)) return;
  p.resolved = choice.apply(G.run);
  if (G.run.hp <= 0) { G.run.hp = 0; G.screen = 'over'; sfx('lose'); }
  else sfx('relic');
  saveRun(); refresh();
}
