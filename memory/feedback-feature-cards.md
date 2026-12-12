---
name: feedback-feature-cards
description: Every feature gets a card in the same turn; deliberately limited rollouts go in a "restricted" list
metadata:
  type: feedback
---

For each added or changed feature write a card in `docs/FEATURES.md`: What it does, Why (date, whose decision), Rules and limits, Known gaps, Where, How to test, Last verified. Anything opened only partially (a limited audience, a mode, a language) is listed in the "Restricted rollouts" section: what, who, why, date, how to widen, owner's decision. When the topic comes up, remind the owner of the restriction first.

**Why:** Later nobody remembers why a feature has a limit; people mistake a deliberate restriction for a bug and widen it wrongly.
**How to apply:** Put "feature card" in the acceptance criteria of every delegation. The weekly review also verifies the restricted list. Related: [[feedback-record-decisions-with-why]].
