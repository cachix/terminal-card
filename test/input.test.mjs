import assert from 'node:assert/strict';
import test from 'node:test';

import { inferLanguage, readSnippet } from '../src/input.mjs';

test('inferLanguage recognizes common file extensions', () => {
  assert.equal(inferLanguage('/tmp/example.toml'), 'toml');
  assert.equal(inferLanguage('/tmp/component.tsx'), 'tsx');
  assert.equal(inferLanguage('/tmp/unknown'), 'text');
});

test('readSnippet reads and trims file input', async () => {
  const snippet = await readSnippet(
    { file: '/tmp/example.toml' },
    { read: async () => '[profile]\n\n' },
  );
  assert.equal(snippet, '[profile]');
});

test('readSnippet reads stdin when the positional input is omitted', async () => {
  const stdin = {
    isTTY: false,
    async *[Symbol.asyncIterator]() {
      yield 'const answer = ';
      yield '42;\n';
    },
  };
  assert.equal(
    await readSnippet({ snippet: undefined }, { stdin }),
    'const answer = 42;',
  );
});

test('readSnippet reads explicitly requested stdin even when it is a TTY', async () => {
  const stdin = {
    isTTY: true,
    async *[Symbol.asyncIterator]() {
      yield 'explicit stdin\n';
    },
  };
  assert.equal(
    await readSnippet({ stdinRequested: true }, { stdin }),
    'explicit stdin',
  );
});

test('readSnippet gives an actionable error for interactive empty input', async () => {
  await assert.rejects(
    readSnippet({ snippet: undefined }, { stdin: { isTTY: true } }),
    /Pass an input file, use --snippet, or pipe the snippet/,
  );
});
