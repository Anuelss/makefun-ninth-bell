// Rendering: every screen is a function of state G. Cards, intents, the
// energy orb, piles and the map are DOM so text stays crisp at any size.
import { G } from './state.js';
import { CARDS, CARD_TYPES, CHARACTERS, cardDef, cardText } from './cards.js';
import { RELICS, POTIONS } from './relics.js';
import { NODE_INFO, FLOORS, actName, reachableNodes } from './map.js';
import { intentLabel } from './enemies.js';
import { creatureSvg, heroSvg, towerBackdrop } from './art.js';
import { dailySeed } from './rng.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function cardHtml(card, opts = {}) {
  const def = cardDef(card);
  const playable = opts.playable !== false;
  const cls = [
    'card', `card-${def.type}`, `rarity-${def.rarity}`,
    opts.selected ? 'card-selected' : '',
    playable ? '' : 'card-unplayable',
    opts.small ? 'card-small' : '',
  ].join(' ');
  const key = opts.keyHint ? `<span class="card-key">${opts.keyHint}</span>` : '';
  return `<button type="button" class="${cls}" data-act="${opts.act ?? 'card'}" data-index="${opts.index ?? 0}"
      style="--hue:${def.hue}" title="${esc(def.name)} — ${esc(cardText(card))}" ${opts.disabled ? 'disabled' : ''}>
    <span class="card-cost">${def.cost}</span>${key}
    <span class="card-name">${esc(def.name)}${card.up ? '+' : ''}</span>
    <span class="card-art">${def.glyph}</span>
    <span class="card-type">${CARD_TYPES[def.type]} · ${def.rarity}</span>
    <span class="card-text">${esc(cardText(card))}</span>
  </button>`;
}

function hpBar(hp, maxHp, block = 0) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar"><div class="hpfill" style="width:${pct}%"></div>
    <span class="hptext">${hp} / ${maxHp}${block ? ` · 🛡 ${block}` : ''}</span></div>`;
}

function statusChips(list) {
  const chips = list.filter(([, v]) => v > 0)
    .map(([icon, v, title]) => `<span class="chip" title="${title}">${icon} ${v}</span>`).join('');
  return chips ? `<div class="chips">${chips}</div>` : '';
}

function relicBar(run) {
  return `<div class="relic-bar">${run.relics.map((id) =>
    `<span class="relic" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${RELICS[id].glyph}</span>`).join('')}</div>`;
}

function potionBar(run, inCombat) {
  const slots = [];
  for (let i = 0; i < run.potionSlots; i++) {
    const id = run.potions[i];
    if (id) {
      slots.push(`<button type="button" class="potion ${G.selectedPotion === i ? 'potion-selected' : ''}"
        data-act="potion" data-index="${i}" ${inCombat ? '' : 'disabled'}
        title="${esc(POTIONS[id].name)} — ${esc(POTIONS[id].text)}">${POTIONS[id].glyph}</button>`);
    } else slots.push('<span class="potion potion-empty" title="Empty potion slot">·</span>');
  }
  return `<div class="potion-bar">${slots.join('')}</div>`;
}

export function hudHtml() {
  const run = G.run;
  if (!run) return '';
  return `<header class="hud">
    <div class="hud-left">
      <span class="hud-title">🔔 Ashes of the Ninth Bell</span>
      <span class="hud-stat" title="Health">❤ ${run.hp}/${run.maxHp}</span>
      <span class="hud-stat" title="Gold">🪙 ${run.gold}</span>
      <span class="hud-stat" title="Floor">🏰 Floor ${Math.min(run.floor + 1, FLOORS)}/${FLOORS}</span>
      <span class="hud-stat hud-seed" title="Run seed">🌱 ${esc(run.seed)}</span>
    </div>
    <div class="hud-right">
      ${relicBar(run)}${potionBar(run, G.screen === 'combat')}
      <button type="button" class="hud-btn" data-act="deck" title="View your deck (D)">🂠 Deck ${run.deck.length}</button>
      <button type="button" class="hud-btn" data-act="help" title="How to play (H)">?</button>
      <button type="button" class="hud-btn" data-act="mute" title="Toggle sound">${G.muted ? '🔇' : '🔊'}</button>
    </div>
  </header>`;
}

function titleHtml() {
  const chars = CHARACTERS.map((c, i) => `
    <button type="button" class="char-card ${G.characterDraft === i ? 'char-selected' : ''}" data-act="character" data-index="${i}" style="--hue:${c.hue}">
      <span class="char-art">${heroSvg(c.hue)}</span>
      <span class="char-name">${c.glyph} ${esc(c.name)}</span>
      <span class="char-hp">❤ ${c.hp} HP</span>
      <span class="char-blurb">${esc(c.blurb)}</span>
      <span class="char-relic">${RELICS[c.relic].glyph} ${esc(RELICS[c.relic].name)}: ${esc(RELICS[c.relic].text)}</span>
    </button>`).join('');
  return `${towerBackdrop(0)}<main class="screen title-screen">
    <h1 class="game-title">Ashes of the<br><span>Ninth Bell</span></h1>
    <p class="tagline">The tower drowned. Its bells still ring below the water.
      Climb 15 floors of flooded rooms, build a deck of chimes and steel,
      and silence the Drowned Cantor before the ninth bell tolls for you.</p>
    <div class="char-row">${chars}</div>
    <div class="title-controls">
      <label class="seed-label">Seed <input id="seed-input" type="text" maxlength="24"
        placeholder="${dailySeed()}" value="${esc(G.seedDraft)}"></label>
      <button type="button" class="btn btn-big" data-act="start">🔔 Begin the climb</button>
      ${G.hasSave ? '<button type="button" class="btn" data-act="continue">↩ Continue saved run</button>' : ''}
      <button type="button" class="btn btn-ghost" data-act="help">How to play</button>
    </div>
    <p class="title-foot">Keyboard + mouse · 1–9 select a card · E ends the turn · same seed, same tower</p>
  </main>`;
}

function mapHtml() {
  const run = G.run;
  const reachable = new Set(reachableNodes(run).map((n) => `${n.floor}:${n.col}`));
  const visited = new Set(run.visited);
  const rows = [...run.map].reverse().map((row) => {
    const floor = row[0].floor;
    const nodes = row.map((node) => {
      const info = NODE_INFO[node.type];
      const key = `${node.floor}:${node.col}`;
      const isHere = run.position && run.position.floor === node.floor && run.position.col === node.col;
      const canGo = reachable.has(key);
      const was = visited.has(key);
      return `<button type="button" class="map-node ${info.cls} ${canGo ? 'node-reachable' : ''} ${was ? 'node-visited' : ''} ${isHere ? 'node-here' : ''}"
        style="left:${node.x * 100}%" data-act="node" data-floor="${node.floor}" data-col="${node.col}"
        ${canGo ? '' : 'disabled'} title="Floor ${node.floor + 1}: ${info.label}${canGo ? ' — click to enter' : ''}">
        <span class="node-glyph">${info.glyph}</span>
        <span class="node-label">${node.type === 'boss' ? 'BOSS' : info.label}</span>
      </button>`;
    }).join('');
    return `<div class="map-row" data-floor="${floor}"><span class="map-floor">${floor + 1}</span>${nodes}</div>`;
  }).join('');
  // Edge lines as an SVG underlay, computed from node coordinates.
  const lines = [];
  for (const row of run.map) for (const node of row) {
    for (const col of node.next) {
      const above = run.map[node.floor + 1][col];
      const y1 = (((FLOORS - 1 - node.floor) + 0.5) / FLOORS) * 100;
      const y2 = (((FLOORS - 2 - node.floor) + 0.5) / FLOORS) * 100;
      const hot = run.position && run.position.floor === node.floor && run.position.col === node.col;
      lines.push(`<line x1="${node.x * 100}" y1="${y1}" x2="${above.x * 100}" y2="${y2}" class="${hot ? 'edge-hot' : 'edge'}"/>`);
    }
  }
  return `${towerBackdrop(run.floor)}${hudHtml()}<main class="screen map-screen">
    <div class="map-head">
      <h2>${actName(run.floor)}</h2>
      <p>${run.position ? 'Choose your next room. Elites guard relics; rests mend or sharpen.' : 'The gate is open. Choose a room on floor 1 to begin.'}
      The 👑 Cantor waits at the belfry, floor ${FLOORS}.</p>
      <div class="map-legend">${Object.values(NODE_INFO).map((n) => `<span>${n.glyph} ${n.label}</span>`).join('')}</div>
    </div>
    <div class="map-board">
      <svg class="map-edges" viewBox="0 0 100 100" preserveAspectRatio="none">${lines.join('')}</svg>
      ${rows}
    </div>
  </main>`;
}

function enemyHtml(enemy, index) {
  const intent = intentLabel(enemy);
  const targeting = (G.selectedCard >= 0 && cardDef(G.combat.hand[G.selectedCard]).target === 'enemy')
    || (G.selectedPotion >= 0 && POTIONS[G.run.potions[G.selectedPotion]]?.target === 'enemy');
  const floaters = G.floaters.filter((f) => f.slot === index)
    .map((f) => `<span class="floater ${f.cls}">${esc(f.text)}</span>`).join('');
  const flash = Date.now() - (enemy.flash || 0) < 350 ? 'enemy-flash' : '';
  return `<div class="enemy ${enemy.dead ? 'enemy-dead' : ''} ${enemy.boss ? 'enemy-boss' : ''} ${flash}">
    ${enemy.dead ? '' : `<div class="intent ${intent.cls}" title="${esc(intent.title)}">${intent.icon} ${esc(intent.text)}</div>`}
    <button type="button" class="enemy-body ${targeting && !enemy.dead ? 'enemy-targetable' : ''} ${G.targetCursor === index && targeting ? 'enemy-cursor' : ''}"
      data-act="enemy" data-index="${index}" ${enemy.dead ? 'disabled' : ''} title="${esc(enemy.name)}">
      ${creatureSvg(enemy.art, enemy.hue, enemy.boss)}
    </button>
    ${floaters}
    <div class="enemy-name">${enemy.elite ? '💀 ' : ''}${esc(enemy.name)}</div>
    ${hpBar(enemy.hp, enemy.maxHp, enemy.block)}
    ${statusChips([['💪', enemy.str, 'Strength'], ['🎯', enemy.vuln, 'Vulnerable: takes 50% more damage'], ['🪶', enemy.weak, 'Weak: deals 25% less damage'], ['☠', enemy.poison, 'Poison: loses HP each turn']])}
  </div>`;
}

function combatHtml() {
  const run = G.run;
  const c = G.combat;
  const character = CHARACTERS.find((ch) => ch.id === run.characterId);
  const hand = c.hand.map((card, i) => cardHtml(card, {
    index: i, act: 'card', keyHint: i + 1,
    selected: G.selectedCard === i,
    playable: cardDef(card).cost <= c.energy && !c.busy,
  })).join('');
  const playerFloaters = G.floaters.filter((f) => f.slot === 'player')
    .map((f) => `<span class="floater ${f.cls}">${esc(f.text)}</span>`).join('');
  const powers = [
    c.powers.strPerTurn ? `🎵 +${c.powers.strPerTurn} Str/turn` : '',
    c.powers.blockPerTurn ? `🛎 +${c.powers.blockPerTurn} Block/turn` : '',
    c.powers.drawPerTurn ? `🌀 +${c.powers.drawPerTurn} draw/turn` : '',
    c.thorns ? `🌵 Thorns ${c.thorns}` : '',
  ].filter(Boolean).join(' · ');
  const hint = G.selectedCard >= 0
    ? (cardDef(c.hand[G.selectedCard]).target === 'enemy' ? 'Choose a target — click a foe, or ←/→ then Enter. Esc cancels.' : 'Click again to play, Esc cancels.')
    : G.selectedPotion >= 0 ? 'Choose a target for the potion, Esc cancels.'
    : 'Click a card (or press 1–9). Cards aimed at a foe ask for a target.';
  return `${towerBackdrop(run.floor)}${hudHtml()}<main class="screen combat-screen">
    <div class="arena">
      <div class="hero">
        <div class="intent intent-hero" title="Your turn ${c.turn}">${c.busy ? '⏳ Foes act…' : `⚔ Your turn ${c.turn}`}</div>
        <div class="hero-body">${heroSvg(character.hue)}</div>
        ${playerFloaters}
        <div class="enemy-name">${esc(run.characterName)}</div>
        ${hpBar(run.hp, run.maxHp, c.block)}
        ${statusChips([['💪', c.str, 'Strength'], ['🎯', c.playerVuln, 'Vulnerable'], ['🪶', c.playerWeak, 'Weak'], ['☠', c.playerPoison, 'Poison']])}
        ${powers ? `<div class="powers">${powers}</div>` : ''}
      </div>
      <div class="enemies">${c.enemies.map(enemyHtml).join('')}</div>
    </div>
    <div class="combat-log">${G.log.slice(-3).map((l) => `<div>${esc(l)}</div>`).join('')}</div>
    <div class="hand-zone">
      <button type="button" class="pile" data-act="pile" data-pile="draw" title="Draw pile — click to view">
        <span class="pile-count">${c.drawPile.length}</span><span>Draw</span></button>
      <div class="energy-orb" title="Energy: spend it on cards, refills each turn">
        <span class="energy-num">${c.energy}</span><span class="energy-max">/ ${c.maxEnergy}</span>
        <span class="energy-label">ENERGY</span>
      </div>
      <div class="hand">${hand || '<div class="hand-empty">No cards in hand — end the turn.</div>'}</div>
      <div class="hand-side">
        <button type="button" class="btn btn-end" data-act="end-turn" ${c.busy ? 'disabled' : ''}>End Turn ⏎</button>
        <div class="pile-row">
          <button type="button" class="pile pile-small" data-act="pile" data-pile="discard" title="Discard pile">
            <span class="pile-count">${c.discardPile.length}</span><span>Discard</span></button>
          <button type="button" class="pile pile-small" data-act="pile" data-pile="exhaust" title="Exhaust pile (gone this combat)">
            <span class="pile-count">${c.exhaustPile.length}</span><span>Exhaust</span></button>
        </div>
      </div>
    </div>
    <p class="combat-hint">${hint}</p>
  </main>`;
}

function rewardHtml() {
  const p = G.pending;
  const cards = p.picked
    ? '<p class="reward-done">Deck updated. The stairs wait.</p>'
    : `<div class="choice-row">${p.cards.map((card, i) => cardHtml(card, { index: i, act: 'reward-card' })).join('')}</div>
       <button type="button" class="btn btn-ghost" data-act="reward-skip">Skip — keep the deck lean</button>`;
  const extras = [
    p.gold ? `<span class="loot">🪙 +${p.gold} gold</span>` : '',
    p.relic ? `<span class="loot" title="${esc(RELICS[p.relic].text)}">${RELICS[p.relic].glyph} ${esc(RELICS[p.relic].name)} — ${esc(RELICS[p.relic].text)}</span>` : '',
    p.potion ? `<span class="loot" title="${esc(POTIONS[p.potion].text)}">${POTIONS[p.potion].glyph} ${esc(POTIONS[p.potion].name)}</span>` : '',
  ].join('');
  return `${towerBackdrop(G.run.floor)}${hudHtml()}<main class="screen room-screen">
    <h2>${p.kind === 'elite' ? '💀 Elite felled!' : '⚔ Victory!'}</h2>
    <div class="loot-row">${extras}</div>
    <p>Choose a card for your deck:</p>
    ${cards}
    <button type="button" class="btn btn-big" data-act="reward-claim" ${p.picked ? '' : 'disabled'}>Claim spoils & climb →</button>
  </main>`;
}

function shopHtml() {
  const p = G.pending;
  const run = G.run;
  const cards = p.cards.map((item, i) => `<div class="shop-item">
      ${cardHtml(item.card, { index: i, act: 'shop-card', playable: !item.sold && run.gold >= item.price, disabled: item.sold })}
      <div class="price ${run.gold < item.price ? 'price-cant' : ''}">${item.sold ? 'SOLD' : `🪙 ${item.price}`}</div>
    </div>`).join('');
  const deckPicker = p.removing
    ? `<div class="deck-picker"><h3>Choose a card to remove forever</h3>
       <div class="choice-row choice-wrap">${run.deck.map((card, i) => cardHtml(card, { index: i, act: 'shop-remove', small: true })).join('')}</div>
       <button type="button" class="btn btn-ghost" data-act="shop-remove-cancel">Never mind</button></div>`
    : '';
  return `${towerBackdrop(run.floor)}${hudHtml()}<main class="screen room-screen">
    <h2>🪙 The Ferryman’s Stall</h2>
    <p>“Coin for chimes, chimes for coin.” You hold <b>🪙 ${run.gold}</b>.</p>
    <div class="choice-row choice-wrap">${cards}</div>
    <div class="shop-row">
      ${p.relic ? `<button type="button" class="btn" data-act="shop-relic" ${p.relic.sold || run.gold < p.relic.price ? 'disabled' : ''}>
        ${RELICS[p.relic.id].glyph} ${esc(RELICS[p.relic.id].name)} — 🪙 ${p.relic.sold ? 'SOLD' : p.relic.price}
        <small>${esc(RELICS[p.relic.id].text)}</small></button>` : ''}
      <button type="button" class="btn" data-act="shop-potion" ${p.potion.sold || run.gold < p.potion.price ? 'disabled' : ''}>
        ${POTIONS[p.potion.id].glyph} ${esc(POTIONS[p.potion.id].name)} — 🪙 ${p.potion.sold ? 'SOLD' : p.potion.price}
        <small>${esc(POTIONS[p.potion.id].text)}</small></button>
      <button type="button" class="btn" data-act="shop-remove-open" ${p.removed || run.gold < p.removePrice ? 'disabled' : ''}>
        🗑 Remove a card — 🪙 ${p.removed ? 'DONE' : p.removePrice}<small>A lean deck draws its best cards oftener.</small></button>
    </div>
    ${deckPicker}
    <button type="button" class="btn btn-big" data-act="leave-room">Leave the stall →</button>
  </main>`;
}

function restHtml() {
  const p = G.pending;
  const run = G.run;
  if (p.rested) {
    return `${towerBackdrop(run.floor)}${hudHtml()}<main class="screen room-screen">
      <h2>🔥 Rest</h2><p class="room-text">${esc(p.message)}</p>
      <button type="button" class="btn btn-big" data-act="leave-room">Climb on →</button></main>`;
  }
  const upgradable = run.deck.map((card, i) => ({ card, i })).filter(({ card }) => !card.up);
  return `${towerBackdrop(run.floor)}${hudHtml()}<main class="screen room-screen">
    <h2>🔥 A Dry Landing</h2>
    <p class="room-text">A brazier, a whetstone, and a moment the flood cannot reach. Choose one:</p>
    <div class="shop-row">
      <button type="button" class="btn btn-big" data-act="rest-heal">😴 Sleep<small>Heal 30% of Max HP (${Math.round(run.maxHp * 0.3)} HP)</small></button>
    </div>
    <h3>…or sharpen a card (upgrade)</h3>
    <div class="choice-row choice-wrap">${upgradable.map(({ card, i }) => cardHtml(card, { index: i, act: 'rest-upgrade', small: true })).join('') || '<p>Every card already rings true.</p>'}</div>
  </main>`;
}

function eventHtml() {
  const p = G.pending;
  const run = G.run;
  const body = p.resolved
    ? `<p class="room-text">${esc(p.resolved)}</p>
       <button type="button" class="btn btn-big" data-act="leave-room">Climb on →</button>`
    : `<div class="event-choices">${p.event.choices.map((choice, i) => {
        const can = !choice.can || choice.can(run);
        return `<button type="button" class="btn event-choice" data-act="event-choice" data-index="${i}" ${can ? '' : 'disabled'}>
          ${esc(choice.label)}<small>${esc(choice.hint)}</small></button>`;
      }).join('')}</div>`;
  return `${towerBackdrop(run.floor)}${hudHtml()}<main class="screen room-screen">
    <h2>❓ ${esc(p.event.title)}</h2>
    <p class="room-text">${esc(p.event.text)}</p>${body}</main>`;
}

function treasureHtml() {
  const p = G.pending;
  return `${towerBackdrop(G.run.floor)}${hudHtml()}<main class="screen room-screen">
    <h2>🎁 A Sunken Strongbox</h2>
    <div class="treasure-art">${p.claimed ? '📭' : '🧰'}</div>
    ${p.claimed
      ? `<p class="room-text">Taken: 🪙 ${p.gold} gold${p.relic ? ` and the ${RELICS[p.relic].glyph} ${esc(RELICS[p.relic].name)}` : ''}.</p>
         <button type="button" class="btn btn-big" data-act="leave-room">Climb on →</button>`
      : `<p class="room-text">Something glitters inside, guarded only by silt.</p>
         <button type="button" class="btn btn-big" data-act="treasure-claim">Open it</button>`}
  </main>`;
}

function endHtml(won) {
  const run = G.run;
  const mins = Math.max(1, Math.round((Date.now() - run.startedAt) / 60000));
  return `${towerBackdrop(won ? 14 : run.floor)}<main class="screen room-screen end-screen">
    <div class="end-art">${won ? '🔔' : '🌊'}</div>
    <h2>${won ? 'The Ninth Bell Rings True' : 'The Flood Takes Another'}</h2>
    <p class="room-text">${won
      ? 'The Cantor bows, sets down its baton, and sinks. Above the waterline, morning. You climbed the whole drowned tower — the bells are yours now.'
      : `Floor ${run.floor + 1} was one room too far. The tower keeps your deck, your name, and one more un-rung bell.`}</p>
    <div class="stats-grid">
      <div><b>${run.floor + 1}/${FLOORS}</b><span>floors climbed</span></div>
      <div><b>${run.stats.kills}</b><span>foes sunk</span></div>
      <div><b>${run.stats.elites}</b><span>elites felled</span></div>
      <div><b>${run.deck.length}</b><span>cards in deck</span></div>
      <div><b>${run.relics.length}</b><span>relics held</span></div>
      <div><b>${run.stats.damageDealt}</b><span>damage dealt</span></div>
      <div><b>${run.stats.cardsPlayed}</b><span>cards played</span></div>
      <div><b>${mins} min</b><span>run time</span></div>
    </div>
    <p class="hud-seed">Seed 🌱 ${esc(run.seed)} · ${esc(run.characterName)}</p>
    <div class="title-controls">
      <button type="button" class="btn btn-big" data-act="again">🔔 Climb again</button>
      <button type="button" class="btn btn-ghost" data-act="to-title">Title</button>
    </div>
  </main>`;
}

function modalHtml() {
  const m = G.modal;
  if (!m) return '';
  if (m.kind === 'help') {
    return `<div class="modal-backdrop" data-act="modal-close"><div class="modal" role="dialog">
      <h2>How to climb</h2>
      <ul class="help-list">
        <li><b>Goal:</b> climb 15 floors and defeat the Drowned Cantor. Death ends the run.</li>
        <li><b>Combat:</b> you have <b>3 Energy</b> ⚡ each turn and draw 5 cards. Click a card (or press 1–9); cards aimed at a foe then ask you to click the target. <b>E</b> or End Turn passes — foes then act on the <b>intent</b> shown above their heads (⚔ attack, 🛡 block, ☠ curse…).</li>
        <li><b>Block</b> 🛡 absorbs damage and fades at the start of your turn. <b>Vulnerable</b> 🎯 takes +50% damage, <b>Weak</b> 🪶 deals −25%, <b>Poison</b> ☠ ticks each turn, <b>Strength</b> 💪 adds to every hit.</li>
        <li><b>Deckbuilding:</b> after each fight, add 1 of 3 cards (or skip — lean decks are strong). Elites 💀 drop relics. Shops sell cards and remove weak ones. Rests heal or upgrade a card (+).</li>
        <li><b>Potions</b> are free to drink in combat — click one, then a target if it needs one.</li>
        <li><b>Keys:</b> 1–9 card · ←/→ target · Enter confirm · Esc cancel · E end turn · D deck · H help · M mute.</li>
      </ul>
      <button type="button" class="btn btn-big" data-act="modal-close">Back to the tower</button>
    </div></div>`;
  }
  const cards = m.cards.length
    ? `<div class="choice-row choice-wrap">${m.cards.map((card) => cardHtml(card, { small: true, act: 'noop' })).join('')}</div>`
    : '<p>Empty.</p>';
  return `<div class="modal-backdrop" data-act="modal-close"><div class="modal" role="dialog">
    <h2>${esc(m.title)} (${m.cards.length})</h2>${cards}
    <button type="button" class="btn btn-big" data-act="modal-close">Close</button>
  </div></div>`;
}

export function render() {
  const app = document.getElementById('app');
  const screens = {
    title: titleHtml, map: mapHtml, combat: combatHtml, reward: rewardHtml,
    shop: shopHtml, rest: restHtml, event: eventHtml, treasure: treasureHtml,
    over: () => endHtml(false), victory: () => endHtml(true),
  };
  app.innerHTML = (screens[G.screen] ?? titleHtml)();
  document.getElementById('modal-root').innerHTML = modalHtml();
}
