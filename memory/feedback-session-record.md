---
name: feedback-session-record
description: Save a full session record at end of day, before /clear, and when context is nearly full
metadata:
  type: feedback
---

At end of day, before `/clear`, before sleeping, and when context is close to full (without asking), write `docs/sessions/YYYY-MM-DD.md`: work done (live/local label and why), rules created (and why), questions and answers, what is next, what waits on the owner. Update tracker, log, decisions, and a "current" memory note. Keep a daily checklist `docs/daily/YYYY-MM-DD.md`: "Done" `[x]` with label and commit, "Not done" `[ ]` with reason and who holds it; open boxes carry to the next day as "Carried over". The checklist cites IDs only; it does not copy text.

**Why:** The owner forgets what happened during the day; decisions and Q&A scattered across the chat vanished after compaction.
**How to apply:** Run the `/session-close` command. Related: [[feedback-docs-stay-current]], [[feedback-open-questions]].
