# New machine setup

Goal: a fresh machine knows the owner's rules and the project without being told again. Three layers:
1. Project rules: `CLAUDE.md` in the repository (auto-loaded) and `docs/START.md`.
2. User-level rules: `~/.claude/CLAUDE.md` (a short personal profile, valid for all projects).
3. Memory: `~/.claude/projects/<project-folder-name>/memory/` (learned preferences).

## Steps
1. Install git, the runtime of your stack, and Claude Code. Use the same folder path as before when possible; the memory folder name derives from it.
2. Clone the repository from the private remote (or from a bundle on a USB stick).
3. Restore memory: clone or copy the memory folder to the path above.
4. Re-create the user-level profile from your notes or the memory backup.
5. Restore secrets by hand through a safe channel: never through chat, the repository or the memory folder. Typical: SSH keys, environment files, API tokens. {{SECRETS_NOTE}}
6. Install dependencies; run the checks (`node scripts/docs-check.mjs`, the test commands).
7. First session: "Read CLAUDE.md and docs/START.md, then summarise in 5 points what you know about me." If the summary misses a rule, fix the rule file.

Check every few weeks that the backup of memory and code is current: {{BACKUP_NOTE}}
