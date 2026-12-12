---
name: feedback-record-decisions-with-why
description: Every decision goes into the decisions file the same day: why, rule, steps, status
metadata:
  type: feedback
---

Write each decision to `docs/DECISIONS.md` the same day, on the main branch, without waiting for a merge: Why, Rule, Steps, Status (live or local), branch or commit, and a line "Work: W-xxxx" if work remains. Keep a topic index at the top. When the owner later asks "what did we decide about X and why", find it by the index, then read the rule file and guide.

**Why:** Conversation history gets compacted and branch-only docs vanish; a decision without its reason cannot be questioned later.
**How to apply:** New rules also go to `docs/working-style.md` and the memory. Related: [[feedback-docs-stay-current]], [[feedback-verified-facts]].
