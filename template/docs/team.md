# Team and model policy

The main session is the coordinator: it talks to the owner, splits work, assigns role agents, verifies reports and gives one report. It does not write code or read large logs. Role definitions: `.claude/agents/`.

## Roles
| Role | Does | Tier |
|---|---|---|
| Coordinator (main session) | Plan, assign, verify, report, tracker/log discipline | S2, thin context |
| `product-analyst` | Clarifies unclear requests, acceptance criteria, task order, owner questions | S1 low |
| `backend-dev` | API, data, migrations (not the critical core) | S1 |
| `frontend-dev` | Screens, components, forms, 5-width check | S1 |
| `critical-core-dev` | Money/security/safety-critical core logic | S2 |
| `qa-engineer` | Writes and runs tests, edge cases, authorization checks; no production code | S1 |
| `test-runner` | Runs long suites and summarises | S0 |
| `security-reviewer` | Read-only security review; verifies each finding in code | S1 (S2 for auth/session/money) |
| `critical-reviewer` | Reviews invariants of the critical core | S2 |
| `design-advisor` | Design suggestion (optionally via an external model) | S0 |
| `independent-tester` | Extra test pass by a different model; only on the owner's request | S0 |
| `tech-writer` | Guides, bug list, log, tracker, start file | S0 |
| `release-manager` | Release checklist and commands; does not release by itself | S1 |

## Model tiers
| Tier | Model / effort | For |
|---|---|---|
| S0 | {{MODEL_S0}} / low | Search, reading, running tests, doc/log updates |
| S1 | {{MODEL_S1}} / medium | Routine implementation, writing tests, design, analysis, release lists, routine security review |
| S2 | {{MODEL_S2}} / medium | Critical core code, security of authorization/session, architecture, big multi-file work, anything two attempts failed to solve |
| S3 | {{MODEL_S3}} / high | Rare: only if S2 is stuck |

Agent files set `model:` to the aliases `haiku` (S0), `sonnet` (S1), `opus` (S2 and S3) or `inherit`; effort (low/medium/high) is chosen in the delegation, not in the file; S3 is the S2 model with high effort. Change an alias only if your provider uses other names. Example mapping with current Claude models: S0 small (Haiku class), S1 medium (Sonnet class), S2 large (Opus class), S3 large with high effort. Rules: do not go up if the lower tier is enough; split jobs so the cheap part (reading, testing) goes to S0; never use the maximum effort or the most expensive models unless the owner allows it for a named task that day.

## Cross-model testing
The agent that wrote the code neither writes nor runs its tests (it leaves typecheck and lint clean); a separate agent of a different model does both, and defects go back to the code agent. Medium code gets large-model tests; large code gets medium-model tests (or a different family); tiny jobs may be tested by a medium model. Failing tests first are mandatory in critical areas (money, security, core invariants); elsewhere tests may follow the code. The code agent writes only production code and does not edit tests (a wrong test goes back with a reason). An extra independent-model pass is offered at the end of a report; run it only on request.

## Flow
1. Unclear request: `product-analyst` then short questions to the owner (no guessing).
2. Approved work: `backend-dev` / `frontend-dev` (critical logic: `critical-core-dev` plus owner approval). Independent jobs in parallel (at most {{PARALLEL_LIMIT}}); jobs touching the same file run one after another or in isolated copies.
3. `qa-engineer` writes and runs the relevant tests and edge cases, then `test-runner` full run (full suite only at phase end and before release).
4. `security-reviewer` on risky areas; `critical-reviewer` on the critical core.
5. `tech-writer` updates guides, bugs, log, tracker, start file.
6. `release-manager` prepares the checklist; the owner checks staging; release only on an explicit go.

## Briefs
Every delegation states: goal, files, acceptance criteria, tests to run (targeted; test agent only), model and effort, performance/security/flexibility lines to report, 5-width check for UI, "do not log in with privileged accounts", "stage explicit paths, never `git add -A`", "close background processes you started", "feature card and guide update".
