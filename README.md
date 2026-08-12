# Terminal Card

`terminal-card` renders one syntax-highlighted code snippet in a terminal-style
window as a PNG. Pass the snippet directly, read it from a file, or pipe it over
stdin. The CLI uses Shiki for highlighting and a locally installed
Chromium-compatible browser for the screenshot; it does not download a browser.

## Install

The package requires Node.js 20 or newer and Chromium, Chromium Browser, or
Google Chrome.

From a checkout:

```bash
npm install
npm link
```

Once published, install it globally with:

```bash
npm install --global @cachix/terminal-card
```

## Usage

Pass a quoted snippet directly:

```bash
terminal-card \
  --title example.js \
  --language javascript \
  --output example.png \
  'const answer = 42;'
```

For multiline snippets, use a file or stdin. The title and language are
inferred from a filename when possible:

```bash
terminal-card --file examples/config.toml --output config.png
```

```bash
printf 'const answer = 42;\n' | terminal-card \
  --title example.js \
  --language javascript
```

Customize the palette and layout with flags:

```bash
terminal-card \
  --file examples/config.toml \
  --background '#111827' \
  --background-end '#1f2937' \
  --accent '#8b5cf6' \
  --foreground '#f9fafb' \
  --panel '#030712' \
  --width 1200 \
  --height 650 \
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
