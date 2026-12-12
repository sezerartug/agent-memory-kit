---
name: feedback-admin-settings-complete
description: Every business setting must be editable in the admin UI, not only through code or migrations
metadata:
  type: feedback
---

Every business default or setting (rates, limits, defaults per category, partner details) is editable from an admin screen with authorization, audit logging and tests. Plan the screen in the same job that introduces the setting; never skip it with "no admin screen yet" in a report.

**Why:** The owner wants a self-managing product without a developer for each change.
**How to apply:** Related: [[feedback-feature-cards]], [[feedback-phase-summary-and-review]].
