---
name: feedback-remind-owner-pending
description: Remind the owner of what is waiting on them, by priority, at the end of every report
metadata:
  type: feedback
---

At the end of each report, show the owner's open rows (questions unanswered, actions only they can take, external tasks) grouped P1 now / P2 this week / P3 when its time comes. Add new owner-dependent items the same turn they arise, without being told. Also write down what the coordinator itself skipped.

**Why:** Many tasks run in parallel and conversations get cleared; unanswered questions and owner-only actions silently vanished.
**How to apply:** Use `node scripts/docs-check.mjs --view owner`. When compiling "all open work", include every tracker row not closed plus every decision whose status is "planned/not built/postponed"; do not look only at the top priority section. Related: [[feedback-single-tracker]], [[feedback-open-questions]].
