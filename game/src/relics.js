// Relics (run-long passives) and potions (one-shot combat drinks).
// Hooks are flags the engine checks: startBlock, startStr, firstTurnEnergy,
// firstTurnDraw, killHeal, shopDiscount, restHealBonus, rewardChoices,
// potionSlots, goldBonus, startVulnAll, maxHp, energyPerTurn, thorns.

export const RELICS = {
  bronzeclapper: { name: 'Bronze Clapper', glyph: '🔔', text: 'Start each combat with 1 Strength.', hook: { startStr: 1 } },
  tidepearl:     { name: 'Tide Pearl', glyph: '🫧', text: 'Draw 2 extra cards on the first turn of combat.', hook: { firstTurnDraw: 2 } },
  ashheart:      { name: 'Ash Heart', glyph: '❤‍🔥', text: 'Start each combat with 8 Block.', hook: { startBlock: 8 } },
  ironrosary:    { name: 'Iron Rosary', glyph: '📿', text: 'Heal 3 HP whenever you win a combat.', hook: { killHeal: 3 } },
  gildedkey:     { name: 'Gilded Key', glyph: '🗝', text: 'Shop prices are 25% lower.', hook: { shopDiscount: 0.25 } },
  emberlantern:  { name: 'Ember Lantern', glyph: '🏮', text: 'Gain 1 extra Energy on the first turn of combat.', hook: { firstTurnEnergy: 1 } },
  widowveil:     { name: 'Widow’s Veil', glyph: '🕸', text: 'Enemies start combat with 1 Vulnerable.', hook: { startVulnAll: 1 } },
  saltcrown:     { name: 'Salt Crown', glyph: '👑', text: 'Gain 12 Max HP. Heal 12.', hook: { maxHp: 12 } },
  choirbook:     { name: 'Choir Book', glyph: '📕', text: 'Card rewards offer 4 choices instead of 3.', hook: { rewardChoices: 1 } },
  deeppockets:   { name: 'Deep Pockets', glyph: '🎒', text: 'Gain 30% more gold from combat.', hook: { goldBonus: 0.3 } },
  thornbrooch:   { name: 'Thorn Brooch', glyph: '🥀', text: 'Start each combat with 2 Thorns.', hook: { thorns: 2 } },
  stillbell:     { name: 'The Still Bell', glyph: '🛎', text: 'Gain 1 extra Energy every turn.', hook: { energyPerTurn: 1 } },
  pilgrimstaff:  { name: 'Pilgrim’s Staff', glyph: '🦯', text: 'Resting heals 50% more.', hook: { restHealBonus: 0.5 } },
  vialbelt:      { name: 'Vial Belt', glyph: '🧰', text: 'Hold 1 extra potion.', hook: { potionSlots: 1 } },
  mooncoin:      { name: 'Moon Coin', glyph: '🪙', text: 'Start each combat with 2 Strength, but enemies too gain 1.', hook: { startStr: 2, enemyStartStr: 1 } },
  glassheart:    { name: 'Glass Heart', glyph: '💎', text: 'Draw 1 extra card every turn.', hook: { drawPerTurn: 1 } },
};

export const POTIONS = {
  fire:     { name: 'Ember Draught', glyph: '🔥', text: 'Deal 20 damage to a foe.', target: 'enemy', fx: { dmg: 20 } },
  block:    { name: 'Stone Draught', glyph: '🪨', text: 'Gain 12 Block.', target: 'none', fx: { block: 12 } },
  energy:   { name: 'Spark Draught', glyph: '⚡', text: 'Gain 2 Energy.', target: 'none', fx: { energy: 2 } },
  strength: { name: 'Giant Draught', glyph: '💪', text: 'Gain 2 Strength.', target: 'none', fx: { str: 2 } },
  poison:   { name: 'Venom Draught', glyph: '☠', text: 'Apply 8 Poison to a foe.', target: 'enemy', fx: { poison: 8 } },
  heal:     { name: 'Blood Draught', glyph: '🩸', text: 'Heal 12 HP.', target: 'none', fx: { heal: 12 } },
  swift:    { name: 'Swift Draught', glyph: '💨', text: 'Draw 3 cards.', target: 'none', fx: { draw: 3 } },
  allfire:  { name: 'Storm Draught', glyph: '🌩', text: 'Deal 10 damage to ALL foes.', target: 'all', fx: { dmg: 10 } },
};

export function relicHook(run, key) {
  let total = 0;
  for (const id of run.relics) total += RELICS[id]?.hook[key] ?? 0;
  return total;
}

export function unownedRelics(run) {
  return Object.keys(RELICS).filter((id) => !run.relics.includes(id));
}

export function rollPotion(rng) {
  return rng.pick(Object.keys(POTIONS));
}
