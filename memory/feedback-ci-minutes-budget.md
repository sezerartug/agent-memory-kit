---
name: feedback-ci-minutes-budget
description: Free CI minutes run out fast with agents; batch pushes, skip CI for docs, run long suites on a schedule
metadata:
  type: feedback
---

Hosted CI plans give a limited number of free minutes a month, and with a zero spending limit CI simply stops when they run out. Agents push often, and every push can start a full run. Keep the fast checks (typecheck, lint, unit, integration) on pushes to the main branch. Run the slow suites (end-to-end, load) on a weekly schedule and by hand before a release. Changes that touch only documentation do not trigger CI (path filters). Short-lived fix or experiment branches do not run CI. Verify locally first; CI is not a trial-and-error tool: at most one attempt there per change.

When the quota is shared by several private repositories, or it has already run out once, go stricter: no automatic trigger at all, CI starts by hand through one small script. The script refuses to start when the working tree is dirty or not pushed, when the same commit already passed, when a run is in progress, or when the project's daily limit or monthly share of minutes is used up.

**Why:** In a new project the first day of agent work used most of a month's free minutes: dozens of pushes, each starting a 25-35 minute pipeline. Red CI e-mails and quota warnings followed.
**How to apply:** Agent briefs say: finish the job, then push once; collect documentation commits. Check the remaining minutes now and then (the host's billing usage page or API) and tell the owner when about a quarter is left. Give each repository a monthly share, because the quota belongs to the account, and measure which repository really used the minutes before blaming one. With manual CI a push no longer proves anything: the report says which checks ran locally and what is still unverified. Revisit the schedule when the plan or the team changes. Related: [[feedback-targeted-testing]].
