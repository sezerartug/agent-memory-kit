# Parallel agents conflict

**Symptom:** One agent's commit contains another's files; merge conflicts in shared files; lint scans an agent copy; one agent overwrote another's change.
**First check:** `git log --stat` of the suspicious commit; `git worktree list`; are two agents in the same working tree?
**Fix:** Stop one agent. Split the commit (`git reset --soft`, stage explicit paths again) if not yet shared. Give conflicting jobs different files, run them one after another, or give each its own isolated copy. Re-run the affected tests after merging.
**Rule it created:** [[feedback-explicit-git-add]], [[feedback-worktree-discipline]], [[feedback-parallel-agents-and-resources]].
