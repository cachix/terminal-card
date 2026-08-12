import assert from 'node:assert/strict';
import test from 'node:test';

import { DEFAULT_OPTIONS, parseArguments } from '../src/options.mjs';

test('parseArguments accepts a snippet and presentation flags', () => {
  const options = parseArguments([
    '--title',
    'example.toml',
    '--language=toml',
    '--background',
    '#123',
    '--font-size',
    '26',
    '[profiles.default]',
  ]);

  assert.equal(options.snippet, '[profiles.default]');
  assert.equal(options.title, 'example.toml');
  assert.equal(options.language, 'toml');
  assert.equal(options.background, '#112233');
  assert.equal(options.fontSize, 26);
  assert.equal(options.height, DEFAULT_OPTIONS.height);
});

test('parseArguments accepts snippets beginning with a hyphen after --', () => {
  assert.equal(parseArguments(['--', '--example']).snippet, '--example');
});

test('parseArguments rejects invalid colors', () => {
  assert.throws(
    () => parseArguments(['--accent', 'rgb(0, 0, 0)', 'snippet']),
    /--accent must be a three- or six-digit hex color/,
  );
});

test('parseArguments rejects simultaneous file and positional input', () => {
  assert.throws(
    () => parseArguments(['--file', 'input.js', 'const value = 1;']),
    /Use either a positional snippet or --file/,
  );
});
