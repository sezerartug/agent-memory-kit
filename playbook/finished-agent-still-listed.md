# Finished agents still show as running

**Symptom:** The agent list shows "waiting for N background agents" after reports were delivered.
**First check:** Which agents already reported?
**Fix:** Stop each finished one by its task id. If the tool says "no task found", it is already closed. Tell agents in future briefs to close background processes they started.
**Rule it created:** [[feedback-parallel-agents-and-resources]].
