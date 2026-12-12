# Pack: payments and financial apps

Install if your product moves, holds or calculates money for users. Copy this file to `docs/domain-pack-payments.md` in the project and link it from the `CLAUDE.md` invariants. Money-critical code is reviewed by a stronger model than routine code (see `docs/team.md`, role `critical-core-dev` and `critical-reviewer`).

## Rules

1. **Money is an integer in the smallest unit plus a currency code. No floating point.** Why: binary floats cannot represent decimal amounts, and rounding drift is silent. How: store integers (64-bit or arbitrary precision), carry the currency with every amount, round in one named function with a stated rule.
2. **Every money movement goes through one ledger service and is recorded double-entry.** Why: balances you can only trust if every debit has a matching credit and nothing writes balances directly. How: balances are derived or checked against ledger entries; a periodic reconciliation compares them.
3. **The database clock is the only time authority.** Why: client and server clocks disagree; deadlines decided on them are disputable. How: take times in the transaction from the database; the client time is display only.
4. **Every externally visible write carries an idempotency key.** Why: retries, double clicks and network repeats otherwise charge twice. How: store the key with the result; a repeat returns the stored result; test concurrent duplicates.
5. **Webhooks are signature-verified, replay-protected and de-duplicated.** Why: anyone can post to a public endpoint. How: verify the signature before parsing; store event IDs; handle out-of-order delivery.
6. **State changes are transactional and locked.** Why: two concurrent requests can both pass a check. How: lock the row or use a conditional update; keep the check and the write in one transaction; test with parallel requests.
7. **A cache is never the source of truth for money or orders.** Why: caches evict and lose data. How: the primary database decides; the cache only speeds reads.
8. **Critical actions are audit-logged** (who, what, old and new value, when, from where): payments, refunds, manual interventions, role and verification changes. Why: disputes need a trail.
9. **Invariants are written down as numbered rules and each has a test** (property tests and concurrency tests for money-critical ones). Why: refactors silently break rules that exist only in someone's head. How: keep the list in a guide; the critical reviewer checks "where enforced, which test".
10. **No card data, account numbers or personal data in code, logs or tests.** Why: leaks and compliance. How: use test fixtures that are clearly fake; mask in logs.
11. **Changes to money rules need the owner's explicit approval and a decision entry with the reason.** Why: they change the business, not just the code.
12. **A flaky test in money code is explained before release.** Why: a "sometimes fails" test may be a real race.
13. **Reconcile with the provider regularly** (statements versus ledger) and add a tracker watch row for it. Why: errors on either side are found only by comparing.

## Acceptance snippets

- Amount fields are integers with a currency; a test proves 0.1 + 0.2 style sums are exact.
- Repeating the same request with the same idempotency key creates one effect.
- Two parallel requests for the same last unit of something produce exactly one winner.
- Replaying a webhook does not change state twice.
- The audit log has an entry for each manual intervention.
