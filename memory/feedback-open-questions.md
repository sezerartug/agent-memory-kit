---
name: feedback-open-questions
description: Label every question by job, track it in the tracker, and show a "waiting for answer" block until answered
metadata:
  type: feedback
---

1. Each job gets a short label (A, B, C plus a name) and every question, report and suggestion starts with it: "[A - Billing] Question 1: ...".
2. A question is recorded the turn it is asked (tracker, type=question, owner=owner, with the recommended answer).
3. While any question is unanswered, every reply ends with a block: "Waiting for answer: [A] 2 questions, [C] 1 question" with one line each.
4. Subagents never ask the owner directly; the coordinator collects and groups questions per job.
5. "Do your suggestions" applies only to the questions shown in the last message; the coordinator states which jobs it applied to. Critical questions (money, irreversible actions, loosening security) are never answered by it; they need an explicit yes.
6. Before end of day, `/clear` or full context: list unanswered questions, keep them open, show them first next session.
7. Old open questions are asked again in small batches, not as one long list. When an old question is finally answered, check whether the area changed since it was asked: if it did, keep the current state and report the conflict; if not, apply the answer.

**Why:** Parallel agents finish at different times and new reports pushed old questions off the screen; the owner answered blindly or not at all. A late answer applied blindly can undo a newer decision.
**How to apply:** See the playbook entries "a question got lost" and "owner says do your suggestions". Related: [[feedback-ask-when-unclear]], [[feedback-remind-owner-pending]].
