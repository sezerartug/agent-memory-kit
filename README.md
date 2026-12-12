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

## Quick start (5 steps)

1. Download or clone this repository next to your project (or anywhere you like).
2. Start Claude Code inside this kit folder and run `/setup`; give it the path of your new project folder.
3. Answer the setup questions (language, project, team, risk areas, release process, models, memory). Accept the recommended defaults if unsure.
4. The agent copies `template/`, fills the placeholders, installs the seed memory into Claude Code's memory folder and runs `node scripts/docs-check.mjs`.
5. Start work. At session start the agent reads `docs/START.md`; at the end run `/session-close`; once a week `/weekly-memory-review`.

Needs Node 20 or newer for the checker; nothing else to install.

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
| `scripts/` | `docs-check` (+ tests), `leak-scan` (+ allowlist), `.github/workflows/ci.yml` runs both |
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
