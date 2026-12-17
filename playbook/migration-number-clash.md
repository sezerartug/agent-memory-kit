# Two branches use the same migration number

**Symptom:** After merging two branches that each added a numbered database migration, the migration tool refuses to run the lower number because a higher one is already applied.
**First check:** Compare migration file numbers across open branches before merging.
**Fix:** Renumber the later branch's migration to the next free number before applying anywhere; never edit an already applied migration. If one is already applied in an environment, apply new ones in order from a fresh number.
**Parked feature:** If a feature waits a long time, its migrations end up numbered below later releases and the migrator rejects the out-of-order file. Release the parked feature's forward-compatible, unused schema migrations (new empty tables only) ahead of its code, after asking the owner; or renumber before release.
**Prevention:** Claim the next number in the tracker row when starting a migration; merge migration branches one after another.
**Rule it created:** Add forward-compatible migrations only; coordinate shared sequences (see [[feedback-additive-changes-flag-unneeded]]).
