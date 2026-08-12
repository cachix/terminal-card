# Terminal Card

`terminal-card` renders a source file in a terminal-style window as a PNG. Its
title and syntax highlighting are inferred from the filename. Inline source and
stdin are also supported. The CLI uses Shiki and a locally installed
Chromium-compatible browser for the screenshot; it does not download a browser.

## Install

The package requires Node.js 20 or newer and Chromium, Chromium Browser, or
Google Chrome.

Install it into your user Nix profile:

```bash
nix profile add github:cachix/terminal-card
```

The Nix package includes Chromium on Linux. On macOS, install a Chromium-based
browser separately and set `TERMINAL_CARD_CHROMIUM` to its executable path.

From a checkout:

```bash
nix profile add .
```

Once published, install it globally with:

```bash
npm install --global @cachix/terminal-card
```

## Usage

Pass a source file directly. Its basename becomes the title and its extension
selects the syntax highlighter:

```bash
terminal-card examples/config.toml --output config.png
```

Override either inferred value when needed:

```bash
terminal-card example.conf --title settings.toml --language toml
```

Use `--snippet` for literal source, or pipe source on stdin:

```bash
terminal-card --snippet 'const answer = 42;' \
  --title example.js \
  --language javascript

printf 'const answer = 42;\n' | terminal-card \
  --title example.js \
  --language javascript
```

Customize the palette and layout with flags:

```bash
terminal-card \
  examples/config.toml \
  --background '#111827' \
  --background-end '#1f2937' \
  --accent '#8b5cf6' \
  --foreground '#f9fafb' \
  --panel '#030712' \
  --width 1200 \
  --height 650 \
  --scale 2 \
  --font-size 23 \
  --line-height 1.52 \
  --output config.png
```

Run `terminal-card --help` for every option. Set `TERMINAL_CARD_CHROMIUM` or
`CHROME_PATH` when the browser executable is not available on `PATH`.

## Development

```bash
npm install
npm test
node bin/terminal-card.mjs --help
```

Or enter the Node.js and Chromium development environment with `nix develop`.
