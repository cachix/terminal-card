import assert from 'node:assert/strict';
import test from 'node:test';

import { runCli } from '../src/cli.mjs';
import { DEFAULT_OPTIONS } from '../src/options.mjs';
import { findChromium } from '../src/render.mjs';
import { renderDocument } from '../src/theme.mjs';

test('findChromium prefers the explicit executable', () => {
  const attempted = [];
  const chromium = findChromium('/custom/chrome', {
    env: { TERMINAL_CARD_CHROMIUM: '/environment/chrome' },
    spawn: (candidate) => {
      attempted.push(candidate);
      return { status: candidate === '/custom/chrome' ? 0 : 1 };
    },
  });

  assert.equal(chromium, '/custom/chrome');
  assert.deepEqual(attempted, ['/custom/chrome']);
});

test('renderDocument applies palette, dimensions, typography, and escaped title', () => {
  const options = {
    ...DEFAULT_OPTIONS,
    title: '<example.toml>',
    width: 800,
    height: 400,
    fontSize: 28,
    lineHeight: 1.6,
  };
  const html = renderDocument(
    options,
    '<pre class="shiki"><code>hello</code></pre>',
  );

  assert.match(html, /&lt;example\.toml&gt;/);
  assert.match(html, /width: 800px/);
  assert.match(html, /height: 400px/);
  assert.match(html, /--code-font-size: 28px/);
  assert.match(html, /#0b111a/);
  assert.match(html, /max-height: 100%/);
  assert.match(html, /flex: 0 0 47px/);
  assert.match(html, /\.source \.shiki \{[\s\S]*font-size: var\(--code-font-size\)/);
  assert.match(html, /highlightedSource\.scrollWidth <= source\.clientWidth/);
  assert.match(html, /highlightedSource\.scrollHeight <= source\.clientHeight/);
  assert.match(html, /document\.fonts\?\.ready\.then\(fitSource\)/);
});

test('runCli prints help without requiring input', async () => {
  const output = [];
  const errors = [];
  const status = await runCli(['--help'], {
    stdout: (line) => output.push(line),
    stderr: (line) => errors.push(line),
  });

  assert.equal(status, 0);
  assert.match(output.join('\n'), /terminal-card \[options\] <file>/);
  assert.deepEqual(errors, []);
});
