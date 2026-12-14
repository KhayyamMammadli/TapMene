import { execFileSync, spawnSync } from 'node:child_process';
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('environment files are ignored at root and in apps', () => {
  for (const path of ['.env', '.env.local', 'apps/mobile/.env', 'apps/mobile/.env.production']) {
    assert.equal(execFileSync('git', ['check-ignore', path], { encoding: 'utf8' }).trim(), path);
  }
  const example = spawnSync('git', ['check-ignore', '.env.example']);
  assert.equal(example.status, 1, 'the variable-name example must be trackable');
});
