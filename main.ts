// FORGED! hand-in program (Node 22, standard library only) — 64 paintings,
// 683 lies, 192 stars, 5 modes, magnifier, blink comparator & evidence
// ledger; the forgery repaints itself every 20 seconds.
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json there with the vendored make.fun library, so the judge reads
// exactly the game that ships in this repo. Locally:
//   MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The platform caps: 160 KiB of source text in the dossier, at most 4
// screenshots of 256 KiB, a game tree of at most 993 entries / 48 MiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
const shots = join(repoRoot, 'screenshots');
if (existsSync(shots)) cpSync(shots, join(outputDir, 'screenshots'), { recursive: true });

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  const shotCount = readdirSync(join(outputDir, 'screenshots')).filter((n) => !n.startsWith('.')).length;
  console.log(`FORGED!: game/, ${shotCount} screenshots and dossier.json (${dossier.length} bytes) written to ${outputDir}`);
  if (shotCount !== 4) console.warn(`FORGED!: expected 4 screenshots (play/map/mirror/results), found ${shotCount}`);
  console.log('64 scenes, 5 modes, 8 kinds of lies. The forgery repaints itself every 20 seconds. Good luck, authenticator.');
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`FORGED!: dossier refused — ${err.message}`);
    console.error('Check screenshot count/size and game/ tree limits, then run again.');
    process.exitCode = 1;
  } else {
    throw err;
  }
}
