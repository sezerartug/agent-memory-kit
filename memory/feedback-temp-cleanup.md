---
name: feedback-temp-cleanup
description: Write temp files only to the temp folder; delete them after a verified release and at session start
metadata:
  type: feedback
---

Screenshots, scripts and test logs go only under the system temp folder; anything to keep is copied into the docs first. After each verified release delete that job's temp folders; at session start delete temp items older than 2 days; delete copies containing personal data as soon as the job ends. Never delete project files, worktrees or backups this way.

**Why:** Temp output grew to hundreds of MB several times.
**How to apply:** Use a small cleanup script restricted to the temp path. Related: [[feedback-worktree-discipline]].
