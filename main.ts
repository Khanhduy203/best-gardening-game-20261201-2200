// Sunnybrook Garden — entry program (Node 22, standard library only).
//
// Copies game/ and screenshots/ from this repository into the output
// directory (MAKEFUN_OUTPUT_DIR, else /output) and writes
// /output/dossier.json with buildDossier from vendor/makefun-game.ts.
// Running it twice writes the same bytes both times.

import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000
};

function copyTree(name) {
  const src = join(REPO_ROOT, name);
  if (!existsSync(src)) return;
  cpSync(src, join(OUT_DIR, name), { recursive: true, dereference: false });
}

function main() {
  rmSync(OUT_DIR, { recursive: true, force: true });
  mkdirSync(OUT_DIR, { recursive: true });
  copyTree('game');
  copyTree('screenshots');
  const dossier = buildDossier(OUT_DIR, CAPS);
  writeFileSync(join(OUT_DIR, 'dossier.json'), dossier);
  const gameFiles = readFileSync(join(OUT_DIR, 'game', 'index.html'), 'utf8');
  if (!gameFiles.includes('<title>Sunnybrook Garden')) {
    throw new Error('main.ts: game/index.html is not the Sunnybrook Garden entry');
  }
}

main();
