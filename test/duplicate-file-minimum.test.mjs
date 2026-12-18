import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tempRepo, put } from './helpers.mjs';
import { initialize } from '../src/init.mjs';
import { loadConfig } from '../src/config.mjs';
import { scan } from '../src/scanner.mjs';

const dupes = (root) => scan(root, loadConfig(root)).violations.filter((v) => v.rule === 'duplication/file');

test('two identical files above the minimum size are flagged as duplicates', () => {
  const root = tempRepo(); initialize(root, { existing: true });
  const body = 'export const total = (a, b) => a + b; // sum two numbers\n';
  put(root, 'src/alpha-math.mjs', body);
  put(root, 'src/beta-math.mjs', body);
  const hits = dupes(root);
  assert.equal(hits.length, 1, JSON.stringify(hits.map((h) => h.message)));
  assert.deepEqual([...hits[0].paths].sort(), ['src/alpha-math.mjs', 'src/beta-math.mjs']);
});

test('two identical one-line files under the minimum are not flagged', () => {
  const root = tempRepo(); initialize(root, { existing: true });
  put(root, 'src/dup-a.mjs', 'export const a = 1;\n');
  put(root, 'src/dup-b.mjs', 'export const a = 1;\n');
  assert.deepEqual(dupes(root).map((v) => v.message), []);
});

test('duplicateFiles.minChars in .greenroom.json lowers the minimum', () => {
  const root = tempRepo(); initialize(root, { existing: true });
  const cfgPath = `${root}/.greenroom.json`;
  const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  cfg.duplicateFiles = { minChars: 10 };
  fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2));
  put(root, 'src/dup-a.mjs', 'export const a = 1;\n');
  put(root, 'src/dup-b.mjs', 'export const a = 1;\n');
  assert.equal(dupes(root).length, 1);
});
