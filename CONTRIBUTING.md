# Contributing

The kit grows when people turn real lessons into rules. Improve a rule, add a playbook entry, add a domain pack, fix the checker, translate.

## Proposing a new rule

A rule file (`memory/feedback-<slug>.md`) has exactly these parts:

1. **Rule:** one to three imperative sentences, independent of any stack or product.
2. **Why:** the failure or cost it prevents, in general words.
3. **How to apply:** who does what, when, how to check. Mention related rules as `[[feedback-other]]`.
4. **Origin lesson** (in the pull request text, not necessarily in the file): what went wrong, generalised, without names, dates or tools.

Also: add one index line to `memory/MEMORY.md` (under 150 characters), a bullet in `template/docs/working-style.md` (and the Turkish file), a playbook entry if it is a "what to do when" situation, and a line in `CHANGELOG.md` under Unreleased.

A rule belongs in the core only if it helps most projects. A rule that only makes sense for one kind of product goes to `domain-packs/<name>/`. Prefer extending an existing rule over adding a near duplicate. A mistake made twice is a good candidate for a rule.

Format of memory files: frontmatter `name`, `description` (under about 100 characters), `metadata.type`; body with **Why:** and **How to apply:**. See `memory/README.md`.

## Stable names

Updates (`/kit-update`) match rules, playbook entries, template files and agents by file name. Keep names stable. A rename or removal needs a note in `CHANGELOG.md` (old name, new name) so installed projects can follow; prefer adding a new file over renaming.

## Playbook entries

Fields: title, **Symptom**, **First check**, **Fix**, **Rule it created** (link to the memory). Add it to `playbook/README.md`.

## Sanitization checklist (mandatory before every pull request)

Remove or rewrite every item from the source project:
- [ ] company, product, customer and person names; emails; phone numbers
- [ ] sector or business specifics (the example must work in any domain)
- [ ] technology and tool names of the source stack, product names of vendors
- [ ] hostnames, IP addresses, domains, ports, server paths, container names, key names, environment variable names, script names
- [ ] identifiers, invariant codes and error codes from the source project
- [ ] any credential, token, key, credential path, or description of a weakness in a real system
- [ ] concrete dates tied to the source history (use `YYYY-MM-DD`)
- [ ] the rule reads correctly for a project you have never seen

Then run `node scripts/leak-scan.mjs` (your own names go to `scripts/leak-scan.local.txt`, one name per line, matched literally and case-insensitively; git-ignored, never commit it). Generic hits (the words secret, token, password inside a rule about them) are accepted in the committed `scripts/leak-scan.allow.txt` (`path glob :: term`); a new hit that is not generic must be fixed, not allowlisted. `--report` lists all hits, `--suggest` prints allowlist lines to review. Explain every new allowlist line in the pull request.

## Commit identity

Use your host's noreply email address (for example the one GitHub shows under email settings) and a name you are comfortable publishing. Do not commit with a work or personal email; history is public and permanent. Check with `git log --format='%an %ae'` before opening a pull request.

## Code changes

`node --test scripts/tests/docs-check.test.mjs` must pass. Keep the checker zero-dependency. New behaviour needs a test. English identifiers and commit messages.

## Translations

Translate `README`, `template/docs/working-style.md`, and the template docs. Keep file names, IDs and enums unchanged (the checker reads them); translate columns via `docs-check.config.json`.
