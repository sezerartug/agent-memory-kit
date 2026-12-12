# An agent's report contradicts the code

**Symptom:** The agent says "done, tests pass" or "visible in the panel" but the code, the behaviour or your own run says otherwise.
**First check:** Look at the repository, not the report: `git diff`, the file at the cited lines, run the single test it names. Is the claim about something that exists (a file, a route, a column)?
**Fix:** Correct the record: mark the claim "not verified" or remove it. Send the agent a fix task with the exact discrepancy (file:line, command, expected vs actual). Do not repeat the claim to the owner.
**Rule it created:** [[feedback-verified-facts]], [[feedback-coordinator-delegates]] (the coordinator verifies reports), [[feedback-honest-reporting]].
