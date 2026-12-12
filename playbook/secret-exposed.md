# A secret was exposed

**Symptom:** A key, token or password appears in a commit, a log, a test, a chat message or a screenshot.
**First check:** Where exactly (file, commit, remote)? Was it pushed? Is the remote public?
**Fix:** 1) Tell the owner at once. 2) Revoke or rotate the secret at its provider; this is the real fix. 3) Remove it from the code; if committed, rewrite history only with the owner's consent, otherwise treat it as burned. 4) Run the secret scan over history. 5) Add the cause to `docs/BUGS.md` without writing the secret.
**Never:** print the secret again while investigating; show only a size or fingerprint.
**Rule it created:** [[feedback-secrets-and-env-files]].
