'use strict';

const { spawnSync } = require('node:child_process');
const { appendFileSync, mkdirSync, readFileSync, statSync } = require('node:fs');
const path = require('node:path');

function pack(args) {
  const result = spawnSync('npm', ['pack', ...args, '--json', '--ignore-scripts'], {
    encoding: 'utf8',
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`npm pack failed: ${result.stderr.trim()}`);
  }

  const [metadata] = JSON.parse(result.stdout);
  if (!metadata || !Array.isArray(metadata.files)) {
    throw new Error('npm pack did not return package metadata.');
  }
  return metadata;
}

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
if (!Array.isArray(pkg.files) || pkg.files.length === 0) {
  throw new Error('package.json must declare the expected published-content boundary in "files".');
}

const declarations = pkg.files.map((entry) => {
  const normalized = path.posix.normalize(entry.replace(/\/+$/, ''));
  if (
    !normalized ||
    normalized === '..' ||
    normalized.startsWith('../') ||
    path.posix.isAbsolute(normalized) ||
    normalized.includes('*') ||
    entry.includes('\\')
  ) {
    throw new Error(`Unsupported or unsafe package.json files entry: ${entry}`);
  }
  return normalized;
});

const dryRun = pack(['--dry-run']);
const actual = new Set(dryRun.files.map((file) => file.path));
const implicit = new Set([
  'package.json',
  'README',
  'README.md',
  'README.markdown',
  'README.mdown',
  'LICENSE',
  'LICENCE',
  'LICENSE.md',
  'LICENCE.md',
  'COPYING',
  'CHANGELOG',
  'CHANGES',
]);

for (const file of actual) {
  const declared = declarations.some(
    (entry) => file === entry || file.startsWith(`${entry}/`),
  );
  if (!declared && !implicit.has(file)) {
    throw new Error(`Unexpected package content outside package.json "files": ${file}`);
  }
}

for (const entry of declarations) {
  const stat = statSync(entry);
  if (!stat.isFile() && !stat.isDirectory()) {
    throw new Error(`Declared package content is not a file or directory: ${entry}`);
  }
  if (![...actual].some((file) => file === entry || file.startsWith(`${entry}/`))) {
    throw new Error(`Declared package content is absent from npm pack: ${entry}`);
  }
}
console.log(`Validated ${actual.size} package files against package.json "files".`);

if (!process.env.PACK_DESTINATION) {
  throw new Error('PACK_DESTINATION must point to a temporary directory.');
}
mkdirSync(process.env.PACK_DESTINATION, { recursive: true });
const packed = pack(['--pack-destination', process.env.PACK_DESTINATION]);
if (dryRun.integrity !== packed.integrity) {
  throw new Error('The packed tarball integrity differs from the validated dry run.');
}

appendFileSync(process.env.GITHUB_OUTPUT, `integrity=${packed.integrity}\n`);
appendFileSync(process.env.GITHUB_OUTPUT, `tarball=${packed.filename}\n`);
