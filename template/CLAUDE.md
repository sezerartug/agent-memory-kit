# CLAUDE.md

{{PROJECT_NAME}}: {{PURPOSE}}
Owner role: {{OWNER_ROLE}}. Docs and reports language: {{DOCS_LANGUAGE}}. Code, identifiers, commit messages: English.
Stack (local info only): {{STACK}}. Risk areas: {{RISK_AREAS}}. Release process: {{RELEASE_PROCESS}}.

Detail is read when needed, not auto-loaded (token saving). Team and roles: `docs/team.md` (`.claude/agents/`). Working rules with reasons: `docs/working-style.md`. Definition of done: `docs/definition-of-done.md`. Security: `docs/security-checklist.md`. Guides per module: `docs/guides/README.md`. Bug history: `docs/BUGS.md`.

## Session start
1. Read ONLY `docs/START.md`. Read other docs only when needed, by searching for the relevant section; never whole files.
2. Run `node scripts/docs-check.mjs --view agent`, then `--view question`, then `--view watch`. Announce due follow-ups and unanswered questions first.
3. Write a 5-10 line plan before coding. Routine, reversible technical choices: do not wait for approval. Ask only for critical decisions (money, irreversible or externally visible actions, loosening security) or when information is missing.

## Working principles
1. Think first. Do not guess missing information; ask, and list what you need. Several readings: show options.
2. Simplicity: the smallest code that solves the problem; reuse existing code and the standard library.
3. Surgical changes: touch only what the task needs; clean up only your own leftovers.
4. Better way: if there is a clearly better way than the one the owner asked for, say so before starting.
5. Goal-driven: turn the task into a verifiable check; in critical areas a failing test first, then code, then refactor. Never say "works" before the test was run.
Simplicity never reduces: input validation, authorization, error handling, transactions or locks, idempotency, audit logging, tests.

## Invariants (project-specific; delete what does not apply)
- Authentication and object-level authorization on every endpoint, server side. Hiding things in the UI is not security.
- Every externally visible write is idempotent. Webhooks are signature-verified and de-duplicated.
- Critical actions are written to an audit log.
- No secret, card data or personal data in code, logs or tests. Never read `.env*` files.
- No schema change without a migration; migrations are forward compatible.
- Modules use only each other's public interface; no deep imports.
- {{PROJECT_INVARIANTS}}

## Commands
{{COMMANDS}}

## Finishing protocol (every task)
1. Typecheck, lint, relevant tests green; summarise the output.
2. New behaviour has a test; if an invariant is affected add a property/concurrency test.
3. Update the tracker row (`docs/WORK.md`): Status plus Proof. `shipped` only when verified.
4. Update the matching guide in `docs/guides/` in the same commit (+ "Last verified" date), a feature card in `docs/FEATURES.md`, a decision in `docs/DECISIONS.md`, a new bug in `docs/BUGS.md`.
5. Add one entry on top of `docs/LOG.md`. At day end update `docs/START.md`.
6. The agent that wrote the code neither writes nor runs its tests; a separate agent verifies (see `docs/team.md`).
7. Report: changed files, what was skipped, remaining risks. Label each item "live" or "local only". Never present untested work as working.

## Tracking
- One tracker: `docs/WORK.md` (ID, Type, Owner, Status, Priority). Every owner request, pending decision, open bug, follow-up and question to the owner becomes a row in the SAME turn. IDs are never deleted; closed rows move to `docs/archive/WORK-CLOSED.md` monthly.
- Daily list: `docs/daily/YYYY-MM-DD.md`. Questions: label each job `[A - name]`; end every reply with a "Waiting for answer" block while any is open; a bare "do your suggestions" applies only to the questions shown, never to critical ones.
- `node scripts/docs-check.mjs` must be green.
- Docs describe the current state; stale text is deleted at the end of every conversation.

## Token and team discipline
- Clear between tasks; compact long sessions and say what to keep.
- The main session is a thin coordinator: assigns, verifies, reports. Long-output work goes to subagents.
- Model tiers (set explicitly on every delegation and tell the owner): S0 = {{MODEL_S0}} (search, reading, running tests, docs), S1 = {{MODEL_S1}} (routine implementation, tests, design), S2 = {{MODEL_S2}} (critical core code, security, architecture, big work), S3 = {{MODEL_S3}} (rare). Do not go up a tier unless needed.
- At most {{PARALLEL_LIMIT}} agents in parallel; check memory first; stop finished agents.
- Stage explicit paths; never `git add -A`. Release only after an explicit "release it". Remote backups only to a private repository.

## Language
Code, identifiers, commit messages: English. Docs, explanations, reports: {{DOCS_LANGUAGE}}.
