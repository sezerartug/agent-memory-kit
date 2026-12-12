# Changelog

## Unreleased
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
