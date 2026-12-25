---
name: feedback-docs-stay-current
description: At the end of every conversation, update affected docs, delete what went stale, merge duplicates
metadata:
  type: feedback
---

At the end of each conversation (or big job) update the docs the work touched: guides, decisions, feature cards, tracker, log. Delete outdated or invalid lines (git keeps history), merge duplicates; do not only append. Docs describe the current state; history lives in the log and git. Behaviour, screen, rule, threshold or error-code changes update the matching guide in the SAME commit, with a fresh "Last verified" date. When a screen, limit or layout changes, search for every text that describes it (help pages, admin hints, guides) and update them in the same job.

Each rule has ONE source; other files point to it or carry a one-line summary. When a rule changes, update its source and every summary in the same turn, including the role files the agents read. From time to time audit all instruction files (project instructions, working style, role files, memory) for contradictions and let the owner choose where two rules disagree.

**Why:** An audit found 40+ stale "open" records; append-only docs rot and nobody trusts them. A later audit of the instruction files found two rules that sent the same request to different environments, and role files that still told code agents to do what a newer rule forbade.
**How to apply:** Delegate to a small-model technical writer agent. New rule: working-style file plus memory plus the start file in the same turn. Related: [[feedback-record-decisions-with-why]], [[feedback-verified-facts]].
