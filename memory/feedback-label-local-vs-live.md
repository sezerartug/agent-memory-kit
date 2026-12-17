---
name: feedback-label-local-vs-live
description: Tag every item in every report as live or local-only, and keep an "awaiting release" list
metadata:
  type: feedback
---

Every item in a report says "live" or "local only (commit X)". Commits not yet in production are tracked as an "awaiting release" list in the tracker (`git log <live-commit>..HEAD`); when the owner says "release", show that list first. The report also lists, separately, where the agents deviated from the brief (done differently, skipped, added). Settings that deliberately stay local are tagged "LOCAL ONLY". The staging environment mirrors production exactly: same mode, same feature flags, same panel settings; only data is fake and secrets are local. When a setting changes in production, staging is aligned in the same turn.

**Why:** The owner mistook local features for live ones; stale local builds also hid new code, and two environments used the same port.
**How to apply:** Rebuild the local environment before showing; say which environment is open. Show the environment name in a visible banner. Related: [[feedback-local-before-live]].
