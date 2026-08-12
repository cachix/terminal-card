import { spawnSync } from 'node:child_process';
import { access, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { codeToHtml } from 'shiki';

import { renderDocument } from './theme.mjs';

export function findChromium(
  explicitChromium,
  { env = process.env, spawn = spawnSync } = {},
) {
  const candidates = [
    explicitChromium,
    env.TERMINAL_CARD_CHROMIUM,
    env.CHROME_PATH,
    'chromium',
    'chromium-browser',
    'google-chrome',
    'google-chrome-stable',
  ].filter((candidate, index, all) => candidate && all.indexOf(candidate) === index);

  for (const candidate of candidates) {
    const result = spawn(candidate, ['--version'], { encoding: 'utf8' });
    if (result.status === 0) return candidate;
  }

  throw new Error(
    'Chromium was not found. Pass --chromium or set TERMINAL_CARD_CHROMIUM.',
  );
}

export async function renderCard(options) {
  const chromium = findChromium(options.chromium);
  const outputPath = resolve(options.outputPath);
  await mkdir(dirname(outputPath), { recursive: true });
  const temporaryDirectory = await mkdtemp(join(tmpdir(), 'terminal-card-'));

  try {
    const highlightedSource = await codeToHtml(options.snippet, {
      lang: options.language,
      theme: options.theme,
    });
    const htmlPath = join(temporaryDirectory, 'card.html');
    await writeFile(htmlPath, renderDocument(options, highlightedSource));

    const result = spawnSync(
      chromium,
      [
        '--headless=new',
        '--disable-background-networking',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        `--force-device-scale-factor=${options.scale}`,
        '--hide-scrollbars',
        '--run-all-compositor-stages-before-draw',
        '--virtual-time-budget=1000',
        `--window-size=${options.width},${options.height}`,
        `--screenshot=${outputPath}`,
        pathToFileURL(htmlPath).href,
      ],
      { encoding: 'utf8' },
    );

    if (result.status !== 0) {
      const details = result.error?.message || result.stderr || result.stdout;
      throw new Error(`Chromium failed:${details ? `\n${details}` : ''}`);
    }

    await access(outputPath);
    return outputPath;
  } finally {
    await rm(temporaryDirectory, { recursive: true, force: true });
  }
}
