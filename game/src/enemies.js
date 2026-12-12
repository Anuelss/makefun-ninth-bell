// The bestiary of the flooded tower. Each foe has a move cycle; its next
// move is shown as an intent so the player plans around it. Moves:
// {kind:'attack', dmg, hits} {kind:'block', block} {kind:'buff', str}
// {kind:'debuff', weak|vuln|poison} {kind:'summon', of} {kind:'heal'}

export const ENEMIES = {
  gargoyle: { name: 'Drowned Gargoyle', glyph: '🗿', hue: 220, hp: [34, 40], art: 'gargoyle',
    moves: [{ kind: 'attack', dmg: 8 }, { kind: 'block', block: 8 }, { kind: 'attack', dmg: 11 }] },
  eel: { name: 'Bell Eel', glyph: '🐍', hue: 160, hp: [24, 30], art: 'eel',
    moves: [{ kind: 'attack', dmg: 5, hits: 2 }, { kind: 'debuff', weak: 1 }, { kind: 'attack', dmg: 7 }] },
  acolyte: { name: 'Moth Acolyte', glyph: '🦋', hue: 275, hp: [26, 32], art: 'moth',
    moves: [{ kind: 'debuff', vuln: 1 }, { kind: 'attack', dmg: 9 }, { kind: 'buff', str: 2 }] },
  crab: { name: 'Censer Crab', glyph: '🦀', hue: 14, hp: [42, 50], art: 'crab',
    moves: [{ kind: 'block', block: 10 }, { kind: 'attack', dmg: 10 }, { kind: 'attack', dmg: 6, hits: 2 }] },
  choir: { name: 'Choir Husk', glyph: '🎭', hue: 320, hp: [30, 36], art: 'mask',
    moves: [{ kind: 'attack', dmg: 6 }, { kind: 'debuff', poison: 2 }, { kind: 'attack', dmg: 8 }] },
  wisp: { name: 'Lantern Wisp', glyph: '🏮', hue: 45, hp: [20, 25], art: 'wisp',
    moves: [{ kind: 'attack', dmg: 7 }, { kind: 'buff', str: 1 }, { kind: 'attack', dmg: 5, hits: 2 }] },
  knight: { name: 'Rust Knight', glyph: '♞', hue: 28, hp: [48, 56], art: 'knight',
    moves: [{ kind: 'attack', dmg: 12 }, { kind: 'block', block: 12 }, { kind: 'attack', dmg: 7, hits: 2 }] },
  hag: { name: 'Tide Hag', glyph: '🧙', hue: 190, hp: [38, 45], art: 'hag',
    moves: [{ kind: 'debuff', weak: 2 }, { kind: 'attack', dmg: 10 }, { kind: 'heal', heal: 8 }] },
  golem: { name: 'Bell Golem', glyph: '🔔', hue: 40, hp: [58, 66], art: 'golem',
    moves: [{ kind: 'attack', dmg: 14 }, { kind: 'block', block: 14 }, { kind: 'attack', dmg: 9, hits: 2 }] },
  // elites
  organist: { name: 'The Organist', glyph: '🎹', hue: 265, hp: [88, 96], art: 'mask', elite: true,
    moves: [{ kind: 'buff', str: 2 }, { kind: 'attack', dmg: 9, hits: 2 }, { kind: 'debuff', vuln: 2 }, { kind: 'attack', dmg: 16 }] },
  leviathan: { name: 'Cistern Leviathan', glyph: '🐙', hue: 175, hp: [105, 115], art: 'eel', elite: true,
    moves: [{ kind: 'attack', dmg: 13 }, { kind: 'attack', dmg: 6, hits: 3 }, { kind: 'block', block: 16 }, { kind: 'debuff', weak: 2 }] },
  twins: { name: 'Ashen Twin', glyph: '👥', hue: 8, hp: [62, 68], art: 'knight', elite: true,
    moves: [{ kind: 'attack', dmg: 8, hits: 2 }, { kind: 'attack', dmg: 15 }, { kind: 'buff', str: 2 }] },
  // boss
  cantor: { name: 'The Drowned Cantor', glyph: '👑', hue: 285, hp: [190, 190], art: 'cantor', boss: true,
    moves: [
      { kind: 'summon', of: 'choir' },
      { kind: 'attack', dmg: 12, hits: 2 },
      { kind: 'debuff', vuln: 2, weak: 1 },
      { kind: 'attack', dmg: 22 },
      { kind: 'block', block: 20 },
      { kind: 'buff', str: 3 },
    ] },
};

const EARLY = [['gargoyle'], ['eel', 'eel'], ['acolyte'], ['wisp', 'wisp'], ['choir'], ['crab']];
const MID = [['gargoyle', 'eel'], ['knight'], ['hag', 'wisp'], ['choir', 'choir'], ['crab', 'acolyte'], ['golem'], ['eel', 'eel', 'wisp']];
const LATE = [['knight', 'acolyte'], ['golem', 'wisp'], ['hag', 'choir'], ['knight', 'knight'], ['gargoyle', 'gargoyle'], ['crab', 'hag']];
const ELITES = [['organist'], ['leviathan'], ['twins', 'twins']];

export function encounterFor(rng, floor, kind) {
  if (kind === 'boss') return ['cantor'];
  if (kind === 'elite') return [...rng.pick(ELITES)];
  const table = floor <= 4 ? EARLY : floor <= 9 ? MID : LATE;
  return [...rng.pick(table)];
}

export function spawnEnemy(rng, id, floor) {
  const def = ENEMIES[id];
  const scale = 1 + Math.max(0, floor - 1) * 0.045;
  const hp = Math.round(rng.int(def.hp[0], def.hp[1]) * (def.boss ? 1 : scale));
  return {
    id, name: def.name, glyph: def.glyph, hue: def.hue, art: def.art,
    elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0, str: 0, vuln: 0, weak: 0, poison: 0,
    moveIndex: rng.int(0, def.moves.length - 1),
    intent: null, flash: 0, dead: false,
  };
}

export function intentOf(enemy) {
  const move = ENEMIES[enemy.id].moves[enemy.moveIndex % ENEMIES[enemy.id].moves.length];
  return move;
}

export function intentLabel(enemy) {
  const m = intentOf(enemy);
  switch (m.kind) {
    case 'attack': {
      const dmg = Math.max(0, Math.floor((m.dmg + enemy.str) * (enemy.weak > 0 ? 0.75 : 1)));
      return { icon: '⚔', text: m.hits ? `${dmg}×${m.hits}` : `${dmg}`, cls: 'intent-attack', title: `Will attack for ${dmg}${m.hits ? ` ${m.hits} times` : ''}` };
    }
    case 'block': return { icon: '🛡', text: `${m.block}`, cls: 'intent-block', title: `Will gain ${m.block} Block` };
    case 'buff': return { icon: '⬆', text: `+${m.str} Str`, cls: 'intent-buff', title: `Will gain ${m.str} Strength` };
    case 'debuff': {
      const bits = [];
      if (m.weak) bits.push(`${m.weak} Weak`);
      if (m.vuln) bits.push(`${m.vuln} Vuln`);
      if (m.poison) bits.push(`${m.poison} Poison`);
      return { icon: '☠', text: bits.join(' · '), cls: 'intent-debuff', title: `Will apply ${bits.join(', ')}` };
    }
    case 'summon': return { icon: '✦', text: 'Summon', cls: 'intent-buff', title: 'Will summon a Choir Husk' };
    case 'heal': return { icon: '✚', text: `${m.heal}`, cls: 'intent-block', title: `Will heal ${m.heal} HP` };
    default: return { icon: '?', text: '', cls: '', title: '' };
  }
}
