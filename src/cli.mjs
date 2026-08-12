import { readFile } from 'node:fs/promises';
import { basename, relative, resolve } from 'node:path';

import { inferLanguage, readSnippet } from './input.mjs';
import { parseArguments } from './options.mjs';

const usage = `Render a syntax-highlighted snippet in a terminal-style card.

Usage:
  terminal-card [options] <file>
  terminal-card [options] --snippet '<code>'
  command | terminal-card [options]

Input and output:
  file                       Source file; title and language are inferred
  -f, --file <path>          Explicit form of the positional file argument
  --snippet <code>           Render literal source instead of reading a file
  -o, --output <path>        Output PNG (default: terminal-card.png)
  --title <text>             Window title (defaults to the input filename)
  -l, --language <name>      Shiki language (inferred for file input)

Presentation:
  --width <pixels>           Image width (default: 1200)
  --height <pixels>          Image height (default: 650)
  --scale <number>           Output pixel density (default: 2)
  --font-size <pixels>       Code font size (default: 21)
  --line-height <number>     Code line height (default: 1.46)
  --theme <name>             Shiki theme (default: github-dark-default)
  --background <hex>         Main background color (default: #0b111a)
  --background-end <hex>     Gradient background color (default: #111a25)
  --accent <hex>             Background glow color (default: #607ea3)
  --foreground <hex>         Main text color (default: #f7f9fc)
  --panel <hex>              Code panel color (default: #0a1019)

Browser:
  --chromium <path>          Chromium executable to use
  TERMINAL_CARD_CHROMIUM     Chromium executable when the flag is omitted
  CHROME_PATH                Secondary Chromium executable fallback

Other:
  -h, --help                 Show this help
  -v, --version              Show the version
`;

async function readVersion() {
  const packageJson = JSON.parse(
    await readFile(new URL('../package.json', import.meta.url), 'utf8'),
  );
  return packageJson.version;
}

export async function runCli(
  arguments_,
  {
    cwd = process.cwd(),
    stdin = process.stdin,
    stdout = console.log,
    stderr = console.error,
  } = {},
) {
  try {
    const options = parseArguments(arguments_);

    if (options.help) {
      stdout(usage.trimEnd());
      return 0;
    }
    if (options.version) {
      stdout(await readVersion());
      return 0;
    }

    const readsStdin = options.file === '-';
    const file = options.file && !readsStdin ? resolve(cwd, options.file) : undefined;
    const snippet = await readSnippet(
      { file, snippet: options.snippet, stdinRequested: readsStdin },
      { stdin },
    );
    const outputPath = resolve(cwd, options.output);
    const { renderCard } = await import('./render.mjs');
    await renderCard({
      ...options,
      file,
      snippet,
      title: options.title ?? (file ? basename(file) : 'code'),
      language: options.language ?? (file ? inferLanguage(file) : 'text'),
      outputPath,
    });

    const displayedPath = relative(cwd, outputPath);
    stdout(`Rendered ${displayedPath.startsWith('..') ? outputPath : displayedPath}`);
    return 0;
  } catch (error) {
    stderr(`terminal-card: ${error instanceof Error ? error.message : error}`);
    return 1;
  }
}
