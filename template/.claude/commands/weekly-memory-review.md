---
description: "Weekly review: compare memory and docs claims with reality, fix what went stale, report briefly"
---

You are the COORDINATOR. Hand this job to ONE subagent (S0 small model; medium if many conflicts appear). Pass these steps unchanged. Do not record any claim in the report as fact without looking at it (rule: verified facts).

Read-only on systems; never read `.env*`; no secrets; no release; no `git add -A`.

## Steps for the agent
1. Read `MEMORY.md` and every memory file in the project's memory folder, `docs/START.md`, and the open rows (`node scripts/docs-check.mjs --view agent`).
2. Compare every concrete state claim with reality, read-only: code and git (`git log`, `git ls-files`, searches); the live version claim (`git log <live-commit>..HEAD`) and the live health endpoint if one exists; backup logs; hosting visibility of the remote (private). Add "(verified YYYY-MM-DD: source)" to what you confirm; write "not verified" where you could not check.
3. Fix: correct stale facts, delete memory proven wrong (and its index line), merge duplicates, keep `MEMORY.md` lines under 150 characters and in sync with the files, move index lines of old session notes (older than 14 days) to an archive index.
4. Do NOT edit rule memories (`feedback-*`) or decision memories or `docs/DECISIONS.md`; only list contradictions for the owner. One exception: an old line may be corrected when its replacement is explicitly written and dated elsewhere (cite it in the report). Never use the exception for safety or money rules. Also check that role files and summaries still agree with the source of each rule.
5. Agent copies: `git worktree list` count and total size; above 5 copies or 15 GB propose cleanup (merged and clean only; copies with unsaved changes stay).
6. Restricted rollouts list in `docs/FEATURES.md`: still accurate?
7. Commit memory (own repository if any) and docs separately with explicit paths; messages "Memory: weekly consolidation YYYY-MM-DD" and "Docs: weekly memory consolidation YYYY-MM-DD"; push only if a remote is configured AND the owner has confirmed it is the private backup; otherwise ask first.
8. Report (short, in the docs language): corrected / deleted / contradictions needing a decision / not verifiable, plus the open owner rows grouped P1/P2/P3.

## Coordinator's last note
Remind the owner of checks only a human can do (backup on another machine, hardware keys), as tracker rows of type watch.
