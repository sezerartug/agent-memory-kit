---
name: feedback-record-decisions-with-why
description: Every decision goes into the decisions file the same day: why, rule, steps, status
metadata:
  type: feedback
---

Write each decision to `docs/DECISIONS.md` the same day, on the main branch, without waiting for a merge: Why, Rule, Steps, Status (live or local), branch or commit, and a line "Work: W-xxxx" if work remains. Keep a topic index at the top. When the owner later asks "what did we decide about X and why", find it by the index, then read the rule file and guide. Every new rule also carries an **Example:** line: the situation it came from and what the rule would have said there. Take it from a real event, never invent one; if the situation is unknown write "unknown". Short indexes hold only the rule.

**Why:** Conversation history gets compacted and branch-only docs vanish; a decision without its reason cannot be questioned later. A rule without its situation gets applied too widely or wrongly.
**How to apply:** (Example: a new rule was written down without an example; the owner asked which situation it was for.) New rules also go to `docs/working-style.md` and the memory. Related: [[feedback-docs-stay-current]], [[feedback-verified-facts]].
