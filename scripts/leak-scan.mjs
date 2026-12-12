/* global console, process */
// Heuristic leak scan: looks in tracked AND untracked-but-not-ignored files for words and shapes that
// usually mean project-specific content or secrets leaked in.
//
//   node scripts/leak-scan.mjs            exit 1 if any hit is not allowlisted
//   node scripts/leak-scan.mjs --report   print every hit (allowlisted ones marked), always exit 0
//   node scripts/leak-scan.mjs --suggest  print allowlist lines for the current hits (review before committing)
//
// Allowlist (committed): scripts/leak-scan.allow.txt, one entry per line: `<path glob> :: <term>`.
//   Path glob: `*` matches within one folder level, `**` across folders. Term: the matched text, compared
//   case-insensitively, or `*` for any term. Lines starting with # are comments.
// Your own names (company, product, person, host): scripts/leak-scan.local.txt, one name per line, matched
// literally and case-insensitively (git-ignored; never commit it, it would reveal what you are hiding).
// Every text file is scanned (binary = a NUL byte in the first 8 KB, skipped and counted).
import { execFileSync } from 'node:child_process';
import { existsSync, openSync, readSync, closeSync, readFileSync } from 'node:fs';

const INSENSITIVE = [
  'password', 'passwd', 'secret', 'token', 'api[_-]?key', 'BEGIN [A-Z ]*PRIVATE KEY',
  '\\b\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\b', '[A-Za-z0-9._-]+@[A-Za-z0-9-]+\\.[a-z]{2,}',
  'ssh-(rsa|ed25519)', 'https?://[^\\s)]*\\.(com|net|org|io)\\b',
];
const SENSITIVE = ['\\b[A-Z]{2}\\d{2}[A-Z0-9]{11,30}\\b']; // generic account-number shape
const ALLOW_FILE = 'scripts/leak-scan.allow.txt';
const LOCAL_FILE = 'scripts/leak-scan.local.txt';
const SELF = ['scripts/leak-scan.mjs', ALLOW_FILE];

const args = process.argv.slice(2);
const report = args.includes('--report');
const suggest = args.includes('--suggest');

const lines = (f) => (existsSync(f) ? readFileSync(f, 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')) : []);
const local = lines(LOCAL_FILE).map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const regexes = [new RegExp(`(${[...INSENSITIVE, ...local].join('|')})`, 'gi'), new RegExp(`(${SENSITIVE.join('|')})`, 'g')];

const globToRe = (g) =>
  new RegExp('^' + g.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*/g, '\u0000').replace(/\*/g, '[^/]*').replace(/\u0000/g, '.*') + '$');
const allow = lines(ALLOW_FILE).map((l) => {
  const [g, t = '*'] = l.split('::').map((s) => s.trim());
  return { re: globToRe(g), term: t.toLowerCase() };
});
const allowed = (file, term) => allow.some((a) => a.re.test(file) && (a.term === '*' || a.term === term.toLowerCase()));

// -z and core.quotePath=false: non-ASCII file names come back verbatim instead of quoted/escaped.
const git = (...a) =>
  execFileSync('git', ['-c', 'core.quotePath=false', ...a, '-z'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
    .split('\0')
    .filter(Boolean);
const listed = [...new Set([...git('ls-files'), ...git('ls-files', '--others', '--exclude-standard')])].filter((f) => !SELF.includes(f));

function isBinary(path) {
  const fd = openSync(path, 'r');
  try {
    const buf = Buffer.alloc(8192);
    const n = readSync(fd, buf, 0, 8192, 0);
    return buf.subarray(0, n).includes(0);
  } finally {
    closeSync(fd);
  }
}
const files = [];
let unreadable = 0;
let missing = 0;
let binary = 0;
for (const f of listed) {
  try {
    if (isBinary(f)) binary += 1;
    else files.push(f);
  } catch (e) {
    if (e.code === 'ENOENT') missing += 1; // listed by git but deleted in the working tree
    else unreadable += 1;
    console.log(`${e.code === 'ENOENT' ? 'MISSING   ' : 'UNREADABLE'} ${f}: ${e.code ?? e.message}`);
  }
}

let bad = 0;
let ok = 0;
const sug = new Set();
for (const f of files) {
  readFileSync(f, 'utf8').split('\n').forEach((text, i) => {
    const terms = new Set();
    for (const re of regexes) for (const m of text.matchAll(re)) terms.add(m[0]);
    if (!terms.size) return;
    const open = [...terms].filter((t) => !allowed(f, t));
    if (open.length) bad += 1;
    else ok += 1;
    for (const t of open) sug.add(`${f} :: ${t.toLowerCase()}`);
    if (report || open.length) console.log(`${open.length ? 'HIT    ' : 'allowed'} ${f}:${i + 1}: ${text.trim().slice(0, 120)}`);
  });
}
if (suggest) console.log([...sug].sort().join('\n'));
console.log(`${bad} hits to review, ${ok} allowlisted lines, ${binary} binary files skipped, ${missing} deleted-but-listed, ${unreadable} unreadable`);
process.exit(report || (!bad && !unreadable) ? 0 : 1);
