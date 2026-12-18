import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { tempRepo, put } from './helpers.mjs';
import { initialize } from '../src/init.mjs';
import { loadConfig } from '../src/config.mjs';
import { scan } from '../src/scanner.mjs';

const naming = (root) => scan(root, loadConfig(root)).violations.filter((v) => v.rule === 'naming/suspicious');

function repo(files, extraConfig = {}) {
  const root = tempRepo();
  initialize(root, { existing: true });
  for (const [rel, body] of Object.entries(files)) put(root, rel, body);
  if (Object.keys(extraConfig).length > 0) {
    const cfg = JSON.parse(readFileSync(`${root}/.greenroom.json`, 'utf8'));
    Object.assign(cfg, extraConfig);
    writeFileSync(`${root}/.greenroom.json`, JSON.stringify(cfg, null, 2));
  }
  return root;
}

test('a bare fix.mjs file is flagged as suspicious', () => {
  const root = repo({
    'src/fix.mjs': 'export const a = 1;\n'
  });
  const hits = naming(root);
  assert.equal(hits.length, 1, JSON.stringify(hits.map((h) => h.message)));
  assert.ok(hits[0].paths.includes('src/fix.mjs'), 'fix.mjs should be flagged');
});

test('a bare copy.mjs file is flagged as suspicious', () => {
  const root = repo({
    'src/copy.mjs': 'export const a = 1;\n'
  });
  const hits = naming(root);
  assert.equal(hits.length, 1, JSON.stringify(hits.map((h) => h.message)));
  assert.ok(hits[0].paths.includes('src/copy.mjs'), 'copy.mjs should be flagged');
});

test('a bare final.mjs file is flagged as suspicious', () => {
  const root = repo({
    'src/final.mjs': 'export const a = 1;\n'
  });
  const hits = naming(root);
  assert.equal(hits.length, 1, JSON.stringify(hits.map((h) => h.message)));
  assert.ok(hits[0].paths.includes('src/final.mjs'), 'final.mjs should be flagged');
});

test('a bare tmp.mjs file is flagged as suspicious', () => {
  const root = repo({
    'src/tmp.mjs': 'export const a = 1;\n'
  });
  const hits = naming(root);
  assert.equal(hits.length, 1, JSON.stringify(hits.map((h) => h.message)));
  assert.ok(hits[0].paths.includes('src/tmp.mjs'), 'tmp.mjs should be flagged');
});

test('a bare temp.mjs file is flagged as suspicious', () => {
  const root = repo({
    'src/temp.mjs': 'export const a = 1;\n'
  });
  const hits = naming(root);
  assert.equal(hits.length, 1, JSON.stringify(hits.map((h) => h.message)));
  assert.ok(hits[0].paths.includes('src/temp.mjs'), 'temp.mjs should be flagged');
});

test('a bare marker file can be allowed via config', () => {
  const root = repo({
    'src/fix.mjs': 'export const a = 1;\n'
  }, { naming: { bareMarkers: [] } });
  const hits = naming(root);
  assert.deepEqual(hits.map((v) => v.message), [], 'empty bareMarkers disables the check');
});

test('a bare marker file can be individually allowed by removing from config', () => {
  const root = repo({
    'src/fix.mjs': 'export const a = 1;\n'
  }, { naming: { bareMarkers: ['copy', 'final', 'tmp', 'temp'] } });
  const hits = naming(root);
  assert.deepEqual(hits.map((v) => v.message), [], 'fix is not in bareMarkers so it is not flagged');
});

test('a sentence containing a marker word is still not flagged', () => {
  const root = repo({
    'tests/the-new-ui-chat-sends-a-message.test.mjs': 'export const t = 1;\n',
    'tests/a-worker-must-be-able-to-pick-up-its-own-fix.test.mjs': 'export const t = 1;\n',
    'tests/nothing-new-is-unreachable.test.mjs': 'export const t = 1;\n',
  });
  assert.deepEqual(naming(root).map((v) => v.message), []);
});

test('a bare marker with extension like .test.mjs is not flagged as bare', () => {
  // fix.test.mjs stem is "fix.test" - not a bare marker
  const root = repo({
    'tests/fix.test.mjs': 'export const t = 1;\n'
  });
  assert.deepEqual(naming(root).map((v) => v.message), []);
});