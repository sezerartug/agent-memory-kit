# agent-memory-kit

A "second brain" starter kit for AI coding agents (built for Claude Code). It turns the working rules, processes and lessons learned from building a real product into something every new project gets on day one.

[Türkçe](README.tr.md)

## Why

Coding agents forget. Every new project, every `/clear`, every new machine starts from zero: the agent guesses, repeats old mistakes, loses questions, and the owner re-explains the same preferences. This kit keeps the knowledge in files:

- **Rules with reasons** (`memory/`, `template/docs/working-style.md`): 40 seed rules, each stating WHY it exists, so you can drop or change a rule when its reason no longer holds.
- **What to do when...** (`playbook/`): symptom, first check, fix and the rule it created, for flaky tests, failed deploys, lost questions, exposed secrets and more.
- **Records** (`template/docs/`): one tracker for all work, decisions with reasons, feature cards, log, bug history, daily lists.
- **Team** (`template/.claude/agents/`, `template/docs/team.md`): a coordinator plus role agents, with model tiers so cost stays under control.
- **Automation** (`scripts/docs-check`): a zero-dependency checker for the tracker, link check and dated follow-ups.
- **A setup agent** (`/setup`) that interviews you and installs all of it.

## Quick start

Needs Node 20 or newer for the checker; nothing else to install. First download or clone this repository next to your project (or anywhere you like), then start Claude Code inside the kit folder and run `/setup`. It checks the target folder and picks the path for you.

### New project

1. Run `/setup` and give the path of your new (empty) project folder.
2. Answer the setup questions (language, project, team, risk areas, release process, models, memory). Accept the recommended defaults if unsure.
3. The agent copies `template/`, fills the placeholders, installs the seed memory into Claude Code's memory folder, writes `.agent-memory-kit.json` and runs `node scripts/docs-check.mjs`.
4. Start work. At session start the agent reads `docs/START.md`; at the end run `/session-close`; once a week `/weekly-memory-review`.

### Existing project

1. Run `/setup` and give the path of the project that already has files. Setup sees them and switches to existing-project mode.
2. It never overwrites. Missing files are copied, identical ones skipped, and for a file that differs you choose: keep mine, take the kit's, or merge (the kit's missing sections are appended).
3. Old TODO or tracker files can be imported into `docs/WORK.md`; the old files stay, with an optional "moved" note. Your agents with the same name are kept. Only memory rules you do not have yet are added.
4. You see one summary and answer one yes before anything is written; if the repo has uncommitted changes, a commit or stash point comes first.

## Updating

Run `/kit-update` inside the installed project. It finds the kit through `.agent-memory-kit.json`, shows the CHANGELOG entries since your version, lists new and changed rules, playbook entries and template files, updates files you never edited, asks keep/take/merge for files you edited, applies only what you approve, runs the checker and commits locally. It never pushes.

## FAQ

- **Can I uninstall?** Yes. Delete the files the kit added (the list is in `.agent-memory-kit.json`: `files`), the memory rules you do not want (`memoryRules`), and the manifest. Your own files and history are untouched; git can undo everything.
- **Which files are mine to edit?** All of them. The kit only keeps the content hash from install time, so an update can tell your edits from untouched files and never overwrites yours without asking. Exception: the logs the project is expected to edit (`docs/WORK.md`, `LOG.md`, `DECISIONS.md`, `FEATURES.md`, `BUGS.md`, `archive/WORK-CLOSED.md`, `daily/`) are copied once at setup and never tracked or updated afterwards. A file you kept or merged at setup is never replaced silently; it asks again only if the kit changes it. Rule and file names should stay stable, because updates match by name.
- **What does the manifest contain?** Kit version and source path, setup date, language, packs, agents, installed and dropped memory rules (with hashes), and the installed template files with hashes. No secrets and no personal data.
- **Does it send data anywhere?** No. Everything is local files; the kit never contacts a server and never pushes. `git pull` of the kit happens only if you say yes.

## How it works

```
 owner  <--- plain-language reports, "waiting for answer" block --->  coordinator (main session, thin)
                                                                        |
        +-----------------------------+---------------------+-----------+---------------+
        |                             |                     |                           |
   role agents                  seed memory           project docs                 scripts/docs-check
 (tiers S0..S3, tests by     (40 rules + why,        START  WORK(tracker)          validates tracker rows,
  a different model)          loaded each session)   DECISIONS FEATURES LOG        IDs never lost (git HEAD),
        |                             |               BUGS daily/ guides/            due follow-ups, questions,
        +--------- playbook: what to do when... ------+                              broken doc links
                                    |
                    /session-close  /weekly-memory-review  /promote-rule
                                    |
                     improvements flow back to this kit (sanitized)
```

Everything is plain markdown plus one script. Nothing leaves your machine; the setup agent never asks for secrets.

## What is in the box

| Path | Content |
|---|---|
| `template/` | Files copied into a new project: `CLAUDE.md`, `docs/`, `.claude/agents/`, `.claude/commands/` (not `setup`, which stays in the kit at `.claude/commands/setup.md`) |
| `memory/` | Seed memory (40 rules) and `README.md` explaining the 4 memory types |
| `playbook/` | 18 "what to do when" entries |
| `domain-packs/` | Optional rules per product domain (payments and financial apps, personal data) |
| `scripts/` | `docs-check` (+ tests), `kit-diff` (used by `/kit-update`), `leak-scan` (+ allowlist), `.github/workflows/ci.yml` runs both |
| `CONTRIBUTING.md` | How to propose a rule; sanitization checklist |

Why this layout: `template/` is what a project owns and edits; `memory/` is installed outside the project (Claude Code's memory folder); `playbook/` and `domain-packs/` are read on demand and stay in the kit; `scripts/` is copied into the project so the checker runs there.

## Configure the checker

`scripts/docs-check.config.json` sets the tracker file, ID prefix, column names and all enums (types, owners, statuses, priorities). Change them to match your language or workflow; the tests in `scripts/tests/` cover the config.

```
node scripts/docs-check.mjs                 # validate everything
node scripts/docs-check.mjs --view owner    # open rows waiting on the owner, by priority
node --test scripts/tests/docs-check.test.mjs
node scripts/docs-check.mjs --config scripts/docs-check.kit.config.json   # at the kit root: checks the template itself
```

The default config targets a project (tracker at `docs/WORK.md`); the kit root has no such folder, so use the kit config there. `baseDir` in the config sets the folder doc paths are relative to.

## Contributing

Lessons learned in your own project can become rules for everybody: run `/promote-rule` inside the project, it strips project specifics and prepares a branch and pull request text for you to review. Read `CONTRIBUTING.md` first: a rule needs the rule, the why, how to apply, and the generalised origin lesson. Never include secrets or names from your project (see `SECURITY.md`).

## License

MIT. See `LICENSE`.
