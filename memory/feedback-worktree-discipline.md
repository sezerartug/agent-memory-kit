---
name: feedback-worktree-discipline
description: Isolated agent copies only when two agents write code at the same time; remove them in the same turn they merge
metadata:
  type: feedback
---

Open an isolated working copy (git worktree) only when two agents write code simultaneously. Single agent, test writing, docs and reviews run in the main folder or one shared copy. When the work is merged, remove the copy in the same turn. Weekly, count copies and size; above 5 copies or 15 GB, propose cleanup: only copies already contained in the main branch with no uncommitted changes. A copy with uncommitted changes is never deleted.

**Why:** Each copy holds its own dependencies; they quietly filled the disk to tens of gigabytes. Deleting a copy with unsaved work loses it for good.
**How to apply:** Check with `git worktree list`; verify "merged and clean" before removal. Very long paths can break the normal remove command; use a script-based recursive delete if needed. Related: [[feedback-parallel-agents-and-resources]], [[feedback-explicit-git-add]].
