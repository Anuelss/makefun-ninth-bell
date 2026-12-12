// The card library. Each card is data: cost, type, target, an effect bundle
// the combat engine interprets, and an upgrade patch. Text is generated from
// the numbers so a card can never lie about what it does.

export const CARD_TYPES = { attack: 'Attack', skill: 'Skill', power: 'Power' };

// fx keys: dmg, hits, block, draw, energy, vuln, weak, poison, str, dex,
// heal, thorns, exhaust, selfDmg, gold, retainBlock, drawPerTurn,
// strPerTurn, blockPerTurn, firstAttackBonus, killHeal, vulnerableAll...
export const CARDS = {
  // --- starters ---
  strike:    { name: 'Strike', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', glyph: '⚔', hue: 8, fx: { dmg: 6 }, up: { dmg: 9 } },
  guard:     { name: 'Guard', cost: 1, type: 'skill', rarity: 'starter', target: 'none', glyph: '🛡', hue: 210, fx: { block: 5 }, up: { block: 8 } },
  toll:      { name: 'Toll', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', glyph: '🔔', hue: 42, fx: { dmg: 4, vuln: 1 }, up: { dmg: 6, vuln: 2 } },
  splash:    { name: 'Splash', cost: 0, type: 'attack', rarity: 'starter', target: 'enemy', glyph: '💧', hue: 195, fx: { dmg: 3, draw: 1 }, up: { dmg: 5 } },
  cinder:    { name: 'Cinder', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', glyph: '🔥', hue: 18, fx: { dmg: 5, poison: 2 }, up: { dmg: 7, poison: 3 } },
  // --- common ---
  cleave:    { name: 'Cleave', cost: 1, type: 'attack', rarity: 'common', target: 'all', glyph: '🪓', hue: 350, fx: { dmg: 5 }, up: { dmg: 8 } },
  quickjab:  { name: 'Quick Jab', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', glyph: '🗡', hue: 0, fx: { dmg: 3, hits: 2 }, up: { dmg: 4 } },
  brace:     { name: 'Brace', cost: 1, type: 'skill', rarity: 'common', target: 'none', glyph: '🧱', hue: 220, fx: { block: 8 }, up: { block: 11 } },
  study:     { name: 'Study the Flood', cost: 1, type: 'skill', rarity: 'common', target: 'none', glyph: '📖', hue: 260, fx: { draw: 2 }, up: { draw: 3 } },
  shove:     { name: 'Shove', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', glyph: '✋', hue: 30, fx: { dmg: 7, weak: 1 }, up: { dmg: 9, weak: 2 } },
  siphon:    { name: 'Siphon', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', glyph: '🩸', hue: 330, fx: { dmg: 5, heal: 2 }, up: { dmg: 7, heal: 3 } },
  sidestep:  { name: 'Sidestep', cost: 1, type: 'skill', rarity: 'common', target: 'none', glyph: '🌊', hue: 190, fx: { block: 6, draw: 1 }, up: { block: 9 } },
  venomvial: { name: 'Venom Vial', cost: 1, type: 'skill', rarity: 'common', target: 'enemy', glyph: '🧪', hue: 120, fx: { poison: 4 }, up: { poison: 6 } },
  emberdart: { name: 'Ember Dart', cost: 0, type: 'attack', rarity: 'common', target: 'enemy', glyph: '✨', hue: 35, fx: { dmg: 4 }, up: { dmg: 6 } },
  ironwill:  { name: 'Iron Will', cost: 1, type: 'skill', rarity: 'common', target: 'none', glyph: '⛓', hue: 200, fx: { block: 5, str: 1 }, up: { block: 7 } },
  warcry:    { name: 'War Cry', cost: 0, type: 'skill', rarity: 'common', target: 'none', glyph: '📣', hue: 45, fx: { str: 1, exhaust: true }, up: { str: 2 } },
  mend:      { name: 'Mend', cost: 1, type: 'skill', rarity: 'common', target: 'none', glyph: '🌿', hue: 140, fx: { heal: 4, exhaust: true }, up: { heal: 7 } },
  // --- uncommon ---
  heavytoll: { name: 'Heavy Toll', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', glyph: '🔔', hue: 40, fx: { dmg: 14 }, up: { dmg: 18 } },
  resonance: { name: 'Resonance', cost: 1, type: 'power', rarity: 'uncommon', target: 'none', glyph: '🎵', hue: 280, fx: { strPerTurn: 1 }, up: { cost: 0 } },
  ironchime: { name: 'Iron Chime', cost: 1, type: 'power', rarity: 'uncommon', target: 'none', glyph: '🛎', hue: 215, fx: { blockPerTurn: 3 }, up: { blockPerTurn: 4 } },
  echo:      { name: 'Echo', cost: 1, type: 'power', rarity: 'uncommon', target: 'none', glyph: '🌀', hue: 250, fx: { drawPerTurn: 1 }, up: { cost: 0 } },
  thornmantle:{ name: 'Thorn Mantle', cost: 1, type: 'power', rarity: 'uncommon', target: 'none', glyph: '🌵', hue: 110, fx: { thorns: 3 }, up: { thorns: 5 } },
  whirlpool: { name: 'Whirlpool', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all', glyph: '🌪', hue: 185, fx: { dmg: 8, weak: 1 }, up: { dmg: 11 } },
  flurry:    { name: 'Flurry', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', glyph: '💨', hue: 170, fx: { dmg: 2, hits: 4 }, up: { dmg: 3 } },
  deepbreath:{ name: 'Deep Breath', cost: 0, type: 'skill', rarity: 'uncommon', target: 'none', glyph: '🌬', hue: 200, fx: { energy: 1, exhaust: true }, up: { energy: 2 } },
  bloodpact: { name: 'Blood Pact', cost: 0, type: 'skill', rarity: 'uncommon', target: 'none', glyph: '🩸', hue: 345, fx: { selfDmg: 3, draw: 2, energy: 1 }, up: { draw: 3 } },
  bulwark:   { name: 'Bulwark', cost: 2, type: 'skill', rarity: 'uncommon', target: 'none', glyph: '🏰', hue: 225, fx: { block: 14 }, up: { block: 18 } },
  plaguebell:{ name: 'Plague Bell', cost: 1, type: 'skill', rarity: 'uncommon', target: 'all', glyph: '☣', hue: 95, fx: { poison: 3 }, up: { poison: 5 } },
  execute:   { name: 'Execute', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', glyph: '⚰', hue: 300, fx: { dmg: 10, executeBonus: 12 }, up: { dmg: 14 } },
  gravewind: { name: 'Grave Wind', cost: 1, type: 'attack', rarity: 'uncommon', target: 'all', glyph: '🍂', hue: 80, fx: { dmg: 6, vuln: 1 }, up: { dmg: 8, vuln: 2 } },
  secondwind:{ name: 'Second Wind', cost: 1, type: 'skill', rarity: 'uncommon', target: 'none', glyph: '🍃', hue: 150, fx: { draw: 1, energy: 1 }, up: { draw: 2 } },
  // --- rare ---
  ninthbell: { name: 'The Ninth Bell', cost: 3, type: 'attack', rarity: 'rare', target: 'all', glyph: '🔔', hue: 48, fx: { dmg: 22, vuln: 2 }, up: { dmg: 28 } },
  stillwater:{ name: 'Stillwater', cost: 2, type: 'skill', rarity: 'rare', target: 'none', glyph: '🪷', hue: 175, fx: { block: 10, draw: 2, energy: 1 }, up: { block: 14, draw: 3 } },
  crescendo: { name: 'Crescendo', cost: 2, type: 'power', rarity: 'rare', target: 'none', glyph: '🎼', hue: 290, fx: { strPerTurn: 2, drawPerTurn: 1 }, up: { cost: 1 } },
  drownchoir:{ name: 'Drown the Choir', cost: 2, type: 'attack', rarity: 'rare', target: 'all', glyph: '🌊', hue: 205, fx: { dmg: 12, poison: 4 }, up: { dmg: 16, poison: 6 } },
  phoenix:   { name: 'Phoenix Ash', cost: 1, type: 'skill', rarity: 'rare', target: 'none', glyph: '🦅', hue: 25, fx: { heal: 10, str: 2, exhaust: true }, up: { heal: 14 } },
  tollkeeper:{ name: 'Tollkeeper’s Wrath', cost: 2, type: 'attack', rarity: 'rare', target: 'enemy', glyph: '⚡', hue: 55, fx: { dmg: 9, hits: 3 }, up: { dmg: 11 } },
};

export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');

export const CHARACTERS = [
  {
    id: 'bellringer', name: 'The Bellringer', glyph: '🔔', hue: 42, hp: 72,
    blurb: 'Balanced chimes and honest steel. Toll makes foes Vulnerable; every hit after rings louder.',
    deck: ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'toll', 'toll', 'cleave'],
    relic: 'bronzeclapper',
  },
  {
    id: 'tidecaller', name: 'The Tidecaller', glyph: '🌊', hue: 195, hp: 64,
    blurb: 'Draws like the tide comes in. Cheap splashes, deep hands, energy from nowhere.',
    deck: ['strike', 'strike', 'strike', 'guard', 'guard', 'splash', 'splash', 'splash', 'study', 'sidestep'],
    relic: 'tidepearl',
  },
  {
    id: 'ashwarden', name: 'The Ashwarden', glyph: '🔥', hue: 16, hp: 78,
    blurb: 'Burns first, asks later. Poison and cinders melt armor that steel cannot scratch.',
    deck: ['strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'cinder', 'cinder', 'cinder', 'venomvial'],
    relic: 'ashheart',
  },
];

let uidCounter = 1;
export function makeCard(id, upgraded = false) {
  return { uid: uidCounter++, id, up: upgraded };
}

export function cardDef(card) {
  const base = CARDS[card.id];
  if (!card.up) return { ...base, fx: { ...base.fx } };
  const { cost, ...fxUp } = base.up ?? {};
  return { ...base, cost: cost ?? base.cost, fx: { ...base.fx, ...fxUp } };
}

const FX_TEXT = [
  ['dmg', (v, fx) => `Deal ${v}${fx.hits ? ` × ${fx.hits}` : ''} damage${fx.executeBonus ? `, +${fx.executeBonus} if the foe is below half` : ''}.`],
  ['block', (v) => `Gain ${v} Block.`],
  ['poison', (v) => `Apply ${v} Poison.`],
  ['vuln', (v) => `Apply ${v} Vulnerable.`],
  ['weak', (v) => `Apply ${v} Weak.`],
  ['draw', (v) => `Draw ${v} card${v > 1 ? 's' : ''}.`],
  ['energy', (v) => `Gain ${v} Energy.`],
  ['str', (v) => `Gain ${v} Strength.`],
  ['heal', (v) => `Heal ${v} HP.`],
  ['selfDmg', (v) => `Lose ${v} HP.`],
  ['strPerTurn', (v) => `At the start of your turn, gain ${v} Strength.`],
  ['blockPerTurn', (v) => `At the start of your turn, gain ${v} Block.`],
  ['drawPerTurn', (v) => `Draw ${v} extra card${v > 1 ? 's' : ''} each turn.`],
  ['thorns', (v) => `Gain ${v} Thorns.`],
];

export function cardText(card) {
  const def = cardDef(card);
  const parts = [];
  for (const [key, fmt] of FX_TEXT) {
    if (def.fx[key]) parts.push(fmt(def.fx[key], def.fx));
  }
  if (def.target === 'all' && (def.fx.dmg || def.fx.poison)) parts.push('Hits ALL foes.');
  if (def.fx.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}

export function rollCardRewards(rng, count, rarityBoost = 0) {
  const chosen = [];
  const guard = new Set();
  while (chosen.length < count) {
    const rarity = rng.weighted([
      ['common', 62], ['uncommon', 30 + rarityBoost], ['rare', 8 + rarityBoost / 2],
    ]);
    const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === rarity && !guard.has(id));
    if (!pool.length) continue;
    const id = rng.pick(pool);
    guard.add(id);
    chosen.push(makeCard(id));
  }
  return chosen;
}

export function cardPrice(card, rng) {
  const base = { common: 48, uncommon: 78, rare: 150 }[CARDS[card.id].rarity] ?? 50;
  return Math.round(base * (0.9 + rng.next() * 0.25));
}
