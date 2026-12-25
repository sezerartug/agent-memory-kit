# START: the one document to read at the start of a session

Last updated: YYYY-MM-DD.

## State
- Live version: {{LIVE_VERSION}} (verified YYYY-MM-DD: how checked). Address: {{LIVE_ADDRESS}}.
- Modes and flags that matter: (list with source and date, or "not verified").
- Single project folder: {{PROJECT_PATH}}; main branch = what is live.

## Next session
1. `node scripts/docs-check.mjs --view agent` (the agent's open work) and `--view question` (waiting for the owner).
2. Today's daily list `docs/daily/YYYY-MM-DD.md`; if missing, open it with yesterday's open boxes as "Carried over".
3. Announce due follow-ups first: `node scripts/docs-check.mjs --view watch`.
4. Questions waiting for the owner: N (see tracker, type question).

## Where things are (one topic = one file)
| Topic | File |
|---|---|
| All open work, requests, questions, watches | `docs/WORK.md` (check: `node scripts/docs-check.mjs`) |
| Daily checklist (IDs only) | `docs/daily/` |
| What was done and how it was verified | `docs/LOG.md` |
| Decisions with reasons | `docs/DECISIONS.md` |
| Feature cards, restricted rollouts | `docs/FEATURES.md` |
| Working rules with reasons | `docs/working-style.md` |
| Team, roles, model tiers | `docs/team.md` |
| How a screen or module works | `docs/guides/` (index: `docs/guides/README.md`) |
| Problems we had | `docs/BUGS.md` |
| Done criteria, security checklist | `docs/definition-of-done.md`, `docs/security-checklist.md` |
| New machine setup | `docs/new-machine.md` |
| History, frozen old lists | `docs/archive/` (code wins when they disagree) |

## Rule headlines (full text: `docs/working-style.md`)
1. Show locally first, then release; release only on an explicit "release it".
2. Label every item "live" or "local only".
3. Ask when unclear; do not wait for routine technical decisions.
4. The main session coordinates; at most {{PARALLEL_LIMIT}} agents; stop finished ones.
5. The agent that wrote the code neither writes nor runs its tests.
6. Every request, question, decision and follow-up is a tracker row the same turn.
7. Every decision goes to `docs/DECISIONS.md` with its reason the same day.
8. At the end of a conversation update guides, features, decisions, log; delete stale text.
9. Never read `.env*`; no secrets in logs; no `git add -A`.
10. Before a release: an itemised owner checklist; the owner checks staging.
11. Old status notes are not appended here; history is the log and git.
