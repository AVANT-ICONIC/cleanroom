import test from 'node:test';
import assert from 'node:assert/strict';
import { tempRepo, put } from './helpers.mjs';
import { initialize } from '../src/init.mjs';
import { loadConfig } from '../src/config.mjs';
import { scan } from '../src/scanner.mjs';

test('design guard catches raw colors, spacing, radius and typography outside token files', () => {
  const root = tempRepo(); initialize(root, { existing: true });
  put(root, 'src/styles/tokens.css', ':root { --space-2: 8px; --text: #fff; }\n');
  put(root, 'src/Card.css', '.card { color:#fff; padding:8px; border-radius:12px; font-size:16px; }\n');
  const rules = new Set(scan(root, loadConfig(root)).violations.map((v) => v.rule));
  assert.ok(rules.has('design/raw-color'));
  assert.ok(rules.has('design/raw-spacing'));
  assert.ok(rules.has('design/raw-radius'));
  assert.ok(rules.has('design/raw-typography'));
});

test('design guard catches raw design values in .css files', () => {
  const root = tempRepo(); initialize(root, { existing: true });
  put(root, 'src/styles/tokens.css', ':root { --space-2: 8px; --text: #fff; }\n');
  put(root, 'src/Button.css', '.btn { color:#ff0000; margin:13px; border-radius:8px; font-size:14px; }\n');
  const violations = scan(root, loadConfig(root)).violations;
  const rules = new Set(violations.map((v) => v.rule));
  const paths = new Set(violations.map((v) => v.paths[0]));
  assert.ok(rules.has('design/raw-color'));
  assert.ok(rules.has('design/raw-spacing'));
  assert.ok(rules.has('design/raw-radius'));
  assert.ok(rules.has('design/raw-typography'));
  assert.ok(paths.has('src/Button.css'));
});

test('design guard catches raw design values in .tsx files', () => {
  const root = tempRepo(); initialize(root, { existing: true });
  put(root, 'src/styles/tokens.css', ':root { --space-2: 8px; --text: #fff; }\n');
  put(root, 'src/Button.tsx', "const style = { color: '#ff0000', margin: '13px', borderRadius: '8px', fontSize: '14px' };\nexport default style;\n");
  const violations = scan(root, loadConfig(root)).violations;
  const rules = new Set(violations.map((v) => v.rule));
  const paths = new Set(violations.map((v) => v.paths[0]));
  assert.ok(rules.has('design/raw-color'));
  assert.ok(rules.has('design/raw-spacing'));
  assert.ok(rules.has('design/raw-radius'));
  assert.ok(rules.has('design/raw-typography'));
  assert.ok(paths.has('src/Button.tsx'));
});

test('design guard catches raw design values in .mjs files', () => {
  const root = tempRepo(); initialize(root, { existing: true });
  put(root, 'src/styles/tokens.css', ':root { --space-2: 8px; --text: #fff; }\n');
  put(root, 'src/Button.mjs', "const style = { color: '#ff0000', margin: '13px', borderRadius: '8px', fontSize: '14px' };\nexport default style;\n");
  const violations = scan(root, loadConfig(root)).violations;
  const rules = new Set(violations.map((v) => v.rule));
  const paths = new Set(violations.map((v) => v.paths[0]));
  assert.ok(rules.has('design/raw-color'));
  assert.ok(rules.has('design/raw-spacing'));
  assert.ok(rules.has('design/raw-radius'));
  assert.ok(rules.has('design/raw-typography'));
  assert.ok(paths.has('src/Button.mjs'));
});
