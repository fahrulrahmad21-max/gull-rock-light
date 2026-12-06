// Gull Rock Light — the hand-in program.
//
// The game itself is the static bundle under game/ (open game/index.html in a
// desktop browser and play; nothing is built and nothing is fetched). This
// program's whole job is to hand that bundle in the way the make.fun game
// harness expects: copy game/ and screenshots/ into the output directory and
// write dossier.json there with the vendored library, after a pre-flight
// survey of my own that weighs and sniffs everything first, so a refusal is
// something I read here — not something the grader keeps to itself.
//
// Run it locally the same way the harness does:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's ceilings, mirrored from the kit's gate so this program refuses
// nothing the scorer would accept and waves through nothing it would refuse:
// dossier text, at most 4 screenshots of at most 256 KiB each, at most 993
// files and 48 MiB under game/, and no game path longer than 1000 bytes.
const CAPS: DossierCaps = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 50_331_648,
  game_path_max_bytes: 1_000,
};

interface Survey {
  gameFiles: number;
  gameBytes: number;
  shots: string[];
  problems: string[];
}

const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG_MAGIC = [0xff, 0xd8, 0xff];

function startsWith(bytes: Buffer, magic: number[]): boolean {
  return magic.every((b, i) => bytes[i] === b);
}

/**
 * Walk a handed-in tree and report what the caps will care about, in my own
 * words: how many files game/ holds and what they weigh, whether index.html
 * is where a browser needs it, and whether every screenshot is a real PNG or
 * JPEG of a legal size. Anything off is collected in `problems`, never thrown.
 */
function survey(dir: string): Survey {
  const found: Survey = { gameFiles: 0, gameBytes: 0, shots: [], problems: [] };
  const gameDir = join(dir, 'game');
  if (!existsSync(gameDir)) {
    found.problems.push('game/ is missing entirely — there is no game to hand in');
    return found;
  }
  const pending = [''];
  let sawIndex = false;
  while (pending.length > 0) {
    const rel = pending.pop()!;
    for (const entry of readdirSync(join(gameDir, rel), { withFileTypes: true })) {
      const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
      if (Buffer.byteLength(path) > (CAPS.game_path_max_bytes ?? 1000)) {
        found.problems.push(`game/${path} has a path over ${CAPS.game_path_max_bytes} bytes`);
      }
      const full = join(gameDir, path);
      if (entry.isDirectory()) pending.push(path);
      else if (entry.isFile()) {
        found.gameFiles += 1;
        found.gameBytes += statSync(full).size;
        if (path === 'index.html') sawIndex = true;
      } else {
        found.problems.push(`game/${path} is not a plain file or directory`);
      }
    }
  }
  if (!sawIndex) found.problems.push('game/index.html is missing — the page a browser opens must sit at game/ root');
  if (found.gameFiles > (CAPS.game_max_files ?? Infinity)) {
    found.problems.push(`game/ holds ${found.gameFiles} files, over the ${CAPS.game_max_files} cap`);
  }
  if (found.gameBytes > (CAPS.game_max_bytes ?? Infinity)) {
    found.problems.push(`game/ weighs ${found.gameBytes} bytes, over the ${CAPS.game_max_bytes} cap`);
  }

  const shotsDir = join(dir, 'screenshots');
  if (!existsSync(shotsDir)) {
    found.problems.push('screenshots/ is missing — the judge compares games by their pictures');
    return found;
  }
  found.shots = readdirSync(shotsDir)
    .filter((name) => !name.startsWith('.'))
    .sort();
  if (found.shots.length === 0) found.problems.push('screenshots/ holds no image at all');
  if (found.shots.length > (CAPS.screenshots?.max ?? 4)) {
    found.problems.push(`screenshots/ holds ${found.shots.length} images, over the ${CAPS.screenshots?.max} cap`);
  }
  for (const name of found.shots) {
    const bytes = readFileSync(join(shotsDir, name));
    if (bytes.length > (CAPS.screenshots?.max_bytes ?? 262_144)) {
      found.problems.push(`screenshots/${name} is ${bytes.length} bytes, over the ${CAPS.screenshots?.max_bytes} cap`);
    }
    if (!startsWith(bytes, PNG_MAGIC) && !startsWith(bytes, JPEG_MAGIC)) {
      found.problems.push(`screenshots/${name} is neither a PNG nor a JPEG`);
    }
  }
  return found;
}

// ---- the hand-in itself ----

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

const before = survey(outputDir);
try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, CAPS));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: dossier refused: ${err.message}`);
  for (const problem of before.problems) console.error(`  survey: ${problem}`);
  process.exitCode = 1;
}

// A keeper signs the log when the work is done: one line saying what was
// handed in, so a local run ends with a receipt instead of silence.
if (process.exitCode !== 1) {
  let planned: string[] = [];
  try {
    planned = (JSON.parse(readFileSync(join(repoRoot, 'shots.json'), 'utf8')) as { name: string }[]).map((s) => s.name);
  } catch {
    planned = [];
  }
  const dossierBytes = statSync(join(outputDir, 'dossier.json')).size;
  const missing = planned.filter((name) => !before.shots.includes(name));
  if (missing.length > 0) console.error(`  survey: shots.json plans ${missing.join(', ')} but screenshots/ does not hold them`);
  console.log(
    `handed in: ${before.gameFiles} game files (${before.gameBytes} bytes), ` +
      `${before.shots.length} screenshots (${before.shots.join(', ')}), dossier ${dossierBytes} bytes -> ${outputDir}`,
  );
}
