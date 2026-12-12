// Tests for kit-diff: hashing, kit file set, init manifest parts, compare groups and the CLI.
// Run: node --test scripts/tests/kit-diff.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { hashFile, kitFiles, initManifestParts, compare, hasChanges } from '../kit-diff.mjs';

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), '..', 'kit-diff.mjs');
const D = 'docs'; // built at runtime so the link checker does not read fixture paths as doc links

// Temp roots contain a space and non-ASCII letters on purpose (an earlier bug in this repo).
function tmp(label = 'kit diff çğüş') {
  return mkdtempSync(join(tmpdir(), `${label}-`));
}
function put(root, rel, text) {
  const p = join(root, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, text);
  return p;
}
function makeKit(extra = {}) {
  const kit = tmp();
  const files = {
    'template/CLAUDE.md': '# Project\n',
    [`template/${D}/START.md`]: '# Start\n',
    [`template/${D}/WORK.md`]: '# Work\n',
    [`template/${D}/LOG.md`]: '# Log\n',
    [`template/${D}/daily/2026-01-01.md`]: '# Day\n',
    [`template/${D}/archive/WORK-CLOSED.md`]: '# Closed\n',
    'template/.claude/agents/test-runner.md': 'runner v1\n',
    'scripts/docs-check.mjs': '// checker\n',
    'scripts/docs-check-lib.mjs': '// lib\n',
    'scripts/docs-check.config.json': '{}\n',
    'scripts/tests/docs-check.test.mjs': '// t\n',
    'scripts/leak-scan.mjs': '// not a kit file\n',
    'memory/MEMORY.md': '# index\n',
    'memory/README.md': '# readme\n',
    'memory/feedback-alpha.md': 'alpha v1\n',
    'memory/feedback-beta.md': 'beta v1\n',
    'memory/user-not-a-rule.md': 'x\n',
    'playbook/README.md': '# pb\n',
    'playbook/flaky-test.md': 'flaky\n',
    ...extra,
  };
  for (const [rel, text] of Object.entries(files)) put(kit, rel, text);
  return kit;
}
// Install every kit file into a fresh project, return {kit, project, manifest}.
function installed(kitExtra) {
  const kit = makeKit(kitExtra);
  const project = tmp('proj ünï');
  for (const [rel, abs] of Object.entries(kitFiles(kit))) {
    put(project, rel, hashless(abs));
  }
  const parts = initManifestParts(kit, project);
  return { kit, project, manifest: { ...parts, droppedRules: [] } };
}
const hashless = (p) => readFileSync(p, 'utf8');
const cleanup = (...dirs) => dirs.forEach((d) => rmSync(d, { recursive: true, force: true }));
function run(args) {
  const r = spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' });
  return { code: r.status, out: r.stdout, err: r.stderr };
}

// ---- hashFile ----
test('hashFile: CRLF and LF content give the same hash', () => {
  const d = tmp();
  const a = put(d, 'a.md', 'line1\r\nline2\r\n');
  const b = put(d, 'b.md', 'line1\nline2\n');
  const c = put(d, 'c.md', 'line1\nline2 changed\n');
  assert.equal(hashFile(a), hashFile(b));
  assert.notEqual(hashFile(a), hashFile(c));
  assert.match(hashFile(a), /^[0-9a-f]{64}$/);
  cleanup(d);
});

// ---- kitFiles ----
test('kitFiles: template files map to project paths, plus the four checker files only', () => {
  const kit = makeKit();
  const keys = Object.keys(kitFiles(kit)).sort();
  assert.deepEqual(keys, [
    '.claude/agents/test-runner.md',
    'CLAUDE.md',
    `${D}/LOG.md`,
    `${D}/START.md`,
    `${D}/WORK.md`,
    `${D}/archive/WORK-CLOSED.md`,
    `${D}/daily/2026-01-01.md`,
    'scripts/docs-check-lib.mjs',
    'scripts/docs-check.config.json',
    'scripts/docs-check.mjs',
    'scripts/tests/docs-check.test.mjs',
  ]);
  for (const k of keys) assert.ok(!k.includes('\\'), `forward slashes only: ${k}`);
  cleanup(kit);
});

// ---- initManifestParts ----
test('initManifestParts: present files hashed, absent ones excluded, rules and playbook listed', () => {
  const kit = makeKit();
  const project = tmp('proj ünï');
  put(project, 'CLAUDE.md', '# My own\n');
  put(project, 'scripts/docs-check.mjs', '// checker\r\n'); // CRLF copy of kit file
  const p = initManifestParts(kit, project);
  assert.deepEqual(Object.keys(p).sort(), ['excluded', 'files', 'memoryRules', 'playbook']);
  assert.deepEqual(Object.keys(p.files).sort(), ['CLAUDE.md', 'scripts/docs-check.mjs']);
  assert.equal(p.files['CLAUDE.md'].installed, hashFile(join(project, 'CLAUDE.md')));
  assert.equal(p.files['CLAUDE.md'].kit, hashFile(join(kit, 'template/CLAUDE.md')));
  assert.equal(p.files['scripts/docs-check.mjs'].installed, p.files['scripts/docs-check.mjs'].kit);
  assert.ok(p.excluded.includes(`${D}/START.md`));
  assert.deepEqual(p.memoryRules.map((r) => r.name).sort(), ['feedback-alpha', 'feedback-beta']);
  assert.equal(p.memoryRules.find((r) => r.name === 'feedback-alpha').hash, hashFile(join(kit, 'memory/feedback-alpha.md')));
  assert.deepEqual(p.playbook, ['flaky-test']);
  cleanup(kit, project);
});

// ---- compare ----
test('compare: fresh install has nothing to do', () => {
  const { kit, project, manifest } = installed();
  const r = compare(kit, project, manifest);
  for (const [k, v] of Object.entries(r)) assert.deepEqual(v, [], k);
  assert.equal(hasChanges(r), false);
  cleanup(kit, project);
});

test('compare: newFiles and newConflicts', () => {
  const { kit, project, manifest } = installed();
  put(kit, `template/${D}/NEW.md`, 'new\n');
  put(kit, `template/${D}/CLASH.md`, 'kit clash\n');
  put(project, `${D}/CLASH.md`, 'mine\n');
  const r = compare(kit, project, manifest);
  assert.deepEqual(r.newFiles, [`${D}/NEW.md`]);
  assert.deepEqual(r.newConflicts, [`${D}/CLASH.md`]);
  assert.equal(hasChanges(r), true);
  cleanup(kit, project);
});

test('hasChanges: each actionable group alone triggers it; informational groups do not', () => {
  const empty = () => ({
    newFiles: [], updatable: [], conflicts: [], userEdited: [], removedInKit: [], deletedByUser: [],
    newConflicts: [], newRules: [], changedRules: [], newPlaybook: [],
  });
  for (const k of ['newFiles', 'updatable', 'conflicts', 'removedInKit', 'newConflicts', 'newRules', 'changedRules', 'newPlaybook'])
    assert.equal(hasChanges({ ...empty(), [k]: ['x'] }), true, k);
  for (const k of ['userEdited', 'deletedByUser']) assert.equal(hasChanges({ ...empty(), [k]: ['x'] }), false, k);
});

test('compare: updatable when kit changed and project file unedited', () => {
  const { kit, project, manifest } = installed();
  put(kit, 'template/.claude/agents/test-runner.md', 'runner v2\n');
  const r = compare(kit, project, manifest);
  assert.deepEqual(r.updatable, ['.claude/agents/test-runner.md']);
  assert.deepEqual(r.conflicts, []);
  assert.equal(hasChanges(r), true);
  cleanup(kit, project);
});

test('compare: conflicts when kit changed and project file edited', () => {
  const { kit, project, manifest } = installed();
  put(kit, 'template/CLAUDE.md', '# Project v2\n');
  put(project, 'CLAUDE.md', '# Project, my edit\n');
  const r = compare(kit, project, manifest);
  assert.deepEqual(r.conflicts, ['CLAUDE.md']);
  assert.deepEqual(r.updatable, []);
  cleanup(kit, project);
});

test('compare: userEdited is informational only (no changes)', () => {
  const { kit, project, manifest } = installed();
  put(project, 'CLAUDE.md', '# edited\n');
  const r = compare(kit, project, manifest);
  assert.deepEqual(r.userEdited, ['CLAUDE.md']);
  assert.equal(hasChanges(r), false);
  cleanup(kit, project);
});

test('compare: CRLF re-save of an installed file is not an edit', () => {
  const { kit, project, manifest } = installed();
  put(project, 'CLAUDE.md', '# Project\r\n');
  const r = compare(kit, project, manifest);
  assert.deepEqual(r.userEdited, []);
  cleanup(kit, project);
});

test('compare: deletedByUser is informational, even when the kit changed', () => {
  const { kit, project, manifest } = installed();
  unlinkSync(join(project, `${D}/START.md`));
  put(kit, `template/${D}/START.md`, '# Start v2\n');
  const r = compare(kit, project, manifest);
  assert.deepEqual(r.deletedByUser, [`${D}/START.md`]);
  assert.deepEqual(r.newFiles, []);
  assert.equal(hasChanges(r), false);
  cleanup(kit, project);
});

test('compare: removedInKit', () => {
  const { kit, project, manifest } = installed();
  unlinkSync(join(kit, 'template/.claude/agents/test-runner.md'));
  const r = compare(kit, project, manifest);
  assert.deepEqual(r.removedInKit, ['.claude/agents/test-runner.md']);
  assert.equal(hasChanges(r), true);
  cleanup(kit, project);
});

test('compare: an excluded file is never reported, present or absent in the project', () => {
  const { kit, project, manifest } = installed();
  delete manifest.files[`${D}/START.md`];
  manifest.excluded = [`${D}/START.md`];
  put(kit, `template/${D}/START.md`, '# Start v2\n');
  let r = compare(kit, project, manifest);
  assert.ok(!Object.values(r).flat().includes(`${D}/START.md`));
  unlinkSync(join(project, `${D}/START.md`));
  r = compare(kit, project, manifest);
  assert.ok(!Object.values(r).flat().includes(`${D}/START.md`));
  assert.equal(hasChanges(r), false);
  cleanup(kit, project);
});

test('compare: newRules, changedRules; dropped rule not offered again', () => {
  const { kit, project, manifest } = installed();
  manifest.memoryRules = manifest.memoryRules.filter((m) => m.name !== 'feedback-beta');
  manifest.droppedRules = ['feedback-beta'];
  put(kit, 'memory/feedback-alpha.md', 'alpha v2\n');
  put(kit, 'memory/feedback-gamma.md', 'gamma\n');
  const r = compare(kit, project, manifest);
  assert.deepEqual(r.newRules, ['feedback-gamma']);
  assert.deepEqual(r.changedRules, ['feedback-alpha']);
  assert.equal(hasChanges(r), true);
  cleanup(kit, project);
});

test('compare: only memory/feedback-* count as rules', () => {
  const { kit, project, manifest } = installed();
  put(kit, 'memory/project-thing.md', 'x\n');
  const r = compare(kit, project, manifest);
  assert.deepEqual(r.newRules, []);
  cleanup(kit, project);
});

test('compare: newPlaybook (README is not an entry)', () => {
  const { kit, project, manifest } = installed();
  put(kit, 'playbook/deploy-fails.md', 'x\n');
  const r = compare(kit, project, manifest);
  assert.deepEqual(r.newPlaybook, ['deploy-fails']);
  cleanup(kit, project);
});

test('compare: missing optional manifest arrays are tolerated', () => {
  const { kit, project } = installed();
  const r = compare(kit, project, {});
  assert.ok(r.newConflicts.length > 0);
  assert.deepEqual(r.newRules, ['feedback-alpha', 'feedback-beta']);
  cleanup(kit, project);
});

// Regression: a file the owner kept in existing-project mode differs from the kit at install,
// so it is recorded owner: true and a later kit change is a conflict, never `updatable`.
test('owner-kept file (different at install) goes to conflicts after a kit change', () => {
  const kit = makeKit();
  const project = tmp('proj ünï');
  for (const [rel, abs] of Object.entries(kitFiles(kit))) put(project, rel, hashless(abs));
  put(project, '.claude/agents/test-runner.md', 'my own runner\n'); // kept as owner's own at setup
  const manifest = { ...initManifestParts(kit, project), droppedRules: [] };
  put(kit, 'template/.claude/agents/test-runner.md', 'runner v2\n');
  const r = compare(kit, project, manifest);
  assert.deepEqual(r.updatable, []);
  assert.deepEqual(r.conflicts, ['.claude/agents/test-runner.md']);
  cleanup(kit, project);
});

// Regression: owner answers "keep mine", /kit-update step 7 refreshes `installed` and keeps the
// OLD kit hash; the next run must not call the owner's file safe to replace.
test('keep-mine after a conflict stays a conflict on the next run', () => {
  const { kit, project, manifest } = installed();
  const oldKit = manifest.files['CLAUDE.md'].kit;
  put(kit, 'template/CLAUDE.md', '# Project v2\n');
  put(project, 'CLAUDE.md', '# mine\n');
  assert.deepEqual(compare(kit, project, manifest).conflicts, ['CLAUDE.md']);
  const next = { ...initManifestParts(kit, project), droppedRules: [] };
  next.files['CLAUDE.md'].kit = oldKit; // as kit-update.md step 7 says
  const r = compare(kit, project, next);
  assert.deepEqual(r.updatable, []);
  assert.deepEqual(r.conflicts, ['CLAUDE.md']);
  cleanup(kit, project);
});

// ---- seed-only files and owner: true ----
const SEED = [`${D}/WORK.md`, `${D}/LOG.md`, `${D}/daily/2026-01-01.md`, `${D}/archive/WORK-CLOSED.md`];

test('seed-only: initManifestParts neither tracks nor excludes them', () => {
  const { kit, project, manifest } = installed();
  for (const f of SEED) {
    assert.ok(!(f in manifest.files), f);
    assert.ok(!manifest.excluded.includes(f), f);
  }
  unlinkSync(join(project, `${D}/LOG.md`));
  const p = initManifestParts(kit, project);
  assert.ok(!p.excluded.includes(`${D}/LOG.md`));
  cleanup(kit, project);
});

test('seed-only: never reported when edited, deleted, changed in the kit, or new in the kit', () => {
  const { kit, project, manifest } = installed();
  put(project, `${D}/WORK.md`, '# Work with my rows\n');
  put(project, `${D}/daily/2026-01-01.md`, '# my day\n');
  unlinkSync(join(project, `${D}/LOG.md`));
  unlinkSync(join(project, `${D}/archive/WORK-CLOSED.md`));
  for (const f of SEED) put(kit, `template/${f}`, '# kit v2\n');
  put(kit, `template/${D}/daily/2026-02-02.md`, '# new day\n');
  put(kit, `template/${D}/DECISIONS.md`, '# new\n');
  put(kit, `template/${D}/FEATURES.md`, '# new\n');
  put(kit, `template/${D}/BUGS.md`, '# new\n');
  const r = compare(kit, project, manifest);
  for (const [k, v] of Object.entries(r)) assert.deepEqual(v, [], k);
  assert.equal(hasChanges(r), false);
  cleanup(kit, project);
});

test('seed-only: an old manifest that still lists them reports nothing for them', () => {
  const { kit, project, manifest } = installed();
  manifest.files[`${D}/WORK.md`] = { installed: 'old', kit: 'old' };
  put(kit, `template/${D}/WORK.md`, '# kit v2\n');
  const r = compare(kit, project, manifest);
  assert.ok(!Object.values(r).flat().includes(`${D}/WORK.md`));
  cleanup(kit, project);
});

test('similar names outside the seed list are still tracked', () => {
  const { kit, project, manifest } = installed();
  put(kit, `template/${D}/guides/LOG.md`, '# guide\n');
  put(kit, `template/${D}/dailyish.md`, '# x\n');
  const r = compare(kit, project, manifest);
  assert.deepEqual(r.newFiles, [`${D}/dailyish.md`, `${D}/guides/LOG.md`]);
  cleanup(kit, project);
});

function ownerKept() {
  const { kit, project } = installed();
  put(project, 'CLAUDE.md', '# Project, kept as mine\n');
  const manifest = { ...initManifestParts(kit, project), droppedRules: [] };
  return { kit, project, manifest };
}

test('owner: true is set only for files that differ from the kit at install', () => {
  const { kit, project, manifest } = ownerKept();
  assert.equal(manifest.files['CLAUDE.md'].owner, true);
  assert.equal(manifest.files[`${D}/START.md`].owner, undefined);
  cleanup(kit, project);
});

test('owner: true with an unchanged kit reports nothing (not userEdited either)', () => {
  const { kit, project, manifest } = ownerKept();
  const r = compare(kit, project, manifest);
  for (const [k, v] of Object.entries(r)) assert.deepEqual(v, [], k);
  cleanup(kit, project);
});

test('owner: true with a changed kit is a conflict, never updatable', () => {
  const { kit, project, manifest } = ownerKept();
  put(kit, 'template/CLAUDE.md', '# Project v2\n');
  let r = compare(kit, project, manifest);
  assert.deepEqual(r.conflicts, ['CLAUDE.md']);
  assert.deepEqual(r.updatable, []);
  assert.equal(hasChanges(r), true);
  put(project, 'CLAUDE.md', '# Project, kept and edited again\n'); // also edited later
  r = compare(kit, project, manifest);
  assert.deepEqual(r.conflicts, ['CLAUDE.md']);
  cleanup(kit, project);
});

test('owner: true file deleted by the owner is deletedByUser, not a conflict', () => {
  const { kit, project, manifest } = ownerKept();
  unlinkSync(join(project, 'CLAUDE.md'));
  put(kit, 'template/CLAUDE.md', '# Project v2\n');
  const r = compare(kit, project, manifest);
  assert.deepEqual(r.deletedByUser, ['CLAUDE.md']);
  assert.deepEqual(r.conflicts, []);
  cleanup(kit, project);
});

// ---- CLI ----
function cliFixture() {
  const { kit, project, manifest } = installed();
  writeFileSync(join(project, '.agent-memory-kit.json'), JSON.stringify(manifest));
  return { kit, project };
}

test('CLI: exit 0 and "Nothing to update." when up to date', () => {
  const { kit, project } = cliFixture();
  const r = run(['--kit', kit, '--project', project]);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /Nothing to update\./);
  cleanup(kit, project);
});

test('CLI: exit 1 with changes; --json parses and lists the groups', () => {
  const { kit, project } = cliFixture();
  put(kit, 'template/.claude/agents/test-runner.md', 'runner v2\n');
  const r = run(['--kit', kit, '--project', project, '--json']);
  assert.equal(r.code, 1, r.err);
  const j = JSON.parse(r.out);
  assert.deepEqual(j.updatable, ['.claude/agents/test-runner.md']);
  for (const k of ['newFiles', 'updatable', 'conflicts', 'userEdited', 'removedInKit', 'deletedByUser', 'newConflicts', 'newRules', 'changedRules', 'newPlaybook'])
    assert.ok(Array.isArray(j[k]), k);
  const t = run(['--kit', kit, '--project', project]);
  assert.equal(t.code, 1);
  assert.match(t.out, /updatable:\n {2}\.claude\/agents\/test-runner\.md/);
  cleanup(kit, project);
});

test('CLI: --manifest overrides the default path', () => {
  const { kit, project } = cliFixture();
  const other = tmp('mf dir ş');
  writeFileSync(join(other, 'm.json'), JSON.stringify({ files: {}, excluded: [], memoryRules: [], droppedRules: [], playbook: [] }));
  const r = run(['--kit', kit, '--project', project, '--manifest', join(other, 'm.json'), '--json']);
  assert.equal(r.code, 1);
  assert.ok(JSON.parse(r.out).newConflicts.includes('CLAUDE.md'));
  cleanup(kit, project, other);
});

test('CLI: --init prints the four parts as JSON, exit 0', () => {
  const { kit, project } = cliFixture();
  const r = run(['--kit', kit, '--project', project, '--init', '--json']);
  assert.equal(r.code, 0, r.err);
  const j = JSON.parse(r.out);
  assert.deepEqual(Object.keys(j).sort(), ['excluded', 'files', 'memoryRules', 'playbook']);
  assert.equal(Object.keys(j.files).length, 7);
  const r2 = run(['--kit', kit, '--project', project, '--init']);
  assert.deepEqual(JSON.parse(r2.out), j);
  cleanup(kit, project);
});

test('CLI: exit 2 on usage and read errors, message on stderr', () => {
  const { kit, project } = cliFixture();
  const missing = join(tmpdir(), 'kit diff yok ğ-does-not-exist');
  const bad = tmp('bad mf');
  writeFileSync(join(bad, '.agent-memory-kit.json'), '{ not json');
  const cases = [
    [],
    ['--kit', kit],
    ['--project', project],
    ['--kit', kit, '--project', project, '--bogus'],
    ['--kit', missing, '--project', project],
    ['--kit', kit, '--project', missing],
    ['--kit', kit, '--project', bad],
    ['--kit', kit, '--project', kit], // no manifest in the kit folder
    ['--kit', kit, '--project', project, '--manifest', join(bad, 'nope.json')],
  ];
  for (const args of cases) {
    const r = run(args);
    assert.equal(r.code, 2, `args: ${args.join(' ')} -> ${r.out}`);
    assert.match(r.err, /^kit-diff: /, args.join(' '));
    assert.equal(r.out, '');
  }
  cleanup(kit, project, bad);
});

test('CLI: a file (not a directory) as --kit is exit 2', () => {
  const { kit, project } = cliFixture();
  const r = run(['--kit', join(kit, 'memory/MEMORY.md'), '--project', project]);
  assert.equal(r.code, 2);
  assert.match(r.err, /not a directory/);
  cleanup(kit, project);
});
