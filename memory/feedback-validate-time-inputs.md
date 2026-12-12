---
name: feedback-validate-time-inputs
description: Every date/time input is validated in the UI and on the server
metadata:
  type: feedback
---

Start cannot be in the past (only "start now" means now). End is after start and after now. The server clock is the authority; the client's min value is a convenience only. When editing something that has already started, its start is locked. The server rejects invalid values with an error code; add a test (past start returns 4xx).

**Why:** A past start date was selectable in an admin form; the same class of mistake had occurred before with scheduled posts. If we make a mistake twice, it becomes a rule.
**How to apply:** Put this list in the acceptance criteria of any screen with date fields. Related: [[feedback-engineering-mindset]].
