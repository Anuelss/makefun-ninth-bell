// Mouse and keyboard input, delegated from data-act attributes.
import { G, refresh, newRun, loadSavedRun, hasSavedRun, clearSave } from './state.js';
import { cardDef } from './cards.js';
import { POTIONS } from './relics.js';
import { playCard, usePotion, endTurn, canPlay, livingEnemies } from './combat.js';
import {
  enterNode, backToMap, pickRewardCard, claimRewardExtras, buyShopCard,
  buyShopRelic, buyShopPotion, removeDeckCard, restHeal, restUpgrade,
  claimTreasure, chooseEvent,
} from './rooms.js';
import { dailySeed } from './rng.js';
import { sfx } from './audio.js';

function selectCard(index) {
  const c = G.combat;
  if (!c || c.busy) return;
  if (!canPlay(index)) { sfx('click'); return; }
  const def = cardDef(c.hand[index]);
  G.selectedPotion = -1;
  if (def.target === 'enemy') {
    G.selectedCard = G.selectedCard === index ? -1 : index;
    const first = c.enemies.findIndex((e) => !e.dead);
    G.targetCursor = first;
    sfx('click');
    refresh();
  } else {
    playCard(index);
  }
}

function clickEnemy(index) {
  if (G.selectedCard >= 0) { playCard(G.selectedCard, index); return; }
  if (G.selectedPotion >= 0) { usePotion(G.selectedPotion, index); return; }
  G.targetCursor = index;
  refresh();
}

export function handleAction(act, el) {
  const index = Number(el?.dataset.index ?? -1);
  switch (act) {
    case 'character': G.characterDraft = index; sfx('click'); refresh(); break;
    case 'start': {
      const input = document.getElementById('seed-input');
      const seed = (input?.value.trim() || G.seedDraft.trim() || dailySeed());
      clearSave();
      newRun(seed, G.characterDraft);
      sfx('relic');
      refresh();
      break;
    }
    case 'continue': if (loadSavedRun()) refresh(); break;
    case 'again': {
      const seed = `${G.run.seed}-again`;
      const charIndex = ['bellringer', 'tidecaller', 'ashwarden'].indexOf(G.run.characterId);
      clearSave();
      newRun(seed, Math.max(0, charIndex));
      refresh();
      break;
    }
    case 'to-title': G.screen = 'title'; G.hasSave = hasSavedRun(); refresh(); break;
    case 'node': enterNode(Number(el.dataset.floor), Number(el.dataset.col)); sfx('click'); break;
    case 'card': selectCard(index); break;
    case 'enemy': clickEnemy(index); break;
    case 'potion': {
      const id = G.run.potions[index];
      if (!id || G.screen !== 'combat') break;
      if (POTIONS[id].target === 'enemy') {
        G.selectedPotion = G.selectedPotion === index ? -1 : index;
        G.selectedCard = -1;
        G.targetCursor = G.combat.enemies.findIndex((e) => !e.dead);
        refresh();
      } else usePotion(index);
      break;
    }
    case 'end-turn': endTurn(); break;
    case 'pile': {
      const c = G.combat;
      const piles = { draw: ['Draw pile', c.drawPile], discard: ['Discard pile', c.discardPile], exhaust: ['Exhaust pile', c.exhaustPile] };
      const [title, cards] = piles[el.dataset.pile];
      G.modal = { kind: 'pile', title, cards: [...cards].sort((a, b) => a.id.localeCompare(b.id)) };
      refresh();
      break;
    }
    case 'deck':
      if (G.run) { G.modal = { kind: 'pile', title: 'Your deck', cards: [...G.run.deck].sort((a, b) => a.id.localeCompare(b.id)) }; refresh(); }
      break;
    case 'help': G.modal = { kind: 'help' }; refresh(); break;
    case 'modal-close': G.modal = null; refresh(); break;
    case 'mute': G.muted = !G.muted; refresh(); break;
    case 'reward-card': pickRewardCard(index); break;
    case 'reward-skip': pickRewardCard(-1); break;
    case 'reward-claim': claimRewardExtras(); break;
    case 'shop-card': buyShopCard(index); break;
    case 'shop-relic': buyShopRelic(); break;
    case 'shop-potion': buyShopPotion(); break;
    case 'shop-remove-open': G.pending.removing = true; refresh(); break;
    case 'shop-remove-cancel': G.pending.removing = false; refresh(); break;
    case 'shop-remove': removeDeckCard(index); break;
    case 'rest-heal': restHeal(); break;
    case 'rest-upgrade': restUpgrade(index); break;
    case 'treasure-claim': claimTreasure(); break;
    case 'event-choice': chooseEvent(index); break;
    case 'leave-room': backToMap(); break;
    default: break;
  }
}

export function installInput() {
  document.addEventListener('click', (event) => {
    const el = event.target.closest('[data-act]');
    if (!el || el.disabled) return;
    if (el.dataset.act === 'modal-close' && event.target.closest('.modal') && !event.target.closest('button')) return;
    handleAction(el.dataset.act, el);
  });
  document.addEventListener('keydown', (event) => {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') {
      if (event.key === 'Enter') handleAction('start', null);
      return;
    }
    if (event.key === 'Escape') {
      if (G.modal) { G.modal = null; refresh(); }
      else { G.selectedCard = -1; G.selectedPotion = -1; refresh(); }
      return;
    }
    const key = event.key.toLowerCase();
    if (key === 'h') { G.modal = { kind: 'help' }; refresh(); return; }
    if (key === 'm') { G.muted = !G.muted; refresh(); return; }
    if (key === 'd' && G.run) { handleAction('deck', null); return; }
    if (G.screen !== 'combat' || !G.combat) return;
    if (key >= '1' && key <= '9') { selectCard(Number(key) - 1); return; }
    if (key === 'e' || key === ' ') { event.preventDefault(); endTurn(); return; }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      const alive = livingEnemies().map((e) => G.combat.enemies.indexOf(e));
      if (!alive.length) return;
      const at = alive.indexOf(G.targetCursor);
      const next = event.key === 'ArrowRight'
        ? alive[(at + 1) % alive.length]
        : alive[(at - 1 + alive.length) % alive.length];
      G.targetCursor = next;
      refresh();
      return;
    }
    if (event.key === 'Enter') {
      if (G.selectedCard >= 0) playCard(G.selectedCard, G.targetCursor);
      else if (G.selectedPotion >= 0) usePotion(G.selectedPotion, G.targetCursor);
    }
  });
}
