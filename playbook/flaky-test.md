# A test fails sometimes

**Symptom:** A test fails in the full run, passes alone, and passes again on re-run. Often time-based (parallel requests, waits).
**First check:** Run it alone 10 times; run the full file under load. Read the test setup helper: is the setup itself racing with a background job (a status changed concurrently)? Is the failure always the setup, never the assertion?
**Fix:** Find the race. Usually the test helper or a fixed wait, not production code. Replace sleeps with waiting for a condition; make the setup retry on the known benign conflict; freeze or inject the clock. Write the cause and fix in `docs/BUGS.md`.
**Never:** call it fixed because it passed once, or re-run until green without recording it. Record unexplained ones as an open bug row with "cause unknown" and block any release in that area until explained.
**Rule it created:** [[feedback-honest-reporting]]; a flaky area in money- or security-critical code must be explained before it ships.
