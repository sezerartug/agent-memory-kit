// Pure helpers for scripts/docs-check.mjs: tracker validation, ID no-loss, dated follow-ups, link check.
// Zero dependencies. Everything configurable lives in docs-check.config.json (merged over DEFAULTS).
import { existsSync } from 'node:fs';

export const KEYS = ['id', 'title', 'type', 'owner', 'status', 'priority', 'opened', 'next', 'source', 'proof'];

export const DEFAULTS = {
  trackerFile: 'docs/WORK.md',
  archiveFile: 'docs/archive/WORK-CLOSED.md',
  docsDir: 'docs',
  baseDir: '', // folder that doc paths are relative to ('' = project root; 'template' to check the kit's template)
  idPrefix: 'W',
  idDigits: 4,
  columns: {
    id: 'ID',
    title: 'Title',
    type: 'Type',
    owner: 'Owner',
    status: 'Status',
    priority: 'Priority',
    opened: 'Opened',
    next: 'Next',
    source: 'Source',
    proof: 'Proof',
  },
  types: ['request', 'decision', 'bug', 'watch', 'idea', 'external', 'question'],
  owners: ['owner', 'agent'],
  statuses: ['open', 'in-progress', 'local', 'shipped', 'on-hold', 'dropped', 'answered'],
  priorities: ['P1', 'P2', 'P3', '-'],
  closedStatuses: ['shipped', 'dropped', 'answered'],
  proofStatuses: ['shipped', 'dropped', 'answered'],
  watchType: 'watch',
  questionType: 'question',
  views: { owner: 'owner', agent: 'agent', watch: 'watch', question: 'question' },
  linkScope: {
    files: ['CLAUDE.md'],
    prefixes: ['.claude/', 'scripts/', 'docs/'],
    skipPrefixes: ['docs/archive/'],
    skipFiles: [
      'scripts/tests/docs-check.test.mjs',
      'scripts/docs-check-lib.mjs',
      'scripts/docs-check.mjs',
      'scripts/docs-check.config.json',
      '.claude/commands/promote-rule.md',
    ],
  },
};

/**
 * Merges a user config over DEFAULTS.
 * - Top-level arrays (types, statuses, ...) are REPLACED by the user's value.
 * - Nested objects (columns, views, linkScope) are merged key by key; arrays inside them
 *   (linkScope.files, prefixes, skipPrefixes, skipFiles) are ADDED to the defaults (union, defaults first),
 *   so a project can add a scope or a skip without losing the shipped ones.
 */
export function mergeConfig(user = {}) {
  const out = { ...DEFAULTS };
  for (const [k, v] of Object.entries(user)) {
    if (v && typeof v === 'object' && !Array.isArray(v) && DEFAULTS[k]) {
      const merged = { ...DEFAULTS[k] };
      for (const [k2, v2] of Object.entries(v)) {
        merged[k2] =
          Array.isArray(v2) && Array.isArray(DEFAULTS[k][k2]) ? [...new Set([...DEFAULTS[k][k2], ...v2])] : v2;
      }
      out[k] = merged;
    } else out[k] = v;
  }
  return out;
}

/** Untracked (not ignored) files that the checker would have looked at: git add them before checking. */
export function untrackedInScope(untracked, cfg = DEFAULTS) {
  return untracked.filter((f) => inLinkScope(f, cfg));
}

export const viewNames = (cfg) => Object.keys(cfg.views);

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidDate(s) {
  if (!DATE_RE.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const idRegex = (cfg, flags = '') =>
  new RegExp(`\\b${escapeRe(cfg.idPrefix)}-\\d{${cfg.idDigits}}\\b`, flags);

export const headerCells = (cfg) => KEYS.map((k) => cfg.columns[k]);

/** Does this file get its `docs/...` references checked? */
export function inLinkScope(file, cfg = DEFAULTS) {
  const f = file.replace(/\\/g, '/');
  const s = cfg.linkScope;
  if (s.skipFiles.includes(f)) return false;
  if (s.skipPrefixes.some((p) => f.startsWith(p))) return false;
  if (!/\.(md|mdx|ts|tsx|mjs|js|cjs|sh|json|yml|yaml|txt|ps1)$/.test(f)) return false;
  if (/(^|\/)(pnpm-lock\.yaml|package-lock\.json|yarn\.lock)$/.test(f)) return false;
  return s.files.includes(f) || s.prefixes.some((p) => f.startsWith(p));
}

/** Extracts `<docsDir>/<path>` references: [{ref, line}]. Skips placeholders and extension-less names. */
export function extractDocRefs(text, cfg = DEFAULTS) {
  const out = [];
  const re = new RegExp(`(?<![\\w/.-])${escapeRe(cfg.docsDir)}/[A-Za-z0-9_\\-./]+`, 'g');
  text.split(/\r?\n/).forEach((l, i) => {
    for (const m of l.matchAll(re)) {
      const ref = m[0].replace(/[.,;:]+$/, '');
      const last = ref.split('/').pop();
      if (!ref.endsWith('/') && !/\.[A-Za-z0-9]+$/.test(last)) continue;
      if (/\.\./.test(ref) || /xxx|NNN|YYYY|MM-DD/i.test(ref)) continue;
      out.push({ ref, line: i + 1 });
    }
  });
  return out;
}

/** Returns errors for refs that do not exist. `exists(path)` is injectable for tests. */
export function checkLinks(file, text, cfg = DEFAULTS, exists = existsSync) {
  const errors = [];
  for (const { ref, line } of extractDocRefs(text, cfg)) {
    if (!exists(ref.replace(/\/$/, ''))) errors.push(`${file}:${line}: broken doc path: ${ref}`);
  }
  return errors;
}

/** Parses the tracker table. Returns [{line, row}] plus header problems. */
export function parseTable(text, cfg = DEFAULTS) {
  const rows = [];
  const errors = [];
  const header = headerCells(cfg);
  let headerSeen = false;
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim();
    if (!line.startsWith('|')) return;
    const cells = line.replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
    if (cells.every((c) => /^:?-{2,}:?$/.test(c))) return;
    if (!headerSeen) {
      if (cells[0] === header[0] && cells.length === header.length) {
        headerSeen = true;
        if (cells.join('|') !== header.join('|'))
          errors.push({ line: i + 1, msg: `column header must be: ${header.join(' | ')}` });
      }
      return;
    }
    if (cells.length !== header.length) {
      errors.push({ line: i + 1, msg: `expected ${header.length} columns, found ${cells.length}` });
      return;
    }
    rows.push({ line: i + 1, row: Object.fromEntries(KEYS.map((k, n) => [k, cells[n]])) });
  });
  if (!headerSeen && text.trim())
    errors.push({ line: 1, msg: `tracker table header not found: ${header.join(' | ')}` });
  return { rows, errors };
}

/** Validates parsed rows. Returns [{line, msg}]. */
export function validateRows(rows, cfg = DEFAULTS) {
  const errs = [];
  const seen = new Map();
  const idRe = new RegExp(`^${escapeRe(cfg.idPrefix)}-\\d{${cfg.idDigits}}$`);
  const oneOf = (v, list) => list.includes(v);
  for (const { line, row } of rows) {
    const e = (m) => errs.push({ line, msg: `${row.id || '?'}: ${m}` });
    if (!idRe.test(row.id)) e(`ID must look like ${cfg.idPrefix}-${'0'.repeat(cfg.idDigits)}`);
    else if (seen.has(row.id)) e(`duplicate ID (first seen on line ${seen.get(row.id)})`);
    else seen.set(row.id, line);
    if (!oneOf(row.type, cfg.types)) e(`invalid type "${row.type}" (${cfg.types.join('|')})`);
    if (!oneOf(row.owner, cfg.owners)) e(`invalid owner "${row.owner}" (${cfg.owners.join('|')})`);
    if (!oneOf(row.status, cfg.statuses)) e(`invalid status "${row.status}" (${cfg.statuses.join('|')})`);
    if (!oneOf(row.priority, cfg.priorities))
      e(`invalid priority "${row.priority}" (${cfg.priorities.join('|')})`);
    if (!isValidDate(row.opened)) e(`Opened must be YYYY-MM-DD: "${row.opened}"`);
    if (row.next && !isValidDate(row.next)) e(`Next must be a date or empty: "${row.next}"`);
    if (row.type === cfg.watchType && !row.next) e('watch rows need a Next date');
    if (cfg.proofStatuses.includes(row.status) && !row.proof)
      e(`status ${row.status} requires Proof`);
  }
  return errs;
}

export function extractIds(text, cfg = DEFAULTS) {
  return new Set(text.match(idRegex(cfg, 'g')) ?? []);
}

/** IDs present at HEAD but in neither the current tracker nor the archive (IDs are never deleted). */
export function findLostIds(headText, currentText, archiveText = '', cfg = DEFAULTS) {
  const have = new Set([...extractIds(currentText, cfg), ...extractIds(archiveText, cfg)]);
  return [...extractIds(headText, cfg)].filter((id) => !have.has(id)).sort();
}

export const isOpen = (row, cfg = DEFAULTS) => !cfg.closedStatuses.includes(row.status);

/** Warnings for open watch rows whose Next date is today or past. */
export function dateWarnings(rows, today, cfg = DEFAULTS) {
  const out = [];
  for (const { line, row } of rows) {
    if (!isOpen(row, cfg)) continue;
    if (row.type === cfg.watchType && isValidDate(row.next) && row.next <= today)
      out.push(`WARN ${cfg.trackerFile}:${line}: ${row.id} follow-up is due (${row.next}): ${row.title}`);
  }
  return out;
}

export const openQuestions = (rows, cfg = DEFAULTS) =>
  rows.filter(({ row }) => row.type === cfg.questionType && isOpen(row, cfg));

/** View filter: owner|agent filter by owner; the others by type. Open rows only. */
export function filterView(rows, view, cfg = DEFAULTS) {
  const target = cfg.views[view];
  return rows.filter(({ row }) => {
    if (!isOpen(row, cfg)) return false;
    return cfg.owners.includes(target) ? row.owner === target : row.type === target;
  });
}

/** Formats rows grouped by priority. */
export function formatView(rows, cfg = DEFAULTS) {
  const lines = [];
  for (const p of cfg.priorities) {
    const g = rows.filter(({ row }) => row.priority === p);
    if (!g.length) continue;
    lines.push(`${p === '-' ? 'No priority' : p} (${g.length})`);
    for (const { row } of g)
      lines.push(`  ${row.id}  [${row.type}/${row.status}] ${row.title}${row.next ? ` (next: ${row.next})` : ''}`);
  }
  return lines.length ? lines.join('\n') : '(no open rows)';
}
