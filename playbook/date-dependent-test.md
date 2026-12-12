# A test depends on the weekday or the clock

**Symptom:** A test fails on certain days (for example only on Thursdays or at month end) while production code is right.
**First check:** Does the test need a calendar window (weekend, month boundary) that may not exist today? Can the database or app clock be set?
**Fix:** Inject the clock where possible. If the clock is fixed by the database and cannot be set, skip the case explicitly when the window does not exist (with a clear skip reason), and run it on the days it does. Do not weaken the assertion.
**Rule it created:** Tests may not depend on the day they run; a skip needs a stated reason. See also [[feedback-targeted-testing]].
