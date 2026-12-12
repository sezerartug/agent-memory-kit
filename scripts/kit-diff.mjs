#!/usr/bin/env node
// kit-diff: compare an installed project with its agent-memory-kit source. Zero dependencies.
// Usage:
//   node scripts/kit-diff.mjs --kit <kitDir> --project <projectDir> --init [--json]
//       Print the manifest parts computed now: files, excluded, memoryRules, playbook.
//   node scripts/kit-diff.mjs --kit <kitDir> --project <projectDir> [--manifest <file>] [--json]
//       Compare against the manifest (default <projectDir>/.agent-memory-kit.json).
// Exit codes: 0 nothing to do, 1 changes available, 2 usage or read error.
// Hashes: sha256 hex of the file content with CRLF normalised to LF.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

export const SCRIPT_FILES = [
  'scripts/docs-check.mjs',
  'scripts/docs-check-lib.mjs',
  'scripts/docs-check.config.json',
  'scripts/tests/docs-check.test.mjs',
];

// Owner-maintained logs: copied once at setup, never tracked, never updated.
export const SEED_ONLY = [
  'docs/WORK.md', 'docs/LOG.md', 'docs/DECISIONS.md', 'docs/FEATURES.md', 'docs/BUGS.md',
  'docs/archive/WORK-CLOSED.md',
];
export const isSeedOnly = (rel) => SEED_ONLY.includes(rel) || /^docs\/daily\/.+/.test(rel);

export function hashFile(p) {
  const text = readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
  return createHash('sha256').update(text).digest('hex');
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const norm = (p) => p.split(sep).join('/');

// Map of project-relative path -> absolute kit path.
export function kitFiles(kit) {
  const map = {};
  const tdir = join(kit, 'template');
  if (existsSync(tdir)) for (const f of walk(tdir)) map[norm(relative(tdir, f))] = f;
  for (const rel of SCRIPT_FILES) if (existsSync(join(kit, rel))) map[rel] = join(kit, rel);
  return map;
}

function listMd(dir, prefix) {
  if (!existsSync(dir)) return {};
  const out = {};
  for (const n of readdirSync(dir)) {
    if (n.endsWith('.md') && n.startsWith(prefix)) out[n.replace(/\.md$/, '')] = join(dir, n);
  }
  return out;
}
const kitRules = (kit) => listMd(join(kit, 'memory'), 'feedback-');
const kitPlaybook = (kit) => {
  const m = listMd(join(kit, 'playbook'), '');
  delete m.README;
  return m;
};

export function initManifestParts(kit, project) {
  const files = {};
  const excluded = [];
  for (const [rel, abs] of Object.entries(kitFiles(kit))) {
    if (isSeedOnly(rel)) continue;
    const mine = join(project, rel);
    if (existsSync(mine)) {
      const installed = hashFile(mine), kitHash = hashFile(abs);
      // A file that differs from the kit at install time was kept or merged by the owner.
      files[rel] = installed === kitHash ? { installed, kit: kitHash } : { installed, kit: kitHash, owner: true };
    }
    else excluded.push(rel);
  }
  const memoryRules = Object.entries(kitRules(kit)).map(([name, p]) => ({ name, hash: hashFile(p) }));
  return { files, excluded, memoryRules, playbook: Object.keys(kitPlaybook(kit)) };
}

export function compare(kit, project, manifest) {
  const res = {
    newFiles: [], updatable: [], conflicts: [], userEdited: [],
    removedInKit: [], deletedByUser: [], newConflicts: [],
    newRules: [], changedRules: [], newPlaybook: [],
  };
  const kf = kitFiles(kit);
  const mf = manifest.files || {};
  const excluded = new Set(manifest.excluded || []);
  for (const [rel, abs] of Object.entries(kf)) {
    if (isSeedOnly(rel)) continue;
    const mine = join(project, rel);
    const has = existsSync(mine);
    const rec = mf[rel];
    if (!rec) {
      if (excluded.has(rel)) continue;
      (has ? res.newConflicts : res.newFiles).push(rel);
      continue;
    }
    const kitChanged = hashFile(abs) !== rec.kit;
    if (!has) { res.deletedByUser.push(rel); continue; }
    const edited = hashFile(mine) !== rec.installed;
    if (kitChanged && (edited || rec.owner)) res.conflicts.push(rel);
    else if (kitChanged) res.updatable.push(rel);
    else if (edited) res.userEdited.push(rel);
  }
  for (const rel of Object.keys(mf)) if (!kf[rel]) res.removedInKit.push(rel);
  const have = new Map((manifest.memoryRules || []).map((r) => [r.name, r.hash]));
  const dropped = new Set(manifest.droppedRules || []);
  for (const [name, p] of Object.entries(kitRules(kit))) {
    if (!have.has(name)) { if (!dropped.has(name)) res.newRules.push(name); }
    else if (have.get(name) !== hashFile(p)) res.changedRules.push(name);
  }
  const seen = new Set(manifest.playbook || []);
  for (const name of Object.keys(kitPlaybook(kit))) if (!seen.has(name)) res.newPlaybook.push(name);
  for (const k of Object.keys(res)) res[k].sort();
  return res;
}

export function hasChanges(r) {
  return ['newFiles', 'updatable', 'conflicts', 'removedInKit', 'newConflicts', 'newRules', 'changedRules', 'newPlaybook']
    .some((k) => r[k].length > 0);
}

function parseArgs(argv) {
  const a = { json: false, init: false };
  for (let i = 0; i < argv.length; i++) {
    const v = argv[i];
    if (v === '--json') a.json = true;
    else if (v === '--init') a.init = true;
    else if (v === '--kit' || v === '--project' || v === '--manifest') a[v.slice(2)] = argv[++i];
    else throw new Error(`unknown argument: ${v}`);
  }
  if (!a.kit || !a.project) throw new Error('--kit and --project are required');
  return a;
}

function main() {
  let a;
  try {
    a = parseArgs(process.argv.slice(2));
    for (const d of [a.kit, a.project]) if (!existsSync(d) || !statSync(d).isDirectory()) throw new Error(`not a directory: ${d}`);
    if (a.init) {
      console.log(JSON.stringify(initManifestParts(a.kit, a.project), null, 2));
      return 0;
    }
    const mpath = a.manifest || join(a.project, '.agent-memory-kit.json');
    if (!existsSync(mpath)) throw new Error(`manifest not found: ${mpath}`);
    const res = compare(a.kit, a.project, JSON.parse(readFileSync(mpath, 'utf8')));
    if (a.json) console.log(JSON.stringify(res, null, 2));
    else {
      for (const [k, v] of Object.entries(res)) if (v.length) console.log(`${k}:\n${v.map((x) => `  ${x}`).join('\n')}`);
      if (!hasChanges(res)) console.log('Nothing to update.');
    }
    return hasChanges(res) ? 1 : 0;
  } catch (e) {
    console.error(`kit-diff: ${e.message}`);
    return 2;
  }
}

import { fileURLToPath } from 'node:url';
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) process.exitCode = main();
