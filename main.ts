// The Alvarez Household Ledger — the hand-in program for this entry.
// It runs on Node 22 with only the standard library. Its job is small:
// copy the site in app/ and the screenshots in screenshots/ into the
// output folder, then write dossier.json there using the make.fun
// library vendored under vendor/. The dossier is what the judge reads:
// the screenshots, the first load's files and sizes, and an outline of
// the source. vendor/makefun-frontend.ts is left exactly as the kit
// shipped it, because the scorer rebuilds the dossier with its own
// copy and expects the two to match byte for byte.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the site itself with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// Caps from the competition gate: at most 4 screenshots, each at most
// 256 KiB; app/ at most 993 files and directories and 16 MiB in all;
// the dossier text at most 163,840 bytes. The program itself is
// deterministic: same files in, same bytes out, every run.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
