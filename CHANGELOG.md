# Changelog

## Unreleased
- New rule: say it before starting when there is a clearly better way than the one the owner asked for (`feedback-propose-better-way-first`).
- Changed rule: the code agent neither writes nor runs tests; a separate agent verifies. Failing test first is mandatory only in critical areas. Role files, `team.md` and `CLAUDE.md` follow.
- Rules extended: a real example with every new rule; search the records before saying something is missing; one source per rule and contradiction audits; old questions in small batches; short agent briefing page; unique scratch file names; model aliases and a settings log; page speed measured on the live address; exit codes hidden by filters.
- Weekly review may correct an old rule line only where an explicit replacement exists, never for safety or money rules.
- Playbook: new entry "works only after a refresh"; deploy entry covers rollbacks refused by the migration tool.
- Personal-data pack: current and required version of legal texts; consent records are never rewritten.
- Docs: the seed memory has 42 rules.
- CI minutes budget rule extended: manual-only start through a guard script, with a daily limit and a monthly share, when repositories share one quota.
- Fix: frontmatter descriptions that contain a colon followed by a space are quoted in agents and commands (unquoted they are invalid YAML).
- New rule: CI minutes budget (batch pushes, path filters for docs, slow suites on a schedule, check remaining minutes).
- Rules extended (no new files): expert-field decisions labelled "researched"; separate test DB and port per parallel agent and splitting independent jobs; tester never edits production code; agents look at and measure screenshots; native select in phone emulation and a shared select component with scroll lock; reports list deviations from the brief; migration playbook covers parked features.

## 0.2.0
- Existing-project mode in `/setup`: detects a project with files, never overwrites (keep / take kit / merge), imports old TODO lists into the tracker, keeps same-named agents, adds only new memory rules, asks once before the first write.
- `.agent-memory-kit.json` manifest written by setup (version, source, language, packs, agents, memory rules, file hashes).
- `/kit-update` command (template, with a kit-root pointer) and `scripts/kit-diff.mjs` to update an installed project without losing edits.
- README: New project / Existing project paths, Updating, FAQ.
- Rule and file names are now stable (updates match by name); see CONTRIBUTING.
- Fix: git file lists are read NUL-separated, so non-ASCII file names are checked by docs-check and leak-scan.
- leak-scan scans every text file (binary skipped), reports unreadable files, treats local-list names literally.
- `baseDir` option and `scripts/docs-check.kit.config.json` to check the template at the kit root; CI runs it.

## 0.1.0

First release.
- 40 seed `feedback` memories with the reason for each rule.
- 18 playbook entries (symptom, first check, fix, rule it created).
- Project template: `CLAUDE.md`, start file, single tracker, decisions, feature cards, log, bug history, daily lists, guides index, team and model tiers, definition of done, security checklist, new-machine setup, role agents.
- Commands: `/setup` (interview-driven setup agent, kit root only), `/weekly-memory-review`, `/session-close`, `/promote-rule`.
- `scripts/docs-check`: tracker validation, ID no-loss against git HEAD, dated follow-up and open-question warnings, link check, views; configurable, zero dependencies, with tests.
- Optional domain packs: payments and financial apps, personal data.
- `scripts/leak-scan` with allowlist, `--report` and `--suggest`; GitHub Actions workflow running the tests and the leak scan.
- English and Turkish documentation.
