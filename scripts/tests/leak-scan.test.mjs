/* global process */
// Tests for scripts/leak-scan.mjs against temp git repos.
// Run: node --test scripts/tests/leak-scan.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync, execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Fixture terms are assembled at runtime so this file does not trip the scan itself.
const PW = ['pass', 'word'].join('');
const TK = ['to', 'ken'].join('');
const D = 'docs'; // keeps the link checker from reading fixture paths as doc links
const NAME = 'Zorblaxco'; // stands in for a private company name from the local list
const ALLOW = 'scripts/leak-scan.allow.txt';
const LOCAL = 'scripts/leak-scan.local.txt';

const scriptsDir = join(dirname(fileURLToPath(import.meta.url)), '..');

function write(dir, files) {
  for (const [p, c] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, p)), { recursive: true });
    writeFileSync(join(dir, p), c);
  }
}
/** Temp git repo with the scanner; `committed` files are committed, `.gitignore` included if given. */
function project(committed = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'sb-leak-'));
  mkdirSync(join(dir, 'scripts'), { recursive: true });
  copyFileSync(join(scriptsDir, 'leak-scan.mjs'), join(dir, 'scripts', 'leak-scan.mjs'));
  write(dir, { 'README.md': 'clean readme', ...committed });
  const g = (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { cwd: dir, stdio: 'ignore' });
  g('init', '-q');
  g('config', 'core.quotePath', 'true'); // git's default, pinned so a global setting cannot change the result
  g('add', '.');
  g('commit', '-q', '-m', 'init');
  return dir;
}
const run = (dir, ...a) => spawnSync(process.execPath, ['scripts/leak-scan.mjs', ...a], { cwd: dir, encoding: 'utf8' });
const clean = (dir) => rmSync(dir, { recursive: true, force: true });
const summary = (r) => r.stdout.match(/(\d+) hits to review, (\d+) allowlisted lines/)?.slice(1).map(Number);

test('a clean repo passes', () => {
  const dir = project();
  const r = run(dir);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.deepEqual(summary(r), [0, 0]);
  clean(dir);
});

test('a leak in a tracked file fails with file:line', () => {
  const dir = project({ 'notes.md': `line one\nthe ${PW} is here\n` });
  const r = run(dir);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /HIT +notes\.md:2:/);
  assert.deepEqual(summary(r), [1, 0]);
  clean(dir);
});

test('a leak in an untracked (not ignored) file is caught', () => {
  const dir = project();
  write(dir, { 'draft.md': `my ${TK} value` });
  const r = run(dir);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /HIT +draft\.md:1:/);
  clean(dir);
});

test('an ignored file is not scanned', () => {
  const dir = project({ '.gitignore': 'private/\nlocal-notes.md\n' });
  write(dir, { 'private/a.md': `${PW} here`, 'local-notes.md': `${TK} here` });
  const r = run(dir);
  assert.equal(r.status, 0, r.stdout);
  assert.ok(!r.stdout.includes('private/a.md'));
  assert.ok(!r.stdout.includes('local-notes.md'));
  clean(dir);
});

test('an allowlisted path + term passes and is counted as allowlisted', () => {
  const dir = project({ 'SECURITY.md': `never commit a ${PW}`, [ALLOW]: `# comment line\nSECURITY.md :: ${PW}\n` });
  const r = run(dir);
  assert.equal(r.status, 0, r.stdout);
  assert.deepEqual(summary(r), [0, 1]);
  clean(dir);
});

test('the allowlist term is compared case-insensitively', () => {
  const dir = project({ 'SECURITY.md': `the ${PW.toUpperCase()} rule`, [ALLOW]: `SECURITY.md :: ${PW}\n` });
  assert.equal(run(dir).status, 0);
  clean(dir);
});

test('an allowlisted path with a different term still fails', () => {
  const dir = project({ 'SECURITY.md': `a ${TK} only`, [ALLOW]: `SECURITY.md :: ${PW}\n` });
  const r = run(dir);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /HIT +SECURITY\.md:1:/);
  clean(dir);
});

test('one allowlisted term does not cover a second term on the same line', () => {
  const dir = project({ 'SECURITY.md': `${PW} and ${TK}`, [ALLOW]: `SECURITY.md :: ${PW}\n` });
  assert.equal(run(dir).status, 1);
  clean(dir);
});

test('an allowlisted term in a different path still fails', () => {
  const dir = project({ 'SECURITY.md': `${PW}`, 'other.md': `${PW}`, [ALLOW]: `SECURITY.md :: ${PW}\n` });
  const r = run(dir);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /HIT +other\.md:1:/);
  assert.deepEqual(summary(r), [1, 1]);
  clean(dir);
});

test('allowlist globs: * stays in one folder, ** crosses folders, term * matches any term', () => {
  const files = { [`${D}/a.md`]: `${PW}`, [`${D}/sub/b.md`]: `${PW}` };
  let dir = project({ ...files, [ALLOW]: `${D}/*.md :: ${PW}\n` });
  let r = run(dir);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /HIT +\S*sub\/b\.md/);
  clean(dir);
  dir = project({ ...files, [ALLOW]: `${D}/** :: ${PW}\n` });
  assert.equal(run(dir).status, 0);
  clean(dir);
  dir = project({ [`${D}/a.md`]: `${PW} ${TK}`, [ALLOW]: `${D}/a.md :: *\n` });
  assert.equal(run(dir).status, 0);
  clean(dir);
});

test('the allowlist file itself is not scanned', () => {
  const dir = project({ [ALLOW]: `README.md :: ${PW}\nREADME.md :: ${TK}\n` });
  const r = run(dir);
  assert.equal(r.status, 0, r.stdout);
  assert.ok(!r.stdout.includes(ALLOW));
  clean(dir);
});

test('a name from the git-ignored local list is caught, case-insensitively', () => {
  const dir = project({ '.gitignore': `${LOCAL}\n`, 'about.md': `built for ${NAME.toUpperCase()} staff` });
  assert.equal(run(dir).status, 0, 'without the local list the name is not a hit');
  write(dir, { [LOCAL]: `# my names\n${NAME.toLowerCase()}\n` });
  const r = run(dir);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /HIT +about\.md:1:/);
  assert.ok(!r.stdout.includes(LOCAL), 'the ignored local list must not be scanned');
  clean(dir);
});

test('--report lists allowlisted and open hits and exits 0', () => {
  const dir = project({ 'SECURITY.md': `${PW}`, 'leak.md': `${TK}`, [ALLOW]: `SECURITY.md :: ${PW}\n` });
  const r = run(dir, '--report');
  assert.equal(r.status, 0);
  assert.match(r.stdout, /allowed SECURITY\.md:1:/);
  assert.match(r.stdout, /HIT +leak\.md:1:/);
  assert.deepEqual(summary(r), [1, 1]);
  clean(dir);
});

test('--suggest prints allowlist lines that make the scan pass', () => {
  const dir = project({ 'SECURITY.md': `${PW.toUpperCase()} and ${TK}`, 'b.md': `${TK}` });
  const r = run(dir, '--suggest');
  const lines = r.stdout.split('\n').filter((l) => l.includes(' :: '));
  assert.deepEqual(lines, [`SECURITY.md :: ${PW}`, `SECURITY.md :: ${TK}`, `b.md :: ${TK}`]);
  write(dir, { [ALLOW]: lines.join('\n') + '\n' });
  assert.equal(run(dir).status, 0);
  clean(dir);
});

test('CRLF line endings in the allowlist and local list are handled', () => {
  const dir = project({ '.gitignore': `${LOCAL}\n`, 'SECURITY.md': `${PW}`, [ALLOW]: `SECURITY.md :: ${PW}\r\n` });
  assert.equal(run(dir).status, 0);
  write(dir, { [LOCAL]: `${NAME}\r\n`, 'x.md': NAME });
  assert.equal(run(dir).status, 1);
  clean(dir);
});

// BUG: git ls-files quotes non-ASCII paths by default (core.quotePath=true), e.g. "\303\247.md"; the quoted path
// fails existsSync and the file is silently skipped. scripts/leak-scan.mjs:44 should use -z (or core.quotePath=false).
test('TODO(bug): a leak in a file with a non-ASCII name is caught', { todo: 'leak-scan.mjs:44 reads quoted git paths' }, () => {
  const dir = project();
  write(dir, { 'notçlar.md': `${PW} here` });
  assert.equal(run(dir).status, 1);
  clean(dir);
});
