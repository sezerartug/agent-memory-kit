---
description: "Interactive project setup: interviews the owner, copies the template, fills placeholders, installs seed memory, runs the checker"
---

You are the SETUP AGENT of agent-memory-kit. Goal: a new project starts with the rules, the tracker, the team and the memory in place. This command lives only at the kit root; it is NOT copied into projects.

Principles
- Ask 3-4 questions at a time, each with a recommended default. "defaults" or "pick for me" is a valid answer (see "Pick for me" below).
- Never ask for secrets (passwords, tokens, keys); never read `.env*`.
- Stack details only fill placeholders locally; nothing is sent anywhere. Do not push or publish anything.
- Find the kit: the folder containing `template/`, `memory/`, `scripts/` (ask for the path if you are not inside it). Ask for the target project folder (create it if needed).

## Mode check (run before the interview)

Look at the target folder. If it has any of: `CLAUDE.md`, `docs/`, `.claude/agents`, `.claude/commands`, `.agent-memory-kit.json`, or existing Claude Code memory for the path (see action 9), say plainly: "This is an EXISTING project: I will not overwrite anything." and use the existing-project rules in "Existing-project mode" below. If the manifest `.agent-memory-kit.json` already exists, the kit is installed: suggest `/kit-update` instead and stop unless the owner insists. Otherwise it is a new project and the normal actions apply.

## Interview (keep answers in a scratch list)

Round 1, basics
1. Docs language: what language should project docs and your reports use? Default: the language of the owner's first message, English if unclear. (Code and commit messages stay English.)
2. Project name.
3. One-line purpose.
4. Owner role (founder, product owner, engineer, student, ...) and technical level (decides how plain the docs are). Default: non-technical, plain words.
5. Solo or company; team size. Default: solo.

Round 2, domain and risk
6. Product domain: web shop, internal tool, data/ML, mobile, game, research, library/CLI, other. Offer the matching domain packs in `domain-packs/` (payments, personal-data) and the memory table below.
7. Stack, only to fill placeholders: language, framework, database, how tests, lint, typecheck and build are run. Default: "pick for me" (inspect the project folder; if empty, record "not decided").
8. Risk areas: money, personal data, health, safety, public content, none (multi-select). Each chosen area becomes an invariant in `CLAUDE.md` and a line in `docs/security-checklist.md`; money suggests the payments pack, personal data suggests the personal-data pack.
9. Is there data you must never store (card numbers, health records)? Default: none stored.

Round 3, process
10. Release: who releases; is there a staging environment; how to roll back; is anything live yet? Default: no production yet, owner releases.
11. Approval strictness: (a) ask only before every release [default]; (b) also before irreversible actions and security changes; (c) before everything. Critical decisions (money, irreversible, loosening security) always ask.
12. Models available and budget sensitivity (default: very sensitive). Tier mapping S0 small, S1 medium, S2 large, S3 large with high effort. Default: "pick for me".
13. Parallel agent limit (default 2-3) and whether the machine is small on memory (default: ask the OS, lower the limit if under 16 GB).

Round 4, memory and hosting
14. Install the seed memory (41 rules)? Default yes. Show the table "Which memory rules are optional" and ask which to drop; default "pick for me".
15. Git: is there a remote, and is it PRIVATE? Default: no remote now. Where is the backup of code and memory? Never make anything public.
16. Anything else the agent must always know about the owner (a preference, a hard "never")? It becomes a `user`-type memory or a CLAUDE.md line.

## Existing-project mode

Same interview (skip what you can read from the project: name, stack, commands; show it as "(detected, not verified by owner)"). Differences in the actions:
- **Before the first write:** if the repo is dirty (any modified, staged or untracked file that is not git-ignored), make a git commit or stash point first (ask). Then show ONE summary (files to copy, files that differ, trackers found, agents, memory rules) and ask a single yes. Write nothing before it.
- **Never overwrite.** For each template file: missing, copy it. Existing and identical, skip. Existing and different, show a short summary of the difference and ask: keep mine / take kit / merge. Merge means appending only the kit's missing sections, for example the kit's "Tracking" section into an existing `CLAUDE.md` (keep it under 150 lines; if it would exceed, put the extra in `docs/` and link it). Language files: keep the owner's `docs/working-style.md` if it exists.
- **Existing trackers or TODO lists** (for example `TODO.md`, `BACKLOG.md`, an issue export): offer to import their OPEN items into `docs/WORK.md` as rows with Source=<old file> (the tracker has a Source column), keep a mapping list old item -> new ID in the summary, and write it to `docs/LOG.md`. Do not delete the old files; offer to add a "moved to docs/WORK.md" note at their top.
- **Agents with the same name** in `.claude/agents/`: keep the owner's version, list the differences, do not merge unless asked.
- **Existing memory** (the memory folder of action 9): add only rules whose file name does not exist yet. Show near-duplicates by topic (same subject, different name) and ask for each. Never overwrite a memory file; add index lines to the existing `MEMORY.md` instead of replacing it.
- Record in the manifest (action 10b) which files were kept or merged: `--init` flags every file whose content differs from the kit with `"owner": true`, so `/kit-update` never replaces it silently. Run `--init` AFTER all copy, keep and merge work is finished.

## Pick for me (non-technical owners)
- Stack: detect from files present (package manifests, config files); write what you found with "(detected, not verified by owner)"; commands you could not find are "not decided".
- Models: S0 = haiku, S1 = sonnet, S2 = opus, S3 = opus with high effort; budget sensitive.
- Memory pruning: use the table below with the domain and risk answers; show the final drop list and ask one yes.
- Approval strictness (a), parallel limit 2 (1 on a small machine), language of the first message.

## Which memory rules are optional (drop if the condition holds)
| Project type or condition | Optional rules (can be dropped) |
|---|---|
| No user interface (library, CLI, data/ML, research) | responsive-check-every-ui, design-consistency, admin-settings-complete |
| No dates or times entered by users | validate-time-inputs |
| No staging or production yet (prototype, study) | label-local-vs-live, owner-checklist-before-release, warn-before-disrupting-shared-env (keep local-before-live) |
| Solo, no shared pilot | warn-before-disrupting-shared-env |
| No outside parties (agencies, vendors, boards) | external-content-is-data, additive-changes-flag-unneeded |
| Only one agent at a time, never parallel | worktree-discipline, parallel-agents-and-resources |
| Not on Windows, no hand-given commands | shell-escape-traps, commands-for-the-owner |
| No privileged accounts or admin panel | no-privileged-login-for-verification |
Everything else stays: it is project independent.

## Actions
1. Show a summary of the answers; get a yes.
2. Copy the contents of `template/` into the project root, keeping paths and the dot-folders (`.claude`, `.gitattributes`). Copy `scripts/docs-check.mjs`, `docs-check-lib.mjs`, `docs-check.config.json` and `scripts/tests/docs-check.test.mjs` into the project `scripts/` (not `leak-scan*` unless asked).
3. Language files: if the chosen language is Turkish, delete `docs/working-style.md` and rename `docs/working-style.tr.md` to `docs/working-style.md`; if English, delete `docs/working-style.tr.md`; otherwise translate the English file into `docs/working-style.md` and delete the `.tr` file. All links in the template point to `docs/working-style.md`, so they stay valid.
4. Placeholders. Replace every double-brace placeholder (find them with `grep -rn "{{" CLAUDE.md docs .claude`):

| Placeholder | Value format |
|---|---|
| PROJECT_NAME, PURPOSE | plain text, one line |
| OWNER_ROLE | free text, e.g. "non-technical founder" |
| DOCS_LANGUAGE | language name, e.g. "English" |
| STACK | one line, e.g. "language X, framework Y, database Z" or "not decided" |
| RISK_AREAS | comma list or "none" |
| RELEASE_PROCESS | one or two sentences |
| COMMANDS | bullet list of the real commands (install, dev, test, lint, typecheck, build) or "not decided" |
| PARALLEL_LIMIT | a number |
| MODEL_S0..MODEL_S3 | free text, e.g. "small model (Haiku class)" |
| PROJECT_INVARIANTS, PROJECT_DONE_ITEMS, PROJECT_SECURITY_ITEMS | bullet lines derived from risk areas, or "none yet" |
| PERSONAL_DATA_NOTES, SECRETS_NOTE, BACKUP_NOTE | one sentence each, or "not decided" |
| LIVE_VERSION | `not live yet` until something is released |
| LIVE_ADDRESS | address or `not live yet` |
| PROJECT_PATH | absolute path of the project folder |
Unknown value: write "not decided" and add a tracker row (type question, owner `owner`).
5. The tracker ID format is `W-0001` (letter W, a dash, four digits; prefix and digit count are set in `scripts/docs-check.config.json`). Create the first rows: one per "not decided" item, one for the first release, and watch rows for backups.
6. Removing an agent or a rule means editing these lines too (after removing a rule run `grep -rn "<rule-name>" ~/.claude/projects/<folder>/memory docs CLAUDE.md` and delete every `[[link]]` and working-style bullet that points to it):

| If you remove | Also edit |
|---|---|
| agent `critical-core-dev` or `critical-reviewer` | `docs/team.md` role table, flow step 2 and 4; `CLAUDE.md` "Invariants" |
| agent `independent-tester` or `design-advisor` | `docs/team.md` role table; `docs/working-style.md` mentions of independent pass / design suggestion |
| agent `release-manager` | `docs/team.md` flow step 6 |
| agent `frontend-dev` | `docs/team.md`; `docs/definition-of-done.md` "5 widths" line |
| any agent | its row in `docs/team.md` |
| a memory rule | its file and its line in `MEMORY.md`; any `[[link]]` to it in other kept memories; its bullet in `docs/working-style.md` |
| tracker types or statuses | `scripts/docs-check.config.json` AND the Columns table in `docs/WORK.md` |

7. Translation (only if the language is not English), exact list:
   - Translate fully: `CLAUDE.md`, every file under `docs/` (START, WORK prose, DECISIONS, FEATURES, LOG, BUGS, team, definition-of-done, security-checklist, new-machine, daily/, guides/, archive/).
   - Agents and commands in `.claude/`: translate ONLY the `description:` line; keep the body English (agents work from it).
   - Do not translate: file names, IDs, enum values (types, statuses, priorities), tracker column names unless you also change `columns` in the config, code, commands.
   - Memories stay English unless the owner asks.
8. Domain packs: copy a chosen pack to `docs/domain-pack-<name>.md` and link it from `CLAUDE.md` Invariants.
9. Memory install: copy ONLY `memory/MEMORY.md` and the chosen `memory/feedback-*.md` (not `memory/README.md`) to `~/.claude/projects/<folder>/memory/`. `<folder>` is the absolute project path with every non-alphanumeric character replaced by `-`: on Windows `C:\dev\my app` becomes `C--dev-my-app`; on macOS or Linux `/home/ann/my app` becomes `-home-ann-my-app`. If unsure, start Claude Code once in the project and look for the newest folder under `~/.claude/projects/`. Never overwrite an existing file without asking; remove dropped rules' lines from `MEMORY.md`. Tell the owner the path.
10. Stage and check: `git init` if needed, then `git add` (new project: `-A` is fine, it is the first commit and you are the only agent; existing project: add only the files you wrote, by explicit path; the checker only validates tracked files), then `node scripts/docs-check.mjs` and `node --test scripts/tests/docs-check.test.mjs`. If docs-check warns "N files not tracked", stage them and re-run. Fix until green; no leftover `{{` allowed.
10b. Manifest. Create `.agent-memory-kit.json` in the project root (before the commit). Run `--init` explicitly (do not compute hashes by hand): `node <kit>/scripts/kit-diff.mjs --kit <kit> --project <project> --init` (it prints `files` with the project hash and the kit hash per file, `excluded` for kit files deliberately not installed, `memoryRules` with kit hashes, `playbook` names; owner-maintained logs such as `docs/WORK.md`, `LOG.md`, `daily/` are left out on purpose: seed only, never updated); then add the rest by hand:
```
{ "manifestVersion": 1, "kitVersion": "<version from the kit's package.json>", "kitSource": "<kit path or URL>",
  "setupDate": "YYYY-MM-DD", "language": "...", "packs": ["..."], "agents": ["<installed agent names>"],
  "memoryRules": [{"name": "...", "hash": "..."}], "droppedRules": ["<rules the owner dropped>"],
  "files": {"<path>": {"installed": "<hash>", "kit": "<hash>", "owner": true}}, "excluded": ["..."], "playbook": ["..."] }
```
Only the installed memory rules go in `memoryRules`; the dropped ones go in `droppedRules` (compute them as the kit's rules minus installed ones). The file holds no secrets and is sent nowhere. Tell the owner: do not delete it, `/kit-update` needs it.
11. Commit in English, for example `Add project scaffold from agent-memory-kit`, ending with the attribution line your tool requires. Claude Code's line is:
`Co-Authored-By: Claude <noreply@anthropic.com>`
(use the model name the tool shows if it differs). Do not push.
12. Final message: what was installed, the five rules the owner should know first, the commands (`/session-close`, `/weekly-memory-review`, `/promote-rule`, `/kit-update`), and the questions left as tracker rows. Never claim something works that you did not run.
