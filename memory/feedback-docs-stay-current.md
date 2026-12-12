---
name: feedback-docs-stay-current
description: At the end of every conversation, update affected docs, delete what went stale, merge duplicates
metadata:
  type: feedback
---

At the end of each conversation (or big job) update the docs the work touched: guides, decisions, feature cards, tracker, log. Delete outdated or invalid lines (git keeps history), merge duplicates; do not only append. Docs describe the current state; history lives in the log and git. Behaviour, screen, rule, threshold or error-code changes update the matching guide in the SAME commit, with a fresh "Last verified" date.

**Why:** An audit found 40+ stale "open" records; append-only docs rot and nobody trusts them.
**How to apply:** Delegate to a small-model technical writer agent. New rule: working-style file plus memory plus the start file in the same turn. Related: [[feedback-record-decisions-with-why]], [[feedback-verified-facts]].
