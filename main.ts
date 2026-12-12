// Ashes of the Ninth Bell — hand-in program.
// Copies game/ and screenshots/ into the output directory and writes the
// dossier the judge reads, using the kit's vendor helper unchanged.
// Deterministic: sorted traversal, no timestamps, no randomness, so two
// runs write byte-identical output.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps this bounty gates on (see RULES.txt): dossier text 160 KiB,
// 3-4 screenshots of at most 256 KiB, game/ at most 993 entries / 48 MiB.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function listFiles(dir: string): string[] {
  const found: string[] = [];
  const walk = (at: string): void => {
    for (const name of readdirSync(at).sort()) {
      const full = join(at, name);
      if (statSync(full).isDirectory()) walk(full);
      else found.push(relative(dir, full));
    }
  };
  walk(dir);
  return found.sort();
}

function copyTree(from: string, to: string): number {
  let bytes = 0;
  for (const rel of listFiles(from)) {
    const dest = join(to, rel);
    mkdirSync(dirname(dest), { recursive: true });
    cpSync(join(from, rel), dest);
    bytes += statSync(join(from, rel)).size;
  }
  return bytes;
}

function main(): void {
  for (const part of ['game', 'screenshots']) {
    rmSync(join(outputDir, part), { recursive: true, force: true });
  }
  mkdirSync(outputDir, { recursive: true });
  const gameBytes = copyTree(join(repoRoot, 'game'), join(outputDir, 'game'));
  const shotBytes = copyTree(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'));
  const dossier = buildDossier(repoRoot, CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  // Read the dossier back and verify it is exactly what the helper wrote,
  // with the screenshots this bounty expects (3 or 4, cover first).
  const written = readFileSync(join(outputDir, 'dossier.json'));
  if (!written.equals(Buffer.from(dossier))) throw new Error('dossier read-back mismatch');
  const shots = listFiles(join(repoRoot, 'screenshots'));
  if (shots.length < 3 || shots.length > 4) throw new Error(`expected 3-4 screenshots, found ${shots.length}`);
  const parsed = JSON.parse(written.toString('utf8')) as { images?: unknown[] };
  if (!Array.isArray(parsed.images) || parsed.images.length !== shots.length) {
    throw new Error('dossier image count does not match screenshots/');
  }
  console.log(`game ${gameBytes} bytes, ${shots.length} screenshots ${shotBytes} bytes, dossier ${dossier.length} bytes`);
}

main();
