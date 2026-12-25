# Pack: personal data

Install if your product collects, stores or shows data about people (names, contacts, locations, photos, documents, health or financial details). Copy this file to `docs/domain-pack-personal-data.md` and link it from the `CLAUDE.md` invariants. It names no law on purpose: check what applies where your users live, and record the result as a decision in `docs/DECISIONS.md`.

## Rules

1. **Collect the minimum.** Why: data you never stored cannot leak. How: for each field ask "what breaks if we do not have it?"; drop fields that fail; prefer derived values (age band) over raw ones (birth date).
2. **Keep a data map.** Why: you cannot protect or delete what you cannot find. How: one table in a guide: field, purpose, where stored, who can read it, retention.
3. **Set a retention period for every kind of data and delete on schedule.** Why: old data is pure risk. How: a scheduled job plus a tracker row of type watch to check that it ran; deletion includes backups on a stated delay.
4. **Strip metadata from uploads.** Why: photos and documents carry hidden location, device, author and edit-history fields. How: re-encode images and rewrite documents on upload, discard the original metadata, test with a file that contains location data.
5. **Check upload content, not names.** Why: a renamed executable is still an executable. How: verify type by content, limit size, store outside the web root, serve with a safe content type.
6. **Access follows need.** Why: most leaks are inside access. How: roles with the least rights; object-level checks on the server; staff see personal data only when the task needs it, and masked otherwise.
7. **Log access to personal data** (who, which record, when, why) and review the log. Why: you cannot investigate what you did not record. How: write the audit entry in the same transaction; never put the data itself in the log.
8. **No personal data in logs, error messages, analytics events, tests or screenshots.** Why: these copies are forgotten and unprotected. How: mask at the logging layer; use clearly fake fixtures.
9. **Encrypt in transit and at rest; protect keys separately.** Why: a stolen disk or backup should be useless. How: keys outside the repository and outside the database, rotated, with a documented recovery path.
10. **Support export and deletion requests** from users, with an owner and a deadline. How: a tracked procedure with a tracker row per request.
11. **Third parties get the minimum and a written reason.** Why: every processor widens the risk. How: list them in the data map; no personal data in prompts or tickets sent to outside tools unless the owner decided so.
12. **Decide the incident procedure before an incident.** How: who decides, who is told, within what time, what is recorded (see `playbook/secret-exposed.md` for the first steps).
13. **Version legal texts and never touch consent records.** Why: the record proves who accepted which text; a rewritten or invented record proves nothing. How: keep two values per text, the CURRENT version (new acceptances are stored with it) and the REQUIRED version (anyone below it is asked again). A clarification raises only the current one; the owner decides when to raise the required one. Someone who accepted an older text accepted only that text. If a consent would now cover a new recipient or purpose, ask again.

## Acceptance snippets

- Uploading a photo with location data stores a file without it (test).
- A user of role A cannot read a record of user B (test).
- The retention job deletes a seeded expired record and leaves a fresh one.
- A search of logs for a seeded fake email finds nothing.
- Raising only the current version of a legal text changes no stored acceptance and asks nobody again; raising the required version asks everyone below it.
