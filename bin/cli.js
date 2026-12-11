#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const pkg = require('../package.json');

const SKILLS_SRC = path.join(__dirname, '..', '.agents', 'skills');
const TARGETS = {
  agents: path.join('.agents', 'skills'),
  claude: path.join('.claude', 'skills'),
  cursor: path.join('.cursor', 'skills'),
};
// Folder whose presence signals that an agent is in use
const MARKERS = { agents: '.agents', claude: '.claude', cursor: '.cursor' };

const HELP = `spec-sous ${pkg.version}
Lightweight spec-driven development for AI coding agents.

Usage:
  npx spec-sous init   [options]   Install the /prep, /spec, /cook and /review skills
  npx spec-sous update [options]   Overwrite installed skills with this version

Options:
  --agent <name>   Target: agents | claude | cursor | all
                   Default: every agent folder found in the project,
                   or "agents" if none is found
  --dir <path>     Project directory (default: current directory)
  --force          Overwrite existing skills (implied by "update")
  -h, --help       Show this help
  -v, --version    Show the version
`;

function fail(message) {
  console.error(`\nError: ${message}\n`);
  process.exit(1);
}

function parseArgs(argv) {
  const args = { command: null, agent: null, dir: process.cwd(), force: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h' || a === '--help') args.command = 'help';
    else if (a === '-v' || a === '--version') args.command = 'version';
    else if (a === '--force') args.force = true;
    else if (a === '--agent' || a === '--dir') {
      const value = argv[++i];
      if (!value || value.startsWith('-')) fail(`${a} needs a value.`);
      if (a === '--agent') args.agent = value;
      else args.dir = path.resolve(value);
    } else if (a.startsWith('-')) fail(`Unknown option: ${a}\n\n${HELP}`);
    else if (!args.command) args.command = a;
    else fail(`Unexpected argument: ${a}`);
  }
  return args;
}

function resolveTargets(args) {
  if (args.agent === 'all') return Object.keys(TARGETS);
  if (args.agent) {
    if (!TARGETS[args.agent]) {
      fail(`Unknown agent "${args.agent}". Use: ${Object.keys(TARGETS).join(', ')}, all.`);
    }
    return [args.agent];
  }
  const detected = Object.keys(MARKERS).filter((name) =>
    fs.existsSync(path.join(args.dir, MARKERS[name]))
  );
  return detected.length ? detected : ['agents'];
}

function install(args, force) {
  if (!fs.existsSync(SKILLS_SRC)) fail('Skill files are missing from the package.');
  if (!fs.existsSync(args.dir)) fail(`Directory not found: ${args.dir}`);

  const skills = fs
    .readdirSync(SKILLS_SRC, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);

  let installed = 0;
  let skipped = 0;

  for (const target of resolveTargets(args)) {
    const destRoot = path.join(args.dir, TARGETS[target]);
    fs.mkdirSync(destRoot, { recursive: true });
    console.log(`\n${TARGETS[target]}/`);

    for (const skill of skills) {
      const dest = path.join(destRoot, skill);
      if (fs.existsSync(dest)) {
        if (!force) {
          console.log(`  skipped  ${skill} (exists, use --force or "update" to overwrite)`);
          skipped++;
          continue;
        }
        fs.rmSync(dest, { recursive: true, force: true });
      }
      fs.cpSync(path.join(SKILLS_SRC, skill), dest, { recursive: true });
      console.log(`  ${force ? 'updated ' : 'added   '} ${skill}`);
      installed++;
    }
  }

  console.log(`\nDone: ${installed} installed, ${skipped} skipped.`);
  if (installed > 0) {
    console.log('\nNext: open your agent in this project and run /prep');
  }
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  switch (args.command) {
    case 'install':
      return install(args, args.force);
    case 'update':
      return install(args, true);
    case 'version':
      return console.log(pkg.version);
    case 'help':
    case null:
      return console.log(HELP);
    default:
      fail(`Unknown command: ${args.command}\n\n${HELP}`);
  }
}

main();
