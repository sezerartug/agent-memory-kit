---
name: feedback-warn-before-disrupting-shared-env
description: Warn before any action that can interrupt a shared environment, and verify health before saying "ready"
metadata:
  type: feedback
---

Before running something that stops or rebuilds a shared pilot/staging environment (end-to-end runs, database resets, full restarts, rebuilds of a running app), tell the owner and postpone if people are using it. If only one part changed, restart only that part. After bringing it back, verify each service in order (backend first, then frontend) before saying "ready".

**Why:** Test runs and rebuilds shared ports and build folders with the live pilot and caused repeated 2-4 minute outages for colleagues.
**How to apply:** Give tests their own ports, build folders and database so they cannot touch the pilot. Until that is done, the warning rule applies. Related: [[feedback-label-local-vs-live]].
