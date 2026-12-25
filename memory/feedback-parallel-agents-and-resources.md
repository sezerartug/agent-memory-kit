---
name: feedback-parallel-agents-and-resources
description: At most 2-3 agents, each with its own DB and port; split independent jobs; stop finished ones
metadata:
  type: feedback
---

Run at most 2-3 subagents in parallel. Before starting an agent, a build or a test run, measure free memory: stay below 90% use; start a new agent only if use is under about 75%. Test runs in briefs use limited workers. Parallel agents never share one test database, port or cache: give each its own database name and port, otherwise they overwrite each other's data and produce false failures. The same holds for scratch files: use a folder or file name unique to the agent, never a shared name such as `out.txt`. Two agents never edit the same file at the same time. Split independent work (writing tests, a visual check, end-to-end runs) across separate agents instead of piling it on one. When an agent delivers its report, stop it at once if it still shows as running.

**Why:** Agents sharing one test database corrupted each other's runs; a single agent given three unrelated jobs was slow and lost track of one. Four or five parallel agents plus a dev server plus a long chat made one machine crawl (95% memory), and finished agents left in the list confused the owner about what was really running.
**How to apply:** Queue extra work and say so. If memory is high, wait and tell the owner. Tell agents in the brief to close any background processes they started. Long conversation (context around 60%+): write state to the tracker and memory, then suggest `/clear`. Each parallel code writer works in its own git worktree, removed when merged. Related: [[feedback-worktree-discipline]].
