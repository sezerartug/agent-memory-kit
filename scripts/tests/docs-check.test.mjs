/* global process */
// Tests for docs-check-lib.mjs and the CLI. Run: node --test scripts/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync, execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEFAULTS,
  KEYS,
  mergeConfig,
  headerCells,
  inLinkScope,
  extractDocRefs,
  checkLinks,
  parseTable,
  validateRows,
  isValidDate,
  extractIds,
  findLostIds,
  dateWarnings,
  openQuestions,
  filterView,
  formatView,
} from '../docs-check-lib.mjs';

const HEADER = `| ${headerCells(DEFAULTS).join(' | ')} |`;
const SEP = `| ${KEYS.map(() => '--').join(' | ')} |`;
const BASE = {
  id: 'W-0001', title: 'Title', type: 'request', owner: 'agent', status: 'open',
  priority: 'P2', opened: '2026-01-05', next: '', source: 'LOG', proof: '',
};
const mk = (o = {}) => ({ ...BASE, ...o });
const line = (r) => `| ${KEYS.map((k) => r[k]).join(' | ')} |`;
const table = (...rs) => [HEADER, SEP, ...rs.map((r) => line(mk(r)))].join('\n');
const rowsOf = (...rs) => rs.map((r, i) => ({ line: i + 10, row: mk(r) }));
const errsFor = (o) => validateRows([{ line: 7, row: mk(o) }]);

// 1. links
test('extractDocRefs finds refs in markdown, comments, quotes', () => {
  const t = ['See [x](docs/a.md) and `docs/b.md`.', '// see docs/guides/c.md', 'dir: docs/daily/'].join('\n');
  assert.deepEqual(extractDocRefs(t).map((r) => `${r.line}:${r.ref}`), ['1:docs/a.md', '1:docs/b.md', '2:docs/guides/c.md', '3:docs/daily/']);
});

test('extractDocRefs strips trailing punctuation and skips placeholders, extension-less and relative paths', () => {
  const t = 'end docs/a.md. docs/b.md, docs/daily/YYYY-MM-DD.md docs/xxx.md docs/README docs/folder apps/docs/x.md ./docs/y.md docs/../z.md';
  assert.deepEqual(extractDocRefs(t).map((r) => r.ref), ['docs/a.md', 'docs/b.md']);
});

test('extractDocRefs honours a custom docsDir', () => {
  const cfg = mergeConfig({ docsDir: 'knowledge' });
  assert.deepEqual(extractDocRefs('see knowledge/a.md and docs/b.md', cfg).map((r) => r.ref), ['knowledge/a.md']);
});

test('checkLinks reports only missing files', () => {
  const errs = checkLinks('F.md', 'docs/a.md\ndocs/b.md', DEFAULTS, (p) => p === 'docs/a.md');
  assert.deepEqual(errs, ['F.md:2: broken doc path: docs/b.md']);
});

test('inLinkScope', () => {
  assert.equal(inLinkScope('CLAUDE.md'), true);
  assert.equal(inLinkScope('docs/guides/x.md'), true);
  assert.equal(inLinkScope('docs/archive/old.md'), false);
  assert.equal(inLinkScope('docs\\guides\\x.md'), true);
  assert.equal(inLinkScope('scripts/tests/docs-check.test.mjs'), false);
  assert.equal(inLinkScope('src/app.ts'), false);
  assert.equal(inLinkScope('docs/image.png'), false);
});

// 2. config
test('mergeConfig overrides one level deep and keeps other defaults', () => {
  const cfg = mergeConfig({ idPrefix: 'T', columns: { id: 'Nr' }, types: ['a', 'watch', 'question'] });
  assert.equal(cfg.idPrefix, 'T');
  assert.equal(cfg.columns.id, 'Nr');
  assert.equal(cfg.columns.title, 'Title');
  assert.deepEqual(cfg.types, ['a', 'watch', 'question']);
  assert.equal(cfg.trackerFile, 'docs/WORK.md');
});

test('custom column names and ID prefix are honoured', () => {
  const cfg = mergeConfig({ idPrefix: 'T', columns: { id: 'Nr', title: 'Baslik' } });
  const head = `| ${headerCells(cfg).join(' | ')} |`;
  const text = [head, SEP, line(mk({ id: 'T-0001' }))].join('\n');
  const { rows, errors } = parseTable(text, cfg);
  assert.equal(errors.length, 0);
  assert.deepEqual(validateRows(rows, cfg), []);
  assert.ok(validateRows(parseTable([head, SEP, line(mk({ id: 'W-0001' }))].join('\n'), cfg).rows, cfg).length > 0);
});

// 3. table parsing
test('parseTable reads rows and skips the separator', () => {
  const { rows, errors } = parseTable(table({}, { id: 'W-0002' }));
  assert.equal(errors.length, 0);
  assert.deepEqual(rows.map((r) => r.row.id), ['W-0001', 'W-0002']);
});

test('parseTable flags a wrong column count and a missing header', () => {
  const bad = [HEADER, SEP, '| W-0001 | only | three |'].join('\n');
  assert.match(parseTable(bad).errors[0].msg, /expected 10 columns, found 3/);
  assert.match(parseTable('| a | b |\n| 1 | 2 |').errors[0].msg, /header not found/);
  assert.deepEqual(parseTable('').errors, []);
});

test('parseTable flags a renamed header', () => {
  const swapped = `| ${['ID', 'Name', ...headerCells(DEFAULTS).slice(2)].join(' | ')} |`;
  assert.match(parseTable([swapped, SEP].join('\n')).errors[0].msg, /column header must be/);
});

// 4. validation
test('a valid row has no errors', () => assert.deepEqual(errsFor({}), []));

test('validation rejects bad enums, bad ID and bad dates', () => {
  assert.match(errsFor({ id: 'X1' })[0].msg, /ID must look like/);
  assert.match(errsFor({ type: 'task' })[0].msg, /invalid type/);
  assert.match(errsFor({ owner: 'bob' })[0].msg, /invalid owner/);
  assert.match(errsFor({ status: 'done' })[0].msg, /invalid status/);
  assert.match(errsFor({ priority: 'P9' })[0].msg, /invalid priority/);
  assert.match(errsFor({ opened: '2026-02-30' })[0].msg, /Opened must be/);
  assert.match(errsFor({ next: 'soon' })[0].msg, /Next must be/);
});

test('watch rows need Next; closed statuses need Proof', () => {
  assert.match(errsFor({ type: 'watch' })[0].msg, /Next date/);
  assert.deepEqual(errsFor({ type: 'watch', next: '2026-03-01' }), []);
  for (const status of ['shipped', 'dropped', 'answered'])
    assert.match(errsFor({ status })[0].msg, /requires Proof/);
  assert.deepEqual(errsFor({ status: 'shipped', proof: 'commit abc' }), []);
});

test('duplicate IDs are reported', () => {
  const errs = validateRows(rowsOf({}, {}));
  assert.equal(errs.length, 1);
  assert.match(errs[0].msg, /duplicate ID/);
});

test('isValidDate', () => {
  assert.equal(isValidDate('2026-02-28'), true);
  assert.equal(isValidDate('2026-02-29'), false);
  assert.equal(isValidDate('26-1-1'), false);
});

// 5. ID no-loss
test('findLostIds ignores IDs moved to the archive and finds deleted ones', () => {
  const head = 'W-0001 W-0002 W-0003';
  assert.deepEqual(findLostIds(head, 'W-0001', 'W-0002'), ['W-0003']);
  assert.deepEqual(findLostIds(head, 'W-0001 W-0002 W-0003'), []);
  assert.deepEqual([...extractIds('W-0001 X-0002 W-12')], ['W-0001']);
});

// 6. warnings and views
test('dateWarnings only fires for open watch rows that are due', () => {
  const rs = rowsOf(
    { id: 'W-0001', type: 'watch', next: '2026-01-01' },
    { id: 'W-0002', type: 'watch', next: '2026-12-31' },
    { id: 'W-0003', type: 'watch', next: '2026-01-01', status: 'shipped', proof: 'x' },
    { id: 'W-0004', type: 'request', next: '2026-01-01' },
  );
  const w = dateWarnings(rs, '2026-06-01');
  assert.equal(w.length, 1);
  assert.match(w[0], /W-0001 follow-up is due/);
});

test('openQuestions lists only open question rows', () => {
  const rs = rowsOf({ id: 'W-0001', type: 'question', owner: 'owner' }, { id: 'W-0002', type: 'question', status: 'answered', proof: 'x' });
  assert.deepEqual(openQuestions(rs).map((r) => r.row.id), ['W-0001']);
});

test('filterView splits by owner or type and hides closed rows', () => {
  const rs = rowsOf(
    { id: 'W-0001', owner: 'owner' },
    { id: 'W-0002', owner: 'agent' },
    { id: 'W-0003', type: 'watch', next: '2026-01-01' },
    { id: 'W-0004', owner: 'owner', status: 'dropped', proof: 'x' },
  );
  assert.deepEqual(filterView(rs, 'owner').map((r) => r.row.id), ['W-0001']);
  assert.deepEqual(filterView(rs, 'agent').map((r) => r.row.id), ['W-0002', 'W-0003']);
  assert.deepEqual(filterView(rs, 'watch').map((r) => r.row.id), ['W-0003']);
});

test('formatView groups by priority in order', () => {
  const out = formatView(rowsOf({ id: 'W-0001', priority: 'P3' }, { id: 'W-0002', priority: 'P1' }, { id: 'W-0003', priority: '-' }));
  assert.ok(out.indexOf('P1 (1)') < out.indexOf('P3 (1)'));
  assert.ok(out.includes('No priority (1)'));
  assert.equal(formatView([]), '(no open rows)');
});

// 7. CLI against a temp git repo
const here = dirname(fileURLToPath(import.meta.url));
const scriptsDir = join(here, '..');

function project(files) {
  const dir = mkdtempSync(join(tmpdir(), 'sb-'));
  mkdirSync(join(dir, 'scripts'), { recursive: true });
  for (const f of ['docs-check.mjs', 'docs-check-lib.mjs', 'docs-check.config.json']) copyFileSync(join(scriptsDir, f), join(dir, 'scripts', f));
  for (const [p, c] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, p)), { recursive: true });
    writeFileSync(join(dir, p), c);
  }
  const g = (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { cwd: dir, stdio: 'ignore' });
  g('init', '-q');
  g('add', '.');
  g('commit', '-q', '-m', 'init');
  return { dir, g };
}
const run = (dir, ...a) => spawnSync(process.execPath, ['scripts/docs-check.mjs', ...a], { cwd: dir, encoding: 'utf8' });

test('CLI passes on a clean project, warns on due watch and open question', () => {
  const t = table({ id: 'W-0001', type: 'watch', next: '2020-01-01' }, { id: 'W-0002', type: 'question', owner: 'owner' });
  const { dir } = project({ 'docs/WORK.md': t, 'CLAUDE.md': 'see docs/WORK.md' });
  const r = run(dir);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stderr, /W-0001 follow-up is due/);
  assert.match(r.stderr, /W-0002 waits for the owner/);
  assert.match(r.stdout, /docs-check ok \(2 tracker rows\)/);
  rmSync(dir, { recursive: true, force: true });
});

test('CLI fails on a broken link and on an invalid row', () => {
  const { dir } = project({ 'docs/WORK.md': table({ status: 'weird' }), 'CLAUDE.md': 'see docs/missing.md' });
  const r = run(dir);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /broken doc path: docs\/missing\.md/);
  assert.match(r.stderr, /invalid status/);
  rmSync(dir, { recursive: true, force: true });
});

test('CLI fails when an ID disappears and passes when it moves to the archive', () => {
  const { dir } = project({ 'docs/WORK.md': table({ id: 'W-0001' }, { id: 'W-0002' }) });
  writeFileSync(join(dir, 'docs/WORK.md'), table({ id: 'W-0001' }));
  let r = run(dir);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /W-0002 existed at HEAD/);
  mkdirSync(join(dir, 'docs/archive'), { recursive: true });
  writeFileSync(join(dir, 'docs/archive/WORK-CLOSED.md'), '| W-0002 | closed |');
  r = run(dir);
  assert.equal(r.status, 0, r.stderr);
  rmSync(dir, { recursive: true, force: true });
});

test('CLI --view prints open rows by priority and rejects unknown views', () => {
  const { dir } = project({ 'docs/WORK.md': table({ id: 'W-0001', owner: 'owner', priority: 'P1' }, { id: 'W-0002', owner: 'agent' }) });
  const r = run(dir, '--view', 'owner');
  assert.equal(r.status, 0);
  assert.match(r.stdout, /P1 \(1\)/);
  assert.match(r.stdout, /W-0001/);
  assert.ok(!r.stdout.includes('W-0002'));
  assert.equal(run(dir, '--view', 'nope').status, 1);
  rmSync(dir, { recursive: true, force: true });
});
