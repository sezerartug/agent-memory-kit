# Work: the ONE tracker

This file holds every open job, request, decision, follow-up and owner question. Check: `node scripts/docs-check.mjs` (`--view owner|agent|watch|question` shows open rows grouped by priority).

## Columns

| Column   | Meaning / values                                                                          |
| -------- | ----------------------------------------------------------------------------------------- |
| ID       | `W-0000`, unique, never reused                                                            |
| Title    | One short line                                                                            |
| Type     | `request`, `decision`, `bug`, `watch`, `idea`, `external`, `question`                     |
| Owner    | `owner` (waiting on the owner) or `agent`                                                 |
| Status   | `open`, `in-progress`, `local`, `shipped`, `on-hold`, `dropped`, `answered`               |
| Priority | `P1` now, `P2` this week, `P3` when its time comes, `-`                                   |
| Opened   | `YYYY-MM-DD`                                                                              |
| Next     | A date or empty; REQUIRED for type `watch`                                                |
| Source   | Where it came from (decision section, log, session)                                       |
| Proof    | REQUIRED for `shipped`, `dropped`, `answered` (commit, doc, version)                      |

Status meaning: `local` = done but not released; `shipped` = released and verified; `answered` is for questions; `on-hold` = deliberately waiting.

## Rules

- An ID is never deleted or reused. Closed rows move monthly to `docs/archive/WORK-CLOSED.md`.
- The daily list `docs/daily/` mentions IDs only; it does not copy the text.
- A decision with leftover work ends with the line `Work: W-xxxx`.
- A question row carries the job label and the recommended answer in its Title or Source.
- The "awaiting release" list is kept as rows of type `request` with status `local`.

## Rows

| ID | Title | Type | Owner | Status | Priority | Opened | Next | Source | Proof |
| -- | ----- | ---- | ----- | ------ | -------- | ------ | ---- | ------ | ----- |
