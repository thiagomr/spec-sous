'use strict';

const pkg = require('../package.json');
const tag = process.argv[2] || process.env.GITHUB_REF_NAME || '';
const match = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(tag);

if (!match || `${match[1]}.${match[2]}.${match[3]}` !== pkg.version) {
  console.error(`Release tag "${tag}" must be a stable vX.Y.Z tag matching package.json (${pkg.version}).`);
  process.exit(1);
}

console.log(`Validated release tag ${tag}`);
