export const escapeHtml = (value) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

function colorChannels(color) {
  return [1, 3, 5]
    .map((offset) => Number.parseInt(color.slice(offset, offset + 2), 16))
    .join(' ');
}

export function codePanel({ title, fontSize, lineHeight }, highlightedSource) {
  return `
    <section class="panel" style="--code-font-size: ${fontSize}px; --code-line-height: ${lineHeight}">
      <header class="panel-header">
        <span class="window-controls" aria-hidden="true">
          <i></i><i></i><i></i>
        </span>
        <span class="panel-title">${escapeHtml(title)}</span>
        <span aria-hidden="true"></span>
      </header>
      <div class="source">${highlightedSource}</div>
    </section>`;
}

export function stylesFor(options) {
  const accent = colorChannels(options.accent);
  const panel = colorChannels(options.panel);

  return `
  :root {
    color-scheme: dark;
    font-family: "TeX Gyre Adventor", "DejaVu Sans", sans-serif;
    background: ${options.background};
  }

  * { box-sizing: border-box; }

  html,
  body {
    width: ${options.width}px;
    height: ${options.height}px;
    margin: 0;
    overflow: hidden;
  }

  body { background: ${options.background}; }

  .canvas {
    position: relative;
    isolation: isolate;
    display: grid;
    place-items: center;
    width: ${options.width}px;
    height: ${options.height}px;
    padding: 56px;
    overflow: hidden;
    color: ${options.foreground};
    background:
      radial-gradient(circle at 89% 7%, rgb(${accent} / 27%), transparent 31%),
      radial-gradient(circle at 3% 96%, rgb(45 69 102 / 22%), transparent 34%),
      linear-gradient(145deg, ${options.backgroundEnd} 0%, ${options.background} 53%, ${options.backgroundEnd} 100%);
  }

  .canvas::before {
    content: "";
    position: absolute;
    z-index: -1;
    inset: 0;
    opacity: 0.11;
    background-image:
      linear-gradient(rgb(185 199 218 / 20%) 1px, transparent 1px),
      linear-gradient(90deg, rgb(185 199 218 / 20%) 1px, transparent 1px);
    background-size: 44px 44px;
    mask-image: linear-gradient(to bottom, black, transparent 62%);
  }

  .panel {
    display: flex;
    flex-direction: column;
    width: 100%;
    max-height: 100%;
    min-width: 0;
    min-height: 0;
    overflow: hidden;
    border: 1px solid rgb(142 163 192 / 22%);
    border-radius: 18px;
    background: rgb(${panel} / 94%);
    box-shadow:
      0 46px 100px rgb(0 0 0 / 46%),
      0 0 0 1px rgb(185 199 218 / 4%);
  }

  .panel-header {
    flex: 0 0 47px;
    display: grid;
    grid-template-columns: 72px 1fr auto;
    align-items: center;
    height: 47px;
    padding: 0 17px;
    border-bottom: 1px solid rgb(142 163 192 / 16%);
    color: #b9c7da;
    background: rgb(26 37 51 / 92%);
  }

  .window-controls { display: flex; gap: 7px; }
  .window-controls i { width: 10px; height: 10px; border-radius: 50%; }
  .window-controls i:nth-child(1) { background: #e06c75; }
  .window-controls i:nth-child(2) { background: #e5c07b; }
  .window-controls i:nth-child(3) { background: #98c379; }

  .panel-title {
    overflow: hidden;
    color: #dce3ed;
    font-family: "CaskaydiaMono Nerd Font Mono", "DejaVu Sans Mono", monospace;
    font-size: 16px;
    font-weight: 700;
    text-align: center;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .source,
  .source .shiki {
    margin: 0;
    background: transparent !important;
  }

  .source {
    flex: 1 1 auto;
    min-width: 0;
    min-height: 0;
    overflow: hidden;
  }

  .source .shiki {
    overflow: hidden;
    padding: 27px 30px;
    font-family: "CaskaydiaMono Nerd Font Mono", "DejaVu Sans Mono", monospace;
    font-size: var(--code-font-size);
    line-height: var(--code-line-height);
  }
`;
}

function fittingScript() {
  return `<script>
    (() => {
      const fitSource = () => {
        const source = document.querySelector('.source');
        const highlightedSource = source?.querySelector('.shiki');
        if (!source || !highlightedSource) return;

        highlightedSource.style.fontSize = '';
        const preferredSize = Number.parseFloat(
          getComputedStyle(highlightedSource).fontSize,
        );
        const fits = () =>
          highlightedSource.scrollWidth <= source.clientWidth + 1
          && highlightedSource.scrollHeight <= source.clientHeight + 1;

        if (fits()) return;

        let lowerSize = 1;
        let upperSize = preferredSize;
        highlightedSource.style.fontSize = lowerSize + 'px';

        if (!fits()) return;

        for (let iteration = 0; iteration < 12; iteration += 1) {
          const candidateSize = (lowerSize + upperSize) / 2;
          highlightedSource.style.fontSize = candidateSize + 'px';
          if (fits()) lowerSize = candidateSize;
          else upperSize = candidateSize;
        }

        highlightedSource.style.fontSize = lowerSize + 'px';
      };

      fitSource();
      document.fonts?.ready.then(fitSource);
    })();
  </script>`;
}

export function renderDocument(options, highlightedSource) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=${options.width}, initial-scale=1">
    <title>${escapeHtml(options.title)}</title>
    <style>${stylesFor(options)}</style>
  </head>
  <body>
    <main class="canvas">${codePanel(options, highlightedSource)}</main>
    ${fittingScript()}
  </body>
</html>`;
}
