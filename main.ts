// rubiks-cube-solver-01 entry: two-phase search that keeps looking for shorter solutions within a fixed node budget.
// It counts nodes, never the clock, so two runs over the same set write the same bytes.
// Local run on the practice set:
//   mkdir -p out && MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// A fixed node budget per instance: work-based, not clock-based, so the run is deterministic. The search always
// reaches a first solution (well inside the budget) and then goes on for shorter ones until the budget is spent.
const NODES = 30_000_000;

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  let { moves } = solve(cube, { maxLength: 22, nodes: NODES });
  if (moves === null) ({ moves } = solve(cube, { maxLength: 22, first: true }));
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
}
