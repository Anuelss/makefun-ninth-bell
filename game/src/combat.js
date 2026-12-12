// The combat engine: turns, energy, piles, intents, statuses, death.
// Rendering is separate; this module mutates state and asks for a refresh.
import { G, refresh, logLine, floatText, saveRun, heal } from './state.js';
import { cardDef } from './cards.js';
import { ENEMIES, encounterFor, spawnEnemy, intentOf } from './enemies.js';
import { relicHook, POTIONS } from './relics.js';
import { sfx } from './audio.js';

export function startCombat(kind) {
  const run = G.run;
  const ids = encounterFor(run.rng, run.floor, kind);
  const enemies = ids.map((id) => spawnEnemy(run.rng, id, run.floor));
  for (const e of enemies) {
    e.vuln += relicHook(run, 'startVulnAll');
    e.str += relicHook(run, 'enemyStartStr');
  }
  G.combat = {
    kind,
    turn: 0,
    energy: 0,
    maxEnergy: 3 + relicHook(run, 'energyPerTurn'),
    block: relicHook(run, 'startBlock'),
    str: relicHook(run, 'startStr'),
    thorns: relicHook(run, 'thorns'),
    powers: { strPerTurn: 0, blockPerTurn: 0, drawPerTurn: 0 },
    drawPile: run.rng.shuffle(run.deck),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    enemies,
    playerWeak: 0, playerVuln: 0, playerPoison: 0,
    busy: false,
    over: false,
  };
  G.screen = 'combat';
  G.selectedCard = -1;
  logLine(kind === 'boss' ? 'The Drowned Cantor raises its baton.' : `Floor ${run.floor + 1}: ${enemies.map((e) => e.name).join(', ')}`);
  beginPlayerTurn(true);
}

function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) { logLine('Hand is full.'); return; }
    if (!c.drawPile.length) {
      if (!c.discardPile.length) return;
      c.drawPile = G.run.rng.shuffle(c.discardPile);
      c.discardPile = [];
      logLine('Discard shuffled into the deck.');
    }
    c.hand.push(c.drawPile.pop());
  }
}

export function beginPlayerTurn(first = false) {
  const c = G.combat;
  const run = G.run;
  c.turn += 1;
  run.stats.turns += 1;
  if (!first) c.block = 0;
  if (c.playerPoison > 0) {
    damagePlayer(c.playerPoison, 'Poison');
    c.playerPoison -= 1;
    if (checkPlayerDeath()) return;
  }
  c.str += c.powers.strPerTurn;
  c.block += c.powers.blockPerTurn;
  c.energy = c.maxEnergy + (first ? relicHook(run, 'firstTurnEnergy') : 0);
  const draws = 5 + c.powers.drawPerTurn + relicHook(run, 'drawPerTurn')
    + (first ? relicHook(run, 'firstTurnDraw') : 0);
  drawCards(draws);
  for (const e of c.enemies) e.block = 0;
  G.selectedCard = -1;
  G.selectedPotion = -1;
  sfx('turn');
  refresh();
}

export function livingEnemies() {
  return G.combat.enemies.filter((e) => !e.dead);
}

function damageEnemy(enemy, raw, source) {
  if (enemy.dead) return 0;
  let dmg = raw;
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  dmg -= blocked;
  enemy.hp -= dmg;
  G.run.stats.damageDealt += dmg;
  const slot = G.combat.enemies.indexOf(enemy);
  floatText(blocked && !dmg ? `🛡 ${blocked}` : `-${dmg}`, dmg > 0 ? 'float-dmg' : 'float-block', slot);
  enemy.flash = Date.now();
  if (enemy.hp <= 0) {
    enemy.dead = true;
    enemy.hp = 0;
    G.run.stats.kills += 1;
    logLine(`${enemy.name} sinks beneath the flood.`);
    sfx('die');
  }
  return dmg;
}

export function damagePlayer(raw, source) {
  const c = G.combat;
  let dmg = raw;
  if (c.playerVuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked;
  dmg -= blocked;
  G.run.hp -= dmg;
  floatText(dmg > 0 ? `-${dmg}` : `🛡 ${blocked}`, dmg > 0 ? 'float-hurt' : 'float-block', 'player');
  if (dmg > 0) { logLine(`${source} hits you for ${dmg}.`); sfx('hurt'); }
  return dmg;
}

function checkPlayerDeath() {
  if (G.run.hp > 0) return false;
  G.run.hp = 0;
  G.combat.over = true;
  G.screen = 'over';
  sfx('lose');
  saveRun();
  refresh();
  return true;
}

function applyFxToEnemy(fx, enemy, cardName) {
  const c = G.combat;
  if (fx.dmg) {
    const hits = fx.hits ?? 1;
    for (let i = 0; i < hits && !enemy.dead; i++) {
      let dmg = fx.dmg + c.str;
      if (fx.executeBonus && enemy.hp <= enemy.maxHp / 2) dmg += fx.executeBonus;
      damageEnemy(enemy, Math.max(0, dmg), cardName);
    }
    sfx('attack');
  }
  if (fx.poison && !enemy.dead) { enemy.poison += fx.poison; floatText(`☠ ${fx.poison}`, 'float-poison', c.enemies.indexOf(enemy)); }
  if (fx.vuln && !enemy.dead) enemy.vuln += fx.vuln;
  if (fx.weak && !enemy.dead) enemy.weak += fx.weak;
}

function applySelfFx(fx) {
  const c = G.combat;
  if (fx.block) { c.block += fx.block; floatText(`🛡 +${fx.block}`, 'float-block', 'player'); sfx('block'); }
  if (fx.draw) drawCards(fx.draw);
  if (fx.energy) c.energy += fx.energy;
  if (fx.str) c.str += fx.str;
  if (fx.heal) { heal(G.run, fx.heal); floatText(`✚ +${fx.heal}`, 'float-heal', 'player'); }
  if (fx.selfDmg) { G.run.hp -= fx.selfDmg; floatText(`-${fx.selfDmg}`, 'float-hurt', 'player'); }
  if (fx.thorns) c.thorns += fx.thorns;
  if (fx.strPerTurn) c.powers.strPerTurn += fx.strPerTurn;
  if (fx.blockPerTurn) c.powers.blockPerTurn += fx.blockPerTurn;
  if (fx.drawPerTurn) c.powers.drawPerTurn += fx.drawPerTurn;
}

export function canPlay(handIndex) {
  const c = G.combat;
  if (!c || c.busy || c.over) return false;
  const card = c.hand[handIndex];
  if (!card) return false;
  return cardDef(card).cost <= c.energy;
}

export function playCard(handIndex, targetIndex = -1) {
  const c = G.combat;
  if (!canPlay(handIndex)) return false;
  const card = c.hand[handIndex];
  const def = cardDef(card);
  if (def.target === 'enemy') {
    const target = c.enemies[targetIndex];
    if (!target || target.dead) return false;
  }
  c.energy -= def.cost;
  c.hand.splice(handIndex, 1);
  G.selectedCard = -1;
  G.run.stats.cardsPlayed += 1;
  logLine(`You play ${def.name}${card.up ? '+' : ''}.`);
  sfx('card');
  if (def.target === 'enemy') applyFxToEnemy(def.fx, c.enemies[targetIndex], def.name);
  else if (def.target === 'all') for (const e of livingEnemies()) applyFxToEnemy(def.fx, e, def.name);
  applySelfFx(def.fx);
  if (def.type === 'power' || def.fx.exhaust) c.exhaustPile.push(card);
  else c.discardPile.push(card);
  if (checkPlayerDeath()) return true;
  if (!livingEnemies().length) { winCombat(); return true; }
  refresh();
  return true;
}

export function usePotion(potionIndex, targetIndex = -1) {
  const run = G.run;
  const c = G.combat;
  const id = run.potions[potionIndex];
  if (!id || !c || c.busy || c.over) return false;
  const def = POTIONS[id];
  if (def.target === 'enemy') {
    const target = c.enemies[targetIndex];
    if (!target || target.dead) return false;
    applyFxToEnemy(def.fx, target, def.name);
  } else if (def.target === 'all') {
    for (const e of livingEnemies()) applyFxToEnemy(def.fx, e, def.name);
  }
  applySelfFx(def.fx);
  run.potions.splice(potionIndex, 1);
  G.selectedPotion = -1;
  logLine(`You drink the ${def.name}.`);
  sfx('coin');
  if (!livingEnemies().length) { winCombat(); return true; }
  refresh();
  return true;
}

export function endTurn() {
  const c = G.combat;
  if (!c || c.busy || c.over) return;
  c.busy = true;
  G.selectedCard = -1;
  c.discardPile.push(...c.hand);
  c.hand = [];
  refresh();
  // Enemies act one at a time so intents read clearly.
  const queue = livingEnemies();
  let step = 0;
  const actNext = () => {
    if (G.screen !== 'combat') return;
    if (step >= queue.length) {
      for (const e of c.enemies) {
        if (e.vuln > 0) e.vuln -= 1;
        if (e.weak > 0) e.weak -= 1;
      }
      if (c.playerWeak > 0) c.playerWeak -= 1;
      if (c.playerVuln > 0) c.playerVuln -= 1;
      c.busy = false;
      beginPlayerTurn();
      return;
    }
    const enemy = queue[step++];
    if (!enemy.dead) enemyAct(enemy);
    refresh();
    if (checkPlayerDeath()) return;
    if (!livingEnemies().length) { c.busy = false; winCombat(); return; }
    setTimeout(actNext, 520);
  };
  setTimeout(actNext, 380);
}

function enemyAct(enemy) {
  const c = G.combat;
  if (enemy.poison > 0) {
    damageEnemy(enemy, enemy.poison, 'Poison');
    enemy.poison -= 1;
    if (enemy.dead) return;
  }
  const move = intentOf(enemy);
  enemy.moveIndex += 1;
  switch (move.kind) {
    case 'attack': {
      const hits = move.hits ?? 1;
      for (let i = 0; i < hits; i++) {
        let dmg = move.dmg + enemy.str;
        if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
        damagePlayer(Math.max(0, dmg), enemy.name);
        if (c.thorns > 0 && !enemy.dead) damageEnemy(enemy, c.thorns, 'Thorns');
        if (G.run.hp <= 0) return;
      }
      break;
    }
    case 'block': enemy.block += move.block; logLine(`${enemy.name} braces (+${move.block} Block).`); break;
    case 'buff': enemy.str += move.str; logLine(`${enemy.name} swells with Strength (+${move.str}).`); break;
    case 'debuff': {
      if (move.weak) c.playerWeak += move.weak;
      if (move.vuln) c.playerVuln += move.vuln;
      if (move.poison) c.playerPoison += move.poison;
      logLine(`${enemy.name} curses you.`);
      floatText('☠ cursed', 'float-poison', 'player');
      break;
    }
    case 'heal': enemy.hp = Math.min(enemy.maxHp, enemy.hp + move.heal); logLine(`${enemy.name} mends itself.`); break;
    case 'summon': {
      if (livingEnemies().length < 3) {
        const add = spawnEnemy(G.run.rng, move.of, G.run.floor);
        c.enemies.push(add);
        logLine(`${enemy.name} summons a ${add.name}!`);
      } else {
        enemy.str += 2;
        logLine(`${enemy.name} conducts faster (+2 Strength).`);
      }
      break;
    }
    default: break;
  }
}

let onWin = () => {};
export function setWinHandler(fn) { onWin = fn; }

function winCombat() {
  const c = G.combat;
  c.over = true;
  const run = G.run;
  const base = c.kind === 'boss' ? 0 : c.kind === 'elite' ? run.rng.int(38, 55) : run.rng.int(14, 26);
  const gold = Math.round(base * (1 + relicHook(run, 'goldBonus')));
  run.gold += gold;
  run.stats.goldEarned += gold;
  if (c.kind === 'elite') run.stats.elites += 1;
  const mend = relicHook(run, 'killHeal');
  if (mend) heal(run, mend);
  logLine(`Victory. +${gold} gold.`);
  sfx('coin');
  onWin(c.kind, gold);
}

export function enemyDef(enemy) { return ENEMIES[enemy.id]; }
