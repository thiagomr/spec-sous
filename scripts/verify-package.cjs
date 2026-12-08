'use strict';

const assert = require('node:assert/strict');
const { execFileSync, spawnSync } = require('node:child_process');
const path = require('node:path');
const pkg = require('../package.json');

const root = path.join(__dirname, '..');
const cli = path.join(root, 'bin', 'cli.js');
const releaseTagValidator = path.join(__dirname, 'validate-release-tag.cjs');
const version = execFileSync(process.execPath, [cli, '--version'], {
  cwd: root,
  encoding: 'utf8',
}).trim();
assert.equal(version, pkg.version, 'CLI version should match package.json');

const help = execFileSync(process.execPath, [cli, '--help'], {
  cwd: root,
  encoding: 'utf8',
});
assert.match(help, /Usage:/, 'CLI help should show usage');

const matchingTag = spawnSync(process.execPath, [releaseTagValidator, `v${pkg.version}`], {
  cwd: root,
  encoding: 'utf8',
});
assert.equal(matchingTag.status, 0, 'matching stable release tag should be accepted');

for (const tag of [`v${pkg.version}-beta.1`, 'v999.999.999']) {
  const result = spawnSync(process.execPath, [releaseTagValidator, tag], {
    cwd: root,
    encoding: 'utf8',
  });
  assert.notEqual(result.status, 0, `invalid release tag ${tag} should be rejected`);
}

const [pack] = JSON.parse(
  execFileSync('npm', ['pack', '--dry-run', '--json'], {
    cwd: root,
    encoding: 'utf8',
  })
);
const packagedFiles = new Set(pack.files.map((file) => file.path));
const requiredFiles = [
  'bin/cli.js',
  '.agents/skills/prep/SKILL.md',
  '.agents/skills/spec/SKILL.md',
  '.agents/skills/cook/SKILL.md',
  'README.md',
  'LICENSE',
];

for (const file of requiredFiles) {
  assert(packagedFiles.has(file), `npm package is missing ${file}`);
}

console.log(`Package checks passed for spec-sous@${pkg.version}`);
