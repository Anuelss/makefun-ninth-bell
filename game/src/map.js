// The tower map: 15 floors of branching rooms ending in the boss.
// Row 0 is the flooded gate; row 14 is the belfry. Edges only climb.

export const FLOORS = 15;
export const NODE_INFO = {
  battle:   { glyph: '⚔', label: 'Battle', cls: 'node-battle' },
  elite:    { glyph: '💀', label: 'Elite', cls: 'node-elite' },
  rest:     { glyph: '🔥', label: 'Rest', cls: 'node-rest' },
  shop:     { glyph: '🪙', label: 'Shop', cls: 'node-shop' },
  event:    { glyph: '❓', label: 'Mystery', cls: 'node-event' },
  treasure: { glyph: '🎁', label: 'Treasure', cls: 'node-treasure' },
  boss:     { glyph: '👑', label: 'The Drowned Cantor', cls: 'node-boss' },
};

const LANES = 5;
const laneX = (lane) => 0.17 + (0.66 * lane) / (LANES - 1);

export function generateMap(rng) {
  // Five walkers climb lane by lane; the rooms they step on become the map,
  // so paths branch and merge like a real tower stairwell.
  const grid = Array.from({ length: FLOORS - 2 }, () => new Map());
  const links = new Set();
  for (let walker = 0; walker < 9; walker++) {
    let lane = rng.int(0, LANES - 1);
    for (let floor = 0; floor < FLOORS - 2; floor++) {
      if (!grid[floor].has(lane)) {
        grid[floor].set(lane, { floor, lane, x: laneX(lane), type: 'battle', nextLanes: new Set() });
      }
      if (floor === FLOORS - 3) break;
      const step = rng.weighted([[-1, 3], [0, 5], [1, 3]]);
      const nextLane = Math.max(0, Math.min(LANES - 1, lane + step));
      links.add(`${floor}:${lane}>${nextLane}`);
      lane = nextLane;
    }
  }
  const rows = grid.map((lanes) => [...lanes.values()].sort((a, b) => a.lane - b.lane));
  for (const row of rows) row.forEach((node, col) => { node.col = col; });
  for (const link of links) {
    const [from, to] = link.split('>');
    const [floor, lane] = from.split(':').map(Number);
    const node = rows[floor].find((n) => n.lane === lane);
    const above = rows[floor + 1].findIndex((n) => n.lane === Number(to));
    if (node && above >= 0 && !node.nextLanes.has(above)) node.nextLanes.add(above);
  }
  for (const row of rows) for (const node of row) {
    node.next = [...node.nextLanes].sort((a, b) => a - b);
    delete node.nextLanes;
    delete node.lane;
  }
  // The last climb: every floor-13 room leads to the rest landing, then boss.
  for (const node of rows[FLOORS - 3]) node.next = [0];
  rows.push([{ floor: FLOORS - 2, col: 0, x: 0.5, type: 'rest', next: [0] }]);
  rows.push([{ floor: FLOORS - 1, col: 0, x: 0.5, type: 'boss', next: [] }]);
  assignTypes(rng, rows);
  return rows;
}

function assignTypes(rng, rows) {
  for (let floor = 1; floor < FLOORS - 2; floor++) {
    for (const node of rows[floor]) {
      if (floor === 7) { node.type = 'treasure'; continue; }
      const weights = [
        ['battle', 46], ['event', 16], ['rest', floor >= 4 ? 12 : 4],
        ['shop', 10], ['elite', floor >= 5 ? 14 : 0],
      ].filter(([, w]) => w > 0);
      node.type = rng.weighted(weights);
    }
    // Keep a floor from being all elites or all rests.
    const types = rows[floor].map((n) => n.type);
    if (types.every((t) => t === 'elite')) rows[floor][0].type = 'battle';
    if (types.every((t) => t === 'rest')) rows[floor][0].type = 'event';
  }
}

export function reachableNodes(run) {
  if (!run.position) return run.map[0].map((n) => ({ floor: 0, col: n.col }));
  const node = run.map[run.position.floor][run.position.col];
  return node.next.map((col) => ({ floor: run.position.floor + 1, col }));
}

export function actName(floor) {
  if (floor <= 4) return 'I · The Flooded Nave';
  if (floor <= 9) return 'II · The Choir Loft';
  return 'III · The Belfry';
}
