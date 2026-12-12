// Original SVG art, drawn by code: flooded-tower creatures and scenery.
// Every foe is a layered silhouette with glowing eyes; hue comes from data.

function eyes(x1, x2, y, r, color) {
  return `<circle cx="${x1}" cy="${y}" r="${r}" fill="${color}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${color}"/>`;
}

export function creatureSvg(art, hue, boss = false) {
  const body = `hsl(${hue} 38% ${boss ? 30 : 34}%)`;
  const dark = `hsl(${hue} 45% 18%)`;
  const glow = `hsl(${(hue + 140) % 360} 95% 68%)`;
  const parts = {
    gargoyle: `
      <path d="M18 58 Q2 30 14 12 Q30 26 36 44 Z" fill="${dark}"/>
      <path d="M102 58 Q118 30 106 12 Q90 26 84 44 Z" fill="${dark}"/>
      <ellipse cx="60" cy="78" rx="30" ry="34" fill="${body}"/>
      <circle cx="60" cy="42" r="21" fill="${body}"/>
      <path d="M44 28 L38 8 L52 22 Z M76 28 L82 8 L68 22 Z" fill="${dark}"/>
      ${eyes(52, 68, 42, 3.4, glow)}
      <path d="M50 56 Q60 62 70 56 L66 64 L60 58 L54 64 Z" fill="#e8e3d3"/>
      <path d="M34 104 l-6 12 M86 104 l6 12" stroke="${dark}" stroke-width="7" stroke-linecap="round"/>`,
    eel: `
      <path d="M14 104 Q40 66 62 88 Q86 112 98 66 Q104 40 88 26" fill="none" stroke="${body}" stroke-width="19" stroke-linecap="round"/>
      <path d="M14 104 Q40 66 62 88 Q86 112 98 66" fill="none" stroke="${dark}" stroke-width="19" stroke-linecap="round" stroke-dasharray="4 14" opacity=".55"/>
      <circle cx="88" cy="28" r="17" fill="${body}"/>
      <path d="M76 16 L66 2 L84 10 Z M98 14 L106 0 L104 16 Z" fill="${dark}"/>
      ${eyes(82, 95, 27, 3.2, glow)}
      <path d="M80 40 Q90 46 99 39" stroke="#e8e3d3" stroke-width="3" fill="none"/>`,
    moth: `
      <ellipse cx="28" cy="52" rx="27" ry="38" fill="${dark}" transform="rotate(-24 28 52)"/>
      <ellipse cx="92" cy="52" rx="27" ry="38" fill="${dark}" transform="rotate(24 92 52)"/>
      <ellipse cx="30" cy="88" rx="18" ry="24" fill="${body}" opacity=".8" transform="rotate(-18 30 88)"/>
      <ellipse cx="90" cy="88" rx="18" ry="24" fill="${body}" opacity=".8" transform="rotate(18 90 88)"/>
      <ellipse cx="60" cy="72" rx="13" ry="40" fill="${body}"/>
      <circle cx="60" cy="30" r="13" fill="${body}"/>
      <path d="M54 20 Q42 4 32 6 M66 20 Q78 4 88 6" stroke="${dark}" stroke-width="3.5" fill="none"/>
      ${eyes(55, 65, 30, 3, glow)}`,
    crab: `
      <ellipse cx="60" cy="76" rx="38" ry="27" fill="${body}"/>
      <path d="M28 60 Q6 44 10 22 Q30 24 36 46 Z M92 60 Q114 44 110 22 Q90 24 84 46 Z" fill="${dark}"/>
      <path d="M30 96 l-18 14 M44 102 l-10 16 M90 96 l18 14 M76 102 l10 16" stroke="${dark}" stroke-width="6" stroke-linecap="round"/>
      <path d="M50 52 v-16 M70 52 v-16" stroke="${body}" stroke-width="5"/>
      ${eyes(50, 70, 32, 4.4, glow)}
      <path d="M44 84 Q60 92 76 84" stroke="${dark}" stroke-width="4" fill="none"/>`,
    mask: `
      <path d="M60 8 Q96 18 92 58 Q88 98 60 116 Q32 98 28 58 Q24 18 60 8Z" fill="${body}"/>
      <path d="M60 8 Q96 18 92 58 Q90 80 78 96 Q92 52 60 8Z" fill="${dark}" opacity=".6"/>
      <ellipse cx="46" cy="48" rx="8" ry="11" fill="#0b0e1a"/>
      <ellipse cx="74" cy="48" rx="8" ry="11" fill="#0b0e1a"/>
      ${eyes(46, 74, 48, 2.8, glow)}
      <ellipse cx="60" cy="82" rx="11" ry="15" fill="#0b0e1a"/>
      <path d="M34 22 Q60 6 86 22" stroke="${glow}" stroke-width="3" fill="none" opacity=".8"/>`,
    wisp: `
      <path d="M60 6 Q86 34 82 64 Q78 96 60 118 Q42 96 38 64 Q34 34 60 6Z" fill="${body}" opacity=".92"/>
      <path d="M60 26 Q74 46 71 68 Q68 88 60 100 Q52 88 49 68 Q46 46 60 26Z" fill="${glow}" opacity=".75"/>
      ${eyes(52, 68, 56, 3.4, '#141126')}
      <path d="M44 30 Q30 44 34 62 M76 30 Q90 44 86 62" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    knight: `
      <path d="M34 118 L40 62 Q60 50 80 62 L86 118 Z" fill="${body}"/>
      <path d="M40 62 Q60 50 80 62 L82 84 Q60 74 38 84Z" fill="${dark}"/>
      <path d="M42 44 Q42 14 60 12 Q78 14 78 44 L74 58 H46Z" fill="${body}"/>
      <path d="M60 12 Q86 2 92 22 Q76 20 66 30Z" fill="${dark}"/>
      <rect x="48" y="36" width="24" height="5" rx="2.5" fill="#0b0e1a"/>
      ${eyes(54, 66, 38.5, 2, glow)}
      <path d="M88 118 L96 40" stroke="#cfd6e4" stroke-width="5" stroke-linecap="round"/>
      <path d="M96 40 l4 -14 l6 12Z" fill="#e8eefc"/>`,
    hag: `
      <path d="M30 118 Q34 66 60 58 Q86 66 90 118Z" fill="${body}"/>
      <circle cx="60" cy="42" r="19" fill="hsl(${hue} 30% 52%)"/>
      <path d="M38 34 Q60 2 84 32 L96 40 Q60 26 26 42Z" fill="${dark}"/>
      <path d="M44 56 Q38 84 46 104 M76 56 Q82 84 74 104" stroke="${dark}" stroke-width="6" fill="none"/>
      ${eyes(53, 67, 42, 3, glow)}
      <path d="M52 54 Q60 58 68 53" stroke="#2a1430" stroke-width="3" fill="none"/>
      <path d="M92 118 L84 48" stroke="${dark}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="84" cy="42" r="7" fill="${glow}"/>`,
    golem: `
      <path d="M34 104 Q30 46 60 30 Q90 46 86 104Z" fill="${body}"/>
      <path d="M28 104 h64 l6 14 H22Z" fill="${dark}"/>
      <rect x="52" y="14" width="16" height="18" rx="4" fill="${dark}"/>
      <circle cx="60" cy="12" r="8" fill="${dark}"/>
      ${eyes(50, 70, 58, 3.6, glow)}
      <path d="M44 82 Q60 90 76 82" stroke="${dark}" stroke-width="5" fill="none"/>
      <circle cx="60" cy="98" r="7" fill="${glow}"/>
      <path d="M34 62 Q16 74 18 96 M86 62 Q104 74 102 96" stroke="${body}" stroke-width="13" fill="none" stroke-linecap="round"/>`,
    cantor: `
      <path d="M26 120 Q30 58 60 50 Q90 58 94 120Z" fill="${body}"/>
      <path d="M30 78 Q60 64 90 78 L92 96 Q60 84 28 96Z" fill="${dark}"/>
      <path d="M60 4 Q94 14 90 50 Q86 82 60 96 Q34 82 30 50 Q26 14 60 4Z" fill="hsl(${hue} 26% 62%)"/>
      <path d="M34 18 L26 0 L44 12 L60 -4 L76 12 L94 0 L86 18 Q60 8 34 18Z" fill="hsl(46 85% 55%)" transform="translate(0 8)"/>
      <ellipse cx="47" cy="42" rx="7" ry="10" fill="#0b0e1a"/>
      <ellipse cx="73" cy="42" rx="7" ry="10" fill="#0b0e1a"/>
      ${eyes(47, 73, 42, 2.6, glow)}
      <ellipse cx="60" cy="70" rx="10" ry="14" fill="#0b0e1a"/>
      <path d="M94 92 L116 34" stroke="#e8e3d3" stroke-width="4" stroke-linecap="round"/>
      <circle cx="117" cy="31" r="5" fill="${glow}"/>`,
  };
  return `<svg viewBox="0 0 120 124" class="creature-svg" role="img" aria-hidden="true">${parts[art] ?? parts.gargoyle}</svg>`;
}

export function heroSvg(hue) {
  return `<svg viewBox="0 0 120 124" class="creature-svg" role="img" aria-hidden="true">
    <path d="M32 120 Q36 64 60 56 Q84 64 88 120Z" fill="hsl(${hue} 42% 30%)"/>
    <path d="M36 84 Q60 72 84 84 L86 102 Q60 92 34 102Z" fill="hsl(${hue} 48% 20%)"/>
    <circle cx="60" cy="40" r="18" fill="hsl(32 45% 68%)"/>
    <path d="M40 36 Q44 12 60 10 Q76 12 80 36 Q70 24 60 24 Q50 24 40 36Z" fill="hsl(${hue} 50% 18%)"/>
    <circle cx="53" cy="41" r="2.6" fill="#1c1430"/><circle cx="67" cy="41" r="2.6" fill="#1c1430"/>
    <path d="M54 52 Q60 55 66 52" stroke="#7a4a3a" stroke-width="2.6" fill="none"/>
    <path d="M86 78 Q102 66 100 48" stroke="hsl(32 45% 62%)" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M92 50 Q92 30 102 28 Q112 30 112 50Z" fill="hsl(46 85% 52%)"/>
    <rect x="90" y="50" width="24" height="5" rx="2" fill="hsl(46 70% 38%)"/>
    <circle cx="102" cy="60" r="4" fill="hsl(46 85% 45%)"/>
    <path d="M34 78 Q20 88 24 104" stroke="hsl(${hue} 42% 26%)" stroke-width="9" fill="none" stroke-linecap="round"/>
  </svg>`;
}

export function towerBackdrop(floor) {
  const warmth = Math.min(1, floor / 14);
  const sky = `hsl(${232 - warmth * 60} 45% ${13 + warmth * 5}%)`;
  return `<div class="backdrop" style="--sky:${sky}" aria-hidden="true">
    <div class="arch arch-a"></div><div class="arch arch-b"></div><div class="arch arch-c"></div>
    <div class="great-bell">🔔</div>
    <div class="flood"></div>
    <div class="motes">${'<i></i>'.repeat(14)}</div>
  </div>`;
}
