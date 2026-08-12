export const DEFAULT_OPTIONS = Object.freeze({
  output: 'terminal-card.png',
  width: 1200,
  height: 650,
  scale: 2,
  fontSize: 21,
  lineHeight: 1.46,
  theme: 'github-dark-default',
  background: '#0b111a',
  backgroundEnd: '#111a25',
  accent: '#607ea3',
  foreground: '#f7f9fc',
  panel: '#0a1019',
});

const optionNames = new Map([
  ['--title', 'title'],
  ['--language', 'language'],
  ['-l', 'language'],
  ['--file', 'file'],
  ['-f', 'file'],
  ['--snippet', 'snippet'],
  ['--output', 'output'],
  ['-o', 'output'],
  ['--width', 'width'],
  ['--height', 'height'],
  ['--scale', 'scale'],
  ['--font-size', 'fontSize'],
  ['--line-height', 'lineHeight'],
  ['--theme', 'theme'],
  ['--background', 'background'],
  ['--background-end', 'backgroundEnd'],
  ['--accent', 'accent'],
  ['--foreground', 'foreground'],
  ['--panel', 'panel'],
  ['--chromium', 'chromium'],
]);

function optionValue(arguments_, index, option) {
  if (index + 1 >= arguments_.length) {
    throw new Error(`${option} requires a value.`);
  }
  return arguments_[index + 1];
}

function positiveNumber(value, fallback, option, { integer = false } = {}) {
  if (value === undefined) return fallback;
  const number = Number(value);
  if (
    !Number.isFinite(number)
    || number <= 0
    || (integer && !Number.isInteger(number))
  ) {
    throw new Error(`${option} must be a positive ${integer ? 'integer' : 'number'}.`);
  }
  return number;
}

function nonEmptyString(value, fallback, option) {
  if (value === undefined) return fallback;
  if (value.trim() === '') throw new Error(`${option} must not be empty.`);
  return value;
}

function hexColor(value, fallback, option) {
  const color = value ?? fallback;
  if (!/^#[0-9a-f]{3}(?:[0-9a-f]{3})?$/i.test(color)) {
    throw new Error(`${option} must be a three- or six-digit hex color.`);
  }
  if (color.length === 4) {
    return `#${[...color.slice(1)].map((digit) => digit.repeat(2)).join('')}`.toLowerCase();
  }
  return color.toLowerCase();
}

export function parseArguments(arguments_) {
  const parsed = {};
  const positional = [];
  let parseOptions = true;

  for (let index = 0; index < arguments_.length; index += 1) {
    const argument = arguments_[index];

    if (parseOptions && argument === '--') {
      parseOptions = false;
      continue;
    }
    if (parseOptions && (argument === '--help' || argument === '-h')) {
      parsed.help = true;
      continue;
    }
    if (parseOptions && (argument === '--version' || argument === '-v')) {
      parsed.version = true;
      continue;
    }
    if (parseOptions && argument === '-') {
      positional.push(argument);
      continue;
    }

    if (parseOptions && argument.startsWith('--') && argument.includes('=')) {
      const equals = argument.indexOf('=');
      const option = argument.slice(0, equals);
      const name = optionNames.get(option);
      if (!name) throw new Error(`Unknown option: ${option}`);
      parsed[name] = argument.slice(equals + 1);
      continue;
    }

    if (parseOptions && argument.startsWith('-')) {
      const name = optionNames.get(argument);
      if (!name) throw new Error(`Unknown option: ${argument}`);
      parsed[name] = optionValue(arguments_, index, argument);
      index += 1;
      continue;
    }

    positional.push(argument);
  }

  if (positional.length > 1) {
    throw new Error('Pass one input file, use --snippet, or pipe the snippet on stdin.');
  }
  if (parsed.file !== undefined && positional.length > 0) {
    throw new Error('Use either a positional file or --file, not both.');
  }
  if (parsed.snippet !== undefined && (parsed.file !== undefined || positional.length > 0)) {
    throw new Error('Use either file input or --snippet, not both.');
  }

  return {
    ...parsed,
    snippet: nonEmptyString(parsed.snippet, undefined, '--snippet'),
    title: nonEmptyString(parsed.title, undefined, '--title'),
    language: nonEmptyString(parsed.language, undefined, '--language'),
    file: nonEmptyString(positional[0] ?? parsed.file, undefined, 'input file'),
    output: nonEmptyString(parsed.output, DEFAULT_OPTIONS.output, '--output'),
    width: positiveNumber(parsed.width, DEFAULT_OPTIONS.width, '--width', {
      integer: true,
    }),
    height: positiveNumber(parsed.height, DEFAULT_OPTIONS.height, '--height', {
      integer: true,
    }),
    scale: positiveNumber(parsed.scale, DEFAULT_OPTIONS.scale, '--scale'),
    fontSize: positiveNumber(parsed.fontSize, DEFAULT_OPTIONS.fontSize, '--font-size'),
    lineHeight: positiveNumber(
      parsed.lineHeight,
      DEFAULT_OPTIONS.lineHeight,
      '--line-height',
    ),
    theme: nonEmptyString(parsed.theme, DEFAULT_OPTIONS.theme, '--theme'),
    background: hexColor(parsed.background, DEFAULT_OPTIONS.background, '--background'),
    backgroundEnd: hexColor(
      parsed.backgroundEnd,
      DEFAULT_OPTIONS.backgroundEnd,
      '--background-end',
    ),
    accent: hexColor(parsed.accent, DEFAULT_OPTIONS.accent, '--accent'),
    foreground: hexColor(parsed.foreground, DEFAULT_OPTIONS.foreground, '--foreground'),
    panel: hexColor(parsed.panel, DEFAULT_OPTIONS.panel, '--panel'),
    chromium: nonEmptyString(parsed.chromium, undefined, '--chromium'),
  };
}
