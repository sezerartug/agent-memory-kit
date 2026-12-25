---
name: feedback-model-tiers
description: Pick the cheapest model that is sufficient, state it on every delegation, escalate only when needed
metadata:
  type: feedback
---

Use tiers: S0 small model (search, reading, running tests, docs/log updates), S1 medium (routine implementation, writing tests, design, analysis), S2 large (money/security-critical code, authorization and session logic, architecture, big multi-file work, anything two attempts failed to solve), S3 large with high effort (rare, only if S2 is stuck). Never use the maximum effort levels or the most expensive models unless the owner allows it for a specific task that day.

**Why:** Token budget is a real constraint for the owner; the largest models cost many times more and rarely change the result for routine work.
**How to apply:** Always pass the model and effort explicitly when delegating and tell the owner which you chose. If a job splits, give the cheap part (reading, testing) to S0. Write the mapping from tier to concrete model names once in `docs/team.md`. A short model alias may resolve to an older version than you expect (it happened once): if the version matters, write the full model identifier. Log every change of model, effort or parallel limit with date and reason, so a rise in cost can be explained. Related: [[feedback-coordinator-delegates]], [[feedback-token-discipline]].
