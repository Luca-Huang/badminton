import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
execFileSync('node', [path.join(root, 'scripts/build-site.mjs')]);
const dist = path.join(root, 'dist');

test('dist contains every module the page imports', () => {
  const seen = new Set();
  const visit = file => {
    if (seen.has(file)) return;
    seen.add(file);
    assert.ok(existsSync(path.join(dist, file)), `${file} missing from dist`);
    for (const m of readFileSync(path.join(dist, file), 'utf8').matchAll(/from '\.\/([^']+)'/g)) visit(m[1]);
  };
  visit('app.js');
  assert.ok(existsSync(path.join(dist, 'index.html')) && existsSync(path.join(dist, 'sw.js')));
});

test('dist leaves out docs, tests, scripts and config', () => {
  const top = readdirSync(dist);
  for (const name of ['README.md', 'docs', 'test', 'scripts', 'data', '.claude', 'wrangler.toml', 'demo.html', 'fix.mjs']) {
    assert.ok(!top.includes(name), `${name} should not be published`);
  }
});
