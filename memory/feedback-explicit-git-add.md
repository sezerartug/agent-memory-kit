---
name: feedback-explicit-git-add
description: Never `git add -A`; stage explicit paths; parallel agents never share a working tree for commits
metadata:
  type: feedback
---

Stage only your own files by explicit path. Do not use `git add -A` or `git add .`. Do not let two agents commit from the same working tree and index.

**Why:** One agent's commit swallowed another agent's staged files; another `add -A` committed a whole copy of another agent's working folder as an embedded repository.
**How to apply:** Write it in every brief. Ignore agent work folders in version control and in lint config. Related: [[feedback-worktree-discipline]].
