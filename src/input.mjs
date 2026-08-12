import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const languagesByExtension = new Map([
  ['.c', 'c'],
  ['.cpp', 'cpp'],
  ['.cs', 'csharp'],
  ['.css', 'css'],
  ['.go', 'go'],
  ['.html', 'html'],
  ['.java', 'java'],
  ['.js', 'javascript'],
  ['.json', 'json'],
  ['.jsx', 'jsx'],
  ['.md', 'markdown'],
  ['.mjs', 'javascript'],
  ['.nix', 'nix'],
  ['.php', 'php'],
  ['.py', 'python'],
  ['.rb', 'ruby'],
  ['.rs', 'rust'],
  ['.sh', 'bash'],
  ['.swift', 'swift'],
  ['.toml', 'toml'],
  ['.ts', 'typescript'],
  ['.tsx', 'tsx'],
  ['.xml', 'xml'],
  ['.yaml', 'yaml'],
  ['.yml', 'yaml'],
]);

export function inferLanguage(path) {
  return languagesByExtension.get(extname(path).toLowerCase()) ?? 'text';
}

async function readStream(stream) {
  stream.setEncoding?.('utf8');
  let value = '';
  for await (const chunk of stream) value += chunk;
  return value;
}

function requireSnippet(value) {
  const snippet = value.trimEnd();
  if (snippet === '') throw new Error('The snippet must not be empty.');
  return snippet;
}

export async function readSnippet(
  { file, snippet, stdinRequested = false },
  { stdin = process.stdin, read = readFile } = {},
) {
  if (file) return requireSnippet(await read(file, 'utf8'));
  if (snippet !== undefined) return requireSnippet(snippet);
  if (stdinRequested || !stdin.isTTY) return requireSnippet(await readStream(stdin));
  throw new Error('Pass an input file, use --snippet, or pipe the snippet on stdin.');
}
