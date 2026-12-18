import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { tempRepo, put } from './helpers.mjs';
import { initialize } from '../src/init.mjs';
import { loadConfig } from '../src/config.mjs';
import { scan } from '../src/scanner.mjs';
import { createPlan, writePlan } from '../src/plan.mjs';

test('cleanup planning is non-destructive and writes staged campaign', () => {
  const root = tempRepo(); initialize(root, { existing: true });
  put(root, 'src/Widget-v2.ts', 'export const x = 1;\n');
  const original = fs.readFileSync(path.join(root, 'src/Widget-v2.ts'), 'utf8');
  const plan = createPlan(scan(root, loadConfig(root)));
  writePlan(root, plan);
  assert.ok(plan.phases.length >= 1);
  assert.ok(fs.existsSync(path.join(root, '.greenroom/cleanup-plan.md')));
  assert.equal(fs.readFileSync(path.join(root, 'src/Widget-v2.ts'), 'utf8'), original);
});

test('a duplicate-file batch plans a delete for every copy but the first sorted path', () => {
  const root = tempRepo(); initialize(root, { existing: true });
  const body = 'export function sumEvenNumbers(values) { let total = 0; for (const v of values) { if (v % 2 === 0) total += v; } return total; }\n';
  put(root, 'src/beta-util.mjs', body);
  put(root, 'src/alpha-util.mjs', body);
  const plan = createPlan(scan(root, loadConfig(root)));
  const phase = plan.phases.find((p) => p.rule === 'duplication/file');
  assert.ok(phase, 'duplication/file phase exists');
  const mutations = phase.batches.flatMap((b) => b.plannedMutations);
  assert.deepEqual(mutations.map((m) => [m.type, m.targetPath]), [['delete', 'src/beta-util.mjs']]);
  assert.ok(mutations[0].reason.includes('src/alpha-util.mjs'), 'the reason names the kept copy');
});
