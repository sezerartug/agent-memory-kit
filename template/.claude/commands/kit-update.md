---
description: Update this project from a newer agent-memory-kit version (shows changes, never overwrites your edits, never pushes)
---

Goal: bring new and changed kit files into this project without losing the owner's edits. Everything is shown first; only what the owner approves is applied. Never push, never delete a file the owner edited, never send anything anywhere.

Inputs: `.agent-memory-kit.json` in the project root (the manifest). If it is missing, tell the owner this project was not installed with `/setup` (or is from before v0.2.0) and stop; offer to create a manifest by running the kit's `/setup` in existing-project mode.

1. Locate the kit. Read `kitSource` from the manifest. If the folder exists, use it. If it is a git clone, ask: "Run `git pull` there?" and pull only on yes. If it is a URL or the folder is gone, ask for the current path. Never clone from the network without a yes.
2. Compare versions. Read the kit's `package.json` version and the manifest's `kitVersion`. If equal and step 3 finds nothing, say "already up to date" and stop. Otherwise show the `CHANGELOG.md` entries newer than the installed version (short, plain words).
3. Compute the differences: `node <kit>/scripts/kit-diff.mjs --kit <kit> --project . --json` (exit 0 nothing to do, 1 changes available, 2 error). If the script is not present in the kit, compare by hand with the same rules. Groups in its output:
   - `newFiles`: kit files you do not have yet (copy on approval).
   - `updatable`: kit changed, you did not edit the file: safe to replace.
   - `conflicts`: kit changed AND you edited: ask per file, keep mine / take kit / merge (append only the kit's new sections, keep CLAUDE.md under 150 lines).
   - `newConflicts`: a same-named file exists that the kit did not install: treat like a conflict.
   - `userEdited`: only you changed it; nothing to do.
   - `deletedByUser`: you removed it; do not bring it back unless asked.
   - `removedInKit`: the kit dropped or renamed it (see CHANGELOG); ask before touching your copy.
   - `newRules`, `changedRules`: memory rules (see step 4). `newPlaybook`: new "what to do when" entries (they stay in the kit; just list them).
4. Memory: add only new rule files to the memory folder recorded for this project (same path logic as `/setup`); for changed rules show the difference and ask; never overwrite an existing memory file without a yes. Rules the owner dropped earlier (`droppedRules`) are not offered again.
5. Show ONE summary of everything planned (counts and file names) and ask one yes. Make a git commit or stash point first if the repo is dirty (any modified, staged or untracked file that is not git-ignored).
6. Apply only the approved items. Files that had placeholders filled at setup: take the owner's values from the existing files and CLAUDE.md; unknown ones become tracker rows.
7. Update the manifest: new `kitVersion`, per-file hashes (`node <kit>/scripts/kit-diff.mjs --kit <kit> --project . --init` prints fresh `files`, `excluded`, `memoryRules`, `playbook`; files flagged `owner: true` (kept or merged by the owner) keep the flag; record the new `kit` hash ONLY after the owner decided, and set `installed` to the hash of the project file now; if the owner chose "take kit", clear the flag and set `installed` = the new hash. A flagged file is never replaced silently: it is a conflict only when the kit changes again, and not reported otherwise. Files `--init` omits (`docs/WORK.md`, `LOG.md`, `DECISIONS.md`, `FEATURES.md`, `BUGS.md`, `archive/WORK-CLOSED.md`, `daily/`) are seed only: never tracked, never updated), and add the line to `docs/LOG.md` (LOG.md is not tracked, so order does not matter).
8. Run `node scripts/docs-check.mjs`; fix until green.
9. Commit locally in English (for example `Update from agent-memory-kit vX.Y.Z`) with the attribution line your tool requires. Do not push.
10. Report: what was updated, what was kept, what was skipped, open questions as tracker rows.
