---
description: "Save a full session record: tracker, daily list, log, decisions, memory note, commit"
---

Run this at end of day, before `/clear`, before sleep, or when context is nearly full (do not ask first).

1. Collect from the conversation: work done (with "live" or "local only" label and the reason), rules created and why, questions asked and answers received, what is next, what waits on the owner.
2. Tracker: every new request, question, decision, follow-up has a row; statuses are current; `shipped` only with Proof. Unanswered questions stay open.
3. Daily list `docs/daily/YYYY-MM-DD.md`: `[x]` done with label and commit, `[ ]` not done with reason and holder. Open boxes of previous days are carried over.
4. `docs/sessions/YYYY-MM-DD.md` (create the folder if needed): the record of step 1.
5. Update `docs/LOG.md` (entry on top), `docs/DECISIONS.md` (new decisions with why), `docs/FEATURES.md` (cards, restricted list), matching guides (+ "Last verified"). Delete stale text; do not only append.
6. Update `docs/START.md` (short): live version, "waiting for answer N questions", pointer to today's record. Update a "current state" memory note if one exists.
7. `node scripts/docs-check.mjs` must be green. Stage explicit paths, commit in English with the attribution line; push only if a remote is configured AND the owner has confirmed it is the private backup; otherwise ask first.
8. Final message: what was saved, open questions grouped by job label, top three next steps.
