# A deploy or release fails or stops half way

**Symptom:** The release script exits with an error, or the site is up but behaves wrongly, or the site is down after a maintenance reboot.
**First check:** (1) Did the script stop BEFORE the switch-over? Safety checks should stop it there, leaving the old version running; confirm the live version still answers the health endpoint. (2) Read the first error, not the last. (3) Did generated script text get mangled (a literal `\n`, lost backslashes)? See [shell-ate-my-code.md](shell-ate-my-code.md). (4) After a reboot: were services stopped by hand before it, so the restart policy does not start them?
**Fix:** Fix the script, re-run from the start; the release must be idempotent. After a reboot start the services explicitly and verify health in order (backend, then frontend). Add the cause to `docs/BUGS.md`.
**Prevention:** Keep rollback instructions in the release notes; after every release run a smoke check; clean old build images after release; never "stop" services by hand before a reboot.
**Rule it created:** [[feedback-local-before-live]], [[feedback-owner-checklist-before-release]].
