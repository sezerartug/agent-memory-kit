# A question got lost

**Symptom:** The owner never answered a question, or says "which question?", or a new report pushed the old one off the screen.
**First check:** `node scripts/docs-check.mjs --view question` and the daily checklist. If it is not there it was never recorded.
**Fix:** Add the missing row now (type question, owner owner, job label, recommended answer). Re-ask it in the "waiting for answer" block of the next reply, with the job label. Group the questions per job in one message.
**Rule it created:** [[feedback-open-questions]], [[feedback-remind-owner-pending]].
