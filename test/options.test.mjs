import assert from 'node:assert/strict';
import test from 'node:test';

import { DEFAULT_OPTIONS, parseArguments } from '../src/options.mjs';

test('parseArguments treats the positional argument as a file', () => {
  const options = parseArguments([
    '--title',
    'example.toml',
    '--language=toml',
    '--background',
    '#123',
    '--font-size',
    '26',
    'examples/config.toml',
  ]);

  assert.equal(options.file, 'examples/config.toml');
  assert.equal(options.snippet, undefined);
  assert.equal(options.title, 'example.toml');
  assert.equal(options.language, 'toml');
  assert.equal(options.background, '#112233');
  assert.equal(options.fontSize, 26);
  assert.equal(options.height, DEFAULT_OPTIONS.height);
  assert.equal(options.scale, 2);
});

test('parseArguments accepts a custom output scale', () => {
  assert.equal(parseArguments(['--scale', '1.5', 'example.js']).scale, 1.5);
});

test('parseArguments accepts inline source through --snippet', () => {
  const options = parseArguments(['--snippet', '--example']);
  assert.equal(options.snippet, '--example');
  assert.equal(options.file, undefined);
});

test('parseArguments accepts - as explicit stdin input', () => {
  assert.equal(parseArguments(['-']).file, '-');
});

test('parseArguments rejects invalid colors', () => {
  assert.throws(
    () => parseArguments(['--accent', 'rgb(0, 0, 0)', 'snippet']),
    /--accent must be a three- or six-digit hex color/,
  );
});

test('parseArguments rejects simultaneous file forms', () => {
  assert.throws(
    () => parseArguments(['--file', 'input.js', 'other.js']),
    /Use either a positional file or --file/,
  );
});

test('parseArguments rejects simultaneous file and inline input', () => {
  assert.throws(
    () => parseArguments(['input.js', '--snippet', 'const value = 1;']),
    /Use either file input or --snippet/,
  );
});
