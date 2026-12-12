// Tests for mergeConfig: nested arrays (linkScope.*) are added to the defaults, top-level arrays are replaced.
// Run: node --test scripts/tests/merge-config.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULTS, mergeConfig, inLinkScope } from '../docs-check-lib.mjs';

const D = 'docs'; // built at runtime so the link checker does not read fixture paths as doc links
const snapshot = () => JSON.parse(JSON.stringify(DEFAULTS));

test('empty user config equals DEFAULTS', () => {
  assert.deepEqual(mergeConfig({}), snapshot());
  assert.deepEqual(mergeConfig(), snapshot());
});

test('linkScope arrays are merged additively, defaults first', () => {
  const cfg = mergeConfig({ linkScope: { prefixes: ['src/'], files: ['README.md'] } });
  assert.deepEqual(cfg.linkScope.prefixes, [...DEFAULTS.linkScope.prefixes, 'src/']);
  assert.deepEqual(cfg.linkScope.files, [...DEFAULTS.linkScope.files, 'README.md']);
  assert.deepEqual(cfg.linkScope.skipPrefixes, DEFAULTS.linkScope.skipPrefixes);
  assert.deepEqual(cfg.linkScope.skipFiles, DEFAULTS.linkScope.skipFiles);
});

test('skipPrefixes and skipFiles are merged additively', () => {
  const cfg = mergeConfig({ linkScope: { skipPrefixes: ['docs/old/'], skipFiles: ['scripts/gen.mjs'] } });
  assert.deepEqual(cfg.linkScope.skipPrefixes, [...DEFAULTS.linkScope.skipPrefixes, 'docs/old/']);
  assert.deepEqual(cfg.linkScope.skipFiles, [...DEFAULTS.linkScope.skipFiles, 'scripts/gen.mjs']);
});

test('merge dedupes entries already in the defaults and repeated user entries', () => {
  const cfg = mergeConfig({
    linkScope: { files: ['CLAUDE.md', 'README.md', 'README.md'], prefixes: ['docs/', 'src/', 'docs/'] },
  });
  assert.deepEqual(cfg.linkScope.files, ['CLAUDE.md', 'README.md']);
  assert.deepEqual(cfg.linkScope.prefixes, [...DEFAULTS.linkScope.prefixes, 'src/']);
  for (const k of ['files', 'prefixes', 'skipPrefixes', 'skipFiles'])
    assert.equal(new Set(cfg.linkScope[k]).size, cfg.linkScope[k].length, `${k} has duplicates`);
});

test('a user list equal to the defaults stays unchanged (no duplication)', () => {
  const cfg = mergeConfig({ linkScope: snapshot().linkScope });
  assert.deepEqual(cfg.linkScope, DEFAULTS.linkScope);
});

test('top-level arrays are replaced, not merged', () => {
  const cfg = mergeConfig({ types: ['a', 'watch', 'question'], statuses: ['open', 'shipped'] });
  assert.deepEqual(cfg.types, ['a', 'watch', 'question']);
  assert.deepEqual(cfg.statuses, ['open', 'shipped']);
  assert.deepEqual(mergeConfig({ types: [] }).types, []);
});

test('nested non-array keys still override one by one; unknown nested keys pass through', () => {
  const cfg = mergeConfig({ columns: { id: 'Nr' }, views: { mine: 'owner' }, linkScope: { extra: true } });
  assert.equal(cfg.columns.id, 'Nr');
  assert.equal(cfg.columns.title, 'Title');
  assert.equal(cfg.views.mine, 'owner');
  assert.equal(cfg.views.owner, 'owner');
  assert.equal(cfg.linkScope.extra, true);
  assert.deepEqual(cfg.linkScope.prefixes, DEFAULTS.linkScope.prefixes);
});

test('merging does not mutate DEFAULTS', () => {
  const before = snapshot();
  const cfg = mergeConfig({ linkScope: { prefixes: ['src/'], skipFiles: ['x.md'] }, columns: { id: 'Nr' }, types: ['a'] });
  cfg.linkScope.prefixes.push('later/');
  cfg.columns.title = 'changed';
  assert.deepEqual(DEFAULTS, before);
});

test('inLinkScope honours an added prefix and keeps the default skips', () => {
  const cfg = mergeConfig({ linkScope: { prefixes: ['src/'], skipFiles: ['src/gen.md'] } });
  assert.equal(inLinkScope('src/a.md', cfg), true);
  assert.equal(inLinkScope('src/gen.md', cfg), false);
  assert.equal(inLinkScope(`${D}/archive/old.md`, cfg), false);
  assert.equal(inLinkScope('scripts/docs-check.mjs', cfg), false);
  assert.equal(inLinkScope('CLAUDE.md', cfg), true);
});
