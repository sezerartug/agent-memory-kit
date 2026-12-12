/* global console, process */
// Docs check for the tracker file and doc links. Run from the project root:
//   node scripts/docs-check.mjs [--view <name>] [--config <path>]
// Default views: owner, agent, watch, question (configurable). Exit 1 on errors.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  mergeConfig,
  viewNames,
  inLinkScope,
  checkLinks,
  parseTable,
  validateRows,
  findLostIds,
  dateWarnings,
  openQuestions,
  filterView,
  formatView,
  untrackedInScope,
} from './docs-check-lib.mjs';

const git = (...a) =>
  execFileSync('git', ['-c', 'core.quotePath=false', ...a], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
// -z: NUL-separated, so non-ASCII file names come back verbatim.
const gitList = (...a) => git(...a, '-z').split('\0').filter(Boolean);

const args = process.argv.slice(2);
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
const configPath = opt('--config') ?? join(dirname(fileURLToPath(import.meta.url)), 'docs-check.config.json');
const cfg = mergeConfig(existsSync(configPath) ? JSON.parse(readFileSync(configPath, 'utf8')) : {});

const view = opt('--view');
if (args.includes('--view') && !viewNames(cfg).includes(view)) {
  console.error(`ERROR: --view must be one of ${viewNames(cfg).join('|')}`);
  process.exit(1);
}

const text = existsSync(cfg.trackerFile) ? readFileSync(cfg.trackerFile, 'utf8') : '';
const { rows, errors: tableErrors } = parseTable(text, cfg);

if (view) {
  console.log(formatView(filterView(rows, view, cfg), cfg));
  process.exit(0);
}

const errors = [];
let tracked = [];
try {
  tracked = gitList('ls-files');
} catch {
  /* not a git repo: skip link check and ID no-loss */
}
for (const file of tracked) {
  if (!inLinkScope(file, cfg) || !existsSync(file)) continue;
  errors.push(...checkLinks(file, readFileSync(file, 'utf8'), cfg, (p) => existsSync(join(cfg.baseDir, p))));
}
try {
  const untracked = untrackedInScope(gitList('ls-files', '--others', '--exclude-standard'), cfg);
  if (untracked.length)
    console.warn(`WARNING: ${untracked.length} files not tracked: stage or commit first (git add <paths>), otherwise their links and IDs are not checked:\n  ${untracked.slice(0, 10).join('\n  ')}`);
} catch {
  /* not a git repo */
}
if (!existsSync(cfg.trackerFile)) errors.push(`${cfg.trackerFile}:1: file is missing`);
for (const e of [...tableErrors, ...validateRows(rows, cfg)]) errors.push(`${cfg.trackerFile}:${e.line}: ${e.msg}`);

let head = null;
try {
  head = git('show', `HEAD:${cfg.trackerFile}`);
} catch {
  /* tracker not committed yet */
}
if (head !== null) {
  const archive = existsSync(cfg.archiveFile) ? readFileSync(cfg.archiveFile, 'utf8') : '';
  for (const id of findLostIds(head, text, archive, cfg))
    errors.push(`${cfg.trackerFile}:1: ${id} existed at HEAD but is in neither the tracker nor the archive (IDs are never deleted)`);
}

const today = new Date().toISOString().slice(0, 10);
for (const w of dateWarnings(rows, today, cfg)) console.warn(w);
for (const { line, row } of openQuestions(rows, cfg))
  console.warn(`QUESTION ${cfg.trackerFile}:${line}: ${row.id} waits for the owner's answer: ${row.title}`);

if (errors.length) {
  for (const e of errors) console.error(`ERROR ${e}`);
  console.error(`docs-check FAILED (${errors.length} errors)`);
  process.exit(1);
}
console.log(`docs-check ok (${rows.length} tracker rows)`);
