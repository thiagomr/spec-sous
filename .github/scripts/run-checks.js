'use strict';

const { spawnSync } = require('node:child_process');
const { readFileSync } = require('node:fs');

const { scripts = {} } = JSON.parse(readFileSync('package.json', 'utf8'));

for (const name of ['test', 'lint', 'typecheck']) {
  if (!scripts[name]) {
    console.log(`::notice::npm run ${name} is not defined; skipping.`);
    continue;
  }

  console.log(`Running npm run ${name}`);
  const result = spawnSync('npm', ['run', name], { stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
