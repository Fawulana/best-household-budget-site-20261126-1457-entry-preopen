// Hearth Ledger — the hand-in program (Node 22, standard library only).
// It copies the site (app/) and its screenshots (screenshots/) from beside
// this file into the output directory and writes output/dossier.json, the
// summary the judge reads, using the vendored make.fun library.
//
// The program is deterministic: the same repository always produces the
// same bytes. It reads nothing from the network and writes nothing outside
// the output directory. Outside the grader, MAKEFUN_OUTPUT_DIR stands in
// for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// The caps match the scorer's: at most 4 screenshots of 256 KiB each, at
// most 993 files / 16 MiB in app/, and the dossier text capped at 160 KiB.
// buildDossier refuses anything past those limits, so a bad hand-in fails
// loudly here instead of silently passing the gate.
writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
