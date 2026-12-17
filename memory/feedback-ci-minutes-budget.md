---
name: feedback-ci-minutes-budget
description: Free CI minutes run out fast with agents; batch pushes, skip CI for docs, run long suites on a schedule
metadata:
  type: feedback
---

Hosted CI plans give a limited number of free minutes a month, and with a zero spending limit CI simply stops when they run out. Agents push often, and every push can start a full run. Keep the fast checks (typecheck, lint, unit, integration) on pushes to the main branch. Run the slow suites (end-to-end, load) on a weekly schedule and by hand before a release. Changes that touch only documentation do not trigger CI (path filters). Short-lived fix or experiment branches do not run CI. Verify locally first; CI is not a trial-and-error tool: at most one attempt there per change.

**Why:** In a new project the first day of agent work used most of a month's free minutes: dozens of pushes, each starting a 25-35 minute pipeline. Red CI e-mails and quota warnings followed.
**How to apply:** Agent briefs say: finish the job, then push once; collect documentation commits. Check the remaining minutes now and then (the host's billing usage page or API) and tell the owner when about a quarter is left. Revisit the schedule when the plan or the team changes. Related: [[feedback-targeted-testing]].
