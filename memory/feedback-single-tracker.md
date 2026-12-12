---
name: feedback-single-tracker
description: One tracker for everything open: requests, decisions, bugs, watches, ideas, external tasks, questions
metadata:
  type: feedback
---

Use one table (`docs/WORK.md`) with columns ID, Title, Type, Owner, Status, Priority, Opened, Next, Source, Proof. IDs are never deleted or reused; closed rows move monthly to the archive. A closed row (shipped, dropped, answered) must carry Proof. Dated follow-ups (backup checks, search-index checks, campaign ends) are rows of type "watch" with a mandatory Next date; at the start of every session, due watches are announced first. The checker script validates all of this.

**Why:** Several parallel lists (backlog, roadmap, state, requests) drifted apart; 40+ stale "open" entries and missed requests were found in one audit.
**How to apply:** Run `node scripts/docs-check.mjs` at session start and before closing a turn. Use `--view owner|agent|watch|question`. A decision that leaves work behind ends with a line "Work: W-xxxx". Related: [[feedback-request-log]], [[feedback-remind-owner-pending]].
