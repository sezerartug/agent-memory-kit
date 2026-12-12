# Definition of done

A change is done only when all are true:
- [ ] Acceptance criteria met; the behaviour was run, not assumed.
- [ ] Typecheck and lint clean; relevant tests green; a new test covers the new behaviour; a safety invariant that is affected has a property or concurrency test.
- [ ] Input validation, authorization (object level), error handling, idempotency and audit logging present where relevant.
- [ ] Time/date inputs validated in the UI and on the server.
- [ ] UI checked at 375, 390, 768, 1024 and 1280 widths.
- [ ] Performance, security and flexibility each reviewed with one line in the report.
- [ ] Matching guide updated (with "Last verified"), feature card, decision, bug entry if a problem occurred.
- [ ] Tracker row updated (Status plus Proof); log entry added; docs-check green.
- [ ] Every setting the change introduces is editable in the admin UI (if the product has one).
- [ ] Report labels items "live" or "local only" and lists skipped items and remaining risks.
- [ ] {{PROJECT_DONE_ITEMS}}
