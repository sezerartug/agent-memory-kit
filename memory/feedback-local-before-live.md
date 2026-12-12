---
name: feedback-local-before-live
description: Show changes locally first; release only on an explicit "release it"; a push to a private backup is not a release
metadata:
  type: feedback
---

Work is shown to the owner in a local or staging environment first. Release to production only after an explicit go-ahead, and only after summarising what will go out. Pushing code to a private backup remote is a backup, not a release.

**Why:** Production is visible to real users; the owner wants to approve what they see and not be surprised.
**How to apply:** "Looks good" is not "release". Before any release list what is not yet live. Never push to a public remote. Related: [[feedback-label-local-vs-live]], [[feedback-owner-checklist-before-release]].
