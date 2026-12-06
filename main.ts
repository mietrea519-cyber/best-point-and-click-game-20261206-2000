// The Keeper's Last Light — hand-in script (Node 22, standard library only).
// The game itself is plain static files under game/ (game/index.html plus its
// ES modules, no library, no network request). This program hands it in: it
// copies game/ and screenshots/ from beside this file into the output
// directory and writes /output/dossier.json there with buildDossier from the
// kit's vendored library, so the judge reads exactly the files in this
// repository. Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in
// for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the game locally with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for a game entry, from the competition's gate: the text
// cap that shapes the dossier, at most 4 screenshots of 256 KiB each, and the
// game/ tree caps (993 entries, 48 MiB, no path over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

// Walk a directory tree the way the dossier builder does, collecting every
// plain file with its path (relative, '/'-separated) and size. Directories
// are counted as entries too; anything that is neither file nor directory is
// reported by name so the caller can refuse it.
function walkTree(root: string): { files: { path: string; bytes: number }[]; entries: number; problems: string[] } {
  const files: { path: string; bytes: number }[] = [];
  const problems: string[] = [];
  let entries = 0;
  const stack: string[] = [''];
  while (stack.length > 0) {
    const rel = stack.pop()!;
    let listing;
    try {
      listing = readdirSync(rel === '' ? root : join(root, rel), { withFileTypes: true });
    } catch {
      problems.push(`${rel === '' ? root : rel} cannot be read`);
      continue;
    }
    for (const entry of listing) {
      const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
      entries++;
      const full = join(root, path);
      if (entry.isDirectory()) stack.push(path);
      else if (entry.isFile()) files.push({ path, bytes: lstatSync(full).size });
      else problems.push(`${path} is a symbolic link or special file, not a plain file`);
    }
  }
  return { files, entries, problems };
}

// Every reason the dossier builder would refuse this hand-in, one line each,
// found by re-checking the caps here instead of stopping at the first one the
// builder meets. Only used to explain a refusal; the happy path never calls it.
function listRefusals(dir: string): string[] {
  const found: string[] = [];
  const tree = walkTree(join(dir, 'game'));
  found.push(...tree.problems.map((p) => `dossier: game/${p}`));
  const longPaths = tree.files.map((f) => f.path).filter((p) => Buffer.byteLength(p) > caps.game_path_max_bytes);
  for (const p of longPaths.slice(0, 5)) found.push(`dossier cap: game/${p} is over ${caps.game_path_max_bytes} bytes long`);
  if (longPaths.length > 5) found.push(`dossier cap: ... and ${longPaths.length - 5} more paths over ${caps.game_path_max_bytes} bytes`);
  if (tree.entries > caps.game_max_files) found.push(`dossier cap: game/ has ${tree.entries} files and directories (max ${caps.game_max_files})`);
  const totalBytes = tree.files.reduce((sum, f) => sum + f.bytes, 0);
  if (totalBytes > caps.game_max_bytes) found.push(`dossier cap: game/ comes to ${totalBytes} bytes (max ${caps.game_max_bytes})`);
  const index = tree.files.find((f) => f.path === 'index.html');
  if (index === undefined) found.push('dossier: game/index.html is missing (the page a browser opens, at game/\'s root)');
  else if (index.bytes > 1048576) found.push(`dossier cap: game/index.html is ${index.bytes} bytes (max 1048576)`);

  const shotsDir = join(dir, 'screenshots');
  let shots: string[] = [];
  try {
    shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
  } catch {
    found.push('dossier: screenshots/ is missing or not a directory (it holds the PNG or JPEG screenshots, the first by name the cover)');
  }
  if (shots.length === 0) found.push('dossier: screenshots/ holds no image (the first by name is the cover)');
  if (shots.length > caps.screenshots.max) found.push(`dossier cap: screenshots/ has ${shots.length} files (max ${caps.screenshots.max})`);
  for (const name of shots) {
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) found.push(`dossier: screenshots/${name} has a name outside letters, digits and . _ -`);
    const bytes = lstatSync(join(shotsDir, name)).size;
    if (bytes > caps.screenshots.max_bytes) found.push(`dossier cap: screenshots/${name} is ${bytes} bytes (max ${caps.screenshots.max_bytes})`);
  }
  return found;
}

mkdirSync(out, { recursive: true });
copyTree(join(here, 'game'), join(out, 'game'));
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('dossier.json written to', out);
} catch (err) {
  if (err instanceof DossierError) {
    // buildDossier stops at its first refusal; print every one found here,
    // each with the cap it breaks. The grader keeps a run's output from you,
    // so a local run (above) is where you read this before you submit.
    console.error('main.ts: no dossier.json written: buildDossier refuses this entry:');
    for (const line of listRefusals(out)) console.error(`  ${line}`);
    console.error(`(buildDossier stopped at the first it met: ${err.message})`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
