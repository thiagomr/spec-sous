'use strict';

const { spawnSync } = require('node:child_process');
const { appendFileSync, readFileSync } = require('node:fs');

function run(command, args) {
  const result = spawnSync(command, args, { encoding: 'utf8' });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(result.stderr.trim() || `${command} failed.`);
  }
  return result.stdout.trim();
}

function packageVersion(json) {
  let version;
  try {
    version = JSON.parse(json).version;
  } catch {
    throw new Error('Could not read package.json from the default branch.');
  }
  if (typeof version !== 'string') {
    throw new Error('The default branch package.json has no valid version.');
  }
  return version;
}

const bump = process.env.RELEASE_BUMP;
if (!['major', 'minor', 'patch'].includes(bump)) {
  throw new Error(`Invalid version increment "${bump}". Choose major, minor, or patch.`);
}

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
if (typeof pkg.version !== 'string') {
  throw new Error('package.json must declare a valid semver version.');
}
if (typeof pkg.name !== 'string' || !pkg.name) {
  throw new Error('package.json must declare a package name.');
}

const baseVersion = pkg.version;
const result = spawnSync(
  'npm',
  ['version', bump, '--no-git-tag-version', '--ignore-scripts'],
  { encoding: 'utf8' },
);
if (result.error) throw result.error;
if (result.status !== 0) {
  throw new Error(`Invalid package.json version "${baseVersion}": ${result.stderr.trim()}`);
}

const version = result.stdout.trim().replace(/^v/, '');
if (!version) throw new Error('npm did not return a target version.');

const branchRef = `refs/remotes/origin/${process.env.DEFAULT_BRANCH}`;
run('git', [
  'fetch',
  '--no-tags',
  'origin',
  `refs/heads/${process.env.DEFAULT_BRANCH}:${branchRef}`,
]);
run('git', ['merge-base', '--is-ancestor', process.env.SOURCE_SHA, branchRef]);

const branchCommit = run('git', ['rev-parse', branchRef]);
const branchPackage = run('git', ['show', `${branchRef}:package.json`]);
const branchVersion = packageVersion(branchPackage);
if (branchVersion !== baseVersion && branchVersion !== version) {
  throw new Error(
    `Version conflict: dispatch commit starts at ${baseVersion} and targets ${version}, ` +
      `but the default branch is now at ${branchVersion}.`,
  );
}
if (branchVersion === baseVersion && branchCommit !== process.env.SOURCE_SHA) {
  throw new Error(
    'The default branch advanced after dispatch; start a new release from its current commit.',
  );
}

appendFileSync(process.env.GITHUB_OUTPUT, `base_version=${baseVersion}\n`);
appendFileSync(process.env.GITHUB_OUTPUT, `version=${version}\n`);
appendFileSync(process.env.GITHUB_OUTPUT, `package_name=${pkg.name}\n`);
console.log(`Validated ${baseVersion} -> ${version} (${bump}).`);
