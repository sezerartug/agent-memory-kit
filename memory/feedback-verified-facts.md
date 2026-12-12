---
name: feedback-verified-facts
description: Every fact about current state carries its source and date; unchecked claims are marked "not verified"
metadata:
  type: feedback
---

Any fact about state (what is installed, where, which version is live) is written with how and when it was checked: "(verified YYYY-MM-DD: server backup log)". Claims not checked are written as "not verified". A subagent's claim is not recorded as fact until the code, file or system was looked at. Weekly (or at the first session of the week) run the weekly memory review that compares memory and docs claims with reality.

**Why:** Three outdated or wrong facts happened in one day: a wrong machine assumed, a doc saying a job was not installed when it ran, an agent saying a thing appeared in a panel when it did not.
**How to apply:** Before critical work on an old fact, re-check it. Read-only checks only. Related: [[feedback-docs-stay-current]], [[feedback-honest-reporting]].
