// Staged states for screenshots (?shot=combat|map|reward|boss), built with
// the game's own systems so every shot is a real render of real play.
import { G, newRun, gainRelic, logLine } from './state.js';
import { makeCard, rollCardRewards } from './cards.js';
import { startCombat } from './combat.js';
import { spawnEnemy } from './enemies.js';

function stageRun(floor) {
  const run = newRun('ninth-bell-demo', 0);
  run.floor = floor;
  run.hp = Math.round(run.maxHp * 0.78);
  run.gold = 187;
  run.deck.push(
    makeCard('heavytoll', true), makeCard('resonance'), makeCard('whirlpool'),
    makeCard('flurry'), makeCard('bulwark'), makeCard('gravewind'), makeCard('echo'),
  );
  gainRelic(run, 'emberlantern');
  gainRelic(run, 'widowveil');
  gainRelic(run, 'ironrosary');
  run.potions = ['fire', 'block'];
  // Walk a plausible path up the map so visited rooms show.
  let col = 0;
  for (let f = 0; f < floor; f++) {
    const node = run.map[f][col];
    run.visited.push(`${f}:${col}`);
    col = node.next[0] ?? 0;
  }
  run.position = { floor: floor - 1, col: run.map[floor - 1] ? Number(run.visited.at(-1).split(':')[1]) : 0 };
  return run;
}

function stageCombatHand(cards) {
  const c = G.combat;
  c.hand = cards;
  c.turn = 3;
  c.energy = 3;
  c.str = 2;
  c.block = 9;
  c.powers.strPerTurn = 1;
}

export function applyShot(name) {
  if (name === 'combat') {
    const run = stageRun(6);
    startCombat('battle');
    G.combat.enemies = ['gargoyle', 'acolyte', 'eel'].map((id) => spawnEnemy(run.rng, id, 6));
    G.combat.enemies[0].hp = 24; G.combat.enemies[0].vuln = 2;
    G.combat.enemies[1].str = 2;
    G.combat.enemies[2].poison = 3;
    stageCombatHand([
      makeCard('toll', true), makeCard('heavytoll', true), makeCard('guard'),
      makeCard('cleave'), makeCard('study'), makeCard('emberdart'),
    ]);
    G.log = [];
    logLine('You play Toll+. The Gargoyle is Vulnerable 🎯.');
    logLine('Moth Acolyte swells with Strength (+2).');
    logLine('Your turn 3 — 3 Energy, 6 cards. Plan around the intents!');
  } else if (name === 'map') {
    stageRun(6);
    G.screen = 'map';
  } else if (name === 'reward') {
    const run = stageRun(8);
    gainRelic(run, 'choirbook');
    G.pending = {
      kind: 'elite', gold: 47, relic: 'stillbell', potion: 'allfire',
      cards: [makeCard('ninthbell'), makeCard('crescendo'), makeCard('drownchoir'), makeCard('stillwater')],
      picked: false,
    };
    G.screen = 'reward';
  } else if (name === 'boss') {
    const run = stageRun(14);
    run.hp = 41;
    startCombat('boss');
    G.combat.enemies.push(spawnEnemy(run.rng, 'choir', 14));
    G.combat.enemies[0].hp = 118;
    G.combat.enemies[0].str = 3;
    G.combat.enemies[0].moveIndex = 3; // the 22-damage toll
    G.combat.enemies[1].hp = 19;
    stageCombatHand([
      makeCard('ninthbell'), makeCard('bulwark'), makeCard('flurry'),
      makeCard('secondwind'), makeCard('toll', true),
    ]);
    G.combat.energy = 4;
    G.combat.turn = 7;
    G.log = [];
    logLine('The Drowned Cantor raises its baton — a 25-damage toll is coming!');
    logLine('Block up, or end the choir first. Your turn 7.');
  } else if (name === 'title') {
    G.screen = 'title';
  }
}
