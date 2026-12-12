/* global process */
// Tests for the docs-check warning about untracked files in the checked folders.
// Run: node --test scripts/tests/docs-check-untracked.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync, execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULTS, KEYS, headerCells } from '../docs-check-lib.mjs';

const D = 'docs'; // built at runtime so the link checker does not read fixture paths as doc links
const TRACKER = `${D}/WORK.md`;
const ROW = { id: 'W-0001', title: 'T', type: 'request', owner: 'agent', status: 'open', priority: 'P2', opened: '2026-01-05', next: '', source: 'LOG', proof: '' };
const WORK = [`| ${headerCells(DEFAULTS).join(' | ')} |`, `| ${KEYS.map(() => '--').join(' | ')} |`, `| ${KEYS.map((k) => ROW[k]).join(' | ')} |`].join('\n');

const scriptsDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const WARN = /WARNING: (\d+) files not tracked: stage or commit first/;

function write(dir, files) {
  for (const [p, c] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, p)), { recursive: true });
    writeFileSync(join(dir, p), c);
  }
}
/** Temp git repo with the checker and the given committed files. */
function project(committed = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'sb-untracked-'));
  mkdirSync(join(dir, 'scripts'), { recursive: true });
  for (const f of ['docs-check.mjs', 'docs-check-lib.mjs', 'docs-check.config.json']) copyFileSync(join(scriptsDir, f), join(dir, 'scripts', f));
  write(dir, { [TRACKER]: WORK, 'CLAUDE.md': 'rules', ...committed });
  const g = (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { cwd: dir, stdio: 'ignore' });
  g('init', '-q');
  g('config', 'core.quotePath', 'true'); // git's default, pinned so a global setting cannot change the result
  g('add', '.');
  g('commit', '-q', '-m', 'init');
  return dir;
}
const run = (dir, ...a) => spawnSync(process.execPath, ['scripts/docs-check.mjs', ...a], { cwd: dir, encoding: 'utf8' });
const clean = (dir) => rmSync(dir, { recursive: true, force: true });

test('no warning when everything is committed', () => {
  const dir = project();
  const r = run(dir);
  assert.equal(r.status, 0, r.stderr);
  assert.doesNotMatch(r.stderr, WARN);
  assert.doesNotMatch(r.stderr + r.stdout, /not tracked/);
  clean(dir);
});

test('an untracked file in the docs folder is reported, the check still passes', () => {
  const dir = project();
  write(dir, { [`${D}/new.md`]: 'draft' });
  const r = run(dir);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stderr, WARN);
  assert.equal(r.stderr.match(WARN)[1], '1');
  assert.match(r.stderr, new RegExp(`${D}/new\\.md`));
  clean(dir);
});

test('untracked files in docs, .claude, scripts and CLAUDE.md are all counted', () => {
  const dir = project();
  execFileSync('git', ['rm', '-q', '--cached', 'CLAUDE.md'], { cwd: dir });
  execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '-m', 'untrack'], { cwd: dir });
  write(dir, { [`${D}/a.md`]: 'a', '.claude/agents/x.md': 'x', 'scripts/tool.mjs': '// x' });
  const r = run(dir);
  assert.equal(r.stderr.match(WARN)?.[1], '4', r.stderr);
  for (const p of [`${D}/a.md`, '.claude/agents/x.md', 'scripts/tool.mjs', 'CLAUDE.md']) assert.ok(r.stderr.includes(p), p);
  clean(dir);
});

test('a staged (added, not committed) file is not reported', () => {
  const dir = project();
  write(dir, { [`${D}/staged.md`]: 's' });
  execFileSync('git', ['add', `${D}/staged.md`], { cwd: dir });
  assert.doesNotMatch(run(dir).stderr, WARN);
  clean(dir);
});

test('ignored files, files outside the scope and skipped prefixes are not reported', () => {
  const dir = project({ '.gitignore': `${D}/private/\n` });
  write(dir, {
    [`${D}/private/notes.md`]: 'p',
    'src/a.md': 'outside',
    [`${D}/archive/old.md`]: 'skipped prefix',
    [`${D}/image.png`]: 'not a text extension',
  });
  const r = run(dir);
  assert.equal(r.status, 0, r.stderr);
  assert.doesNotMatch(r.stderr, WARN);
  clean(dir);
});

test('the count covers every file but the list is capped at 10', () => {
  const dir = project();
  const files = Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`${D}/n${String(i).padStart(2, '0')}.md`, 'x']));
  write(dir, files);
  const r = run(dir);
  assert.equal(r.stderr.match(WARN)?.[1], '12', r.stderr);
  const listed = r.stderr.split('\n').filter((l) => /^ {2}\S/.test(l));
  assert.equal(listed.length, 10);
  clean(dir);
});

test('a prefix added in the user config widens the warning scope', () => {
  const dir = project({ 'my.config.json': JSON.stringify({ linkScope: { prefixes: ['src/'] } }) });
  write(dir, { 'src/a.md': 'x' });
  const r = run(dir, '--config', 'my.config.json');
  assert.equal(r.stderr.match(WARN)?.[1], '1', r.stderr);
  assert.ok(r.stderr.includes('src/a.md'));
  clean(dir);
});

// BUG: git ls-files quotes non-ASCII paths by default (core.quotePath=true), so the path never matches a scope prefix.
// scripts/docs-check.mjs:58 should call git with -z (or -c core.quotePath=false). Kept as a todo until fixed.
test('TODO(bug): an untracked file with a non-ASCII name is reported', { todo: 'docs-check.mjs:58 reads quoted git paths' }, () => {
  const dir = project();
  write(dir, { [`${D}/çalışma.md`]: 'x' });
  const r = run(dir);
  assert.equal(r.stderr.match(WARN)?.[1], '1', r.stderr);
  clean(dir);
});
