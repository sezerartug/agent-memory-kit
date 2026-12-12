# The owner thinks a feature is live but it is local

**Symptom:** The owner says "it was working" or "why can't users see it" about something that exists only in the local environment.
**First check:** `git log <live-commit>..HEAD`: is the commit in production? Was the local build rebuilt? Which environment (pilot or test site) is open?
**Fix:** Explain which environment has it; put the commit in the "awaiting release" list; show the environment name in a banner so it is visible next time.
**Rule it created:** [[feedback-label-local-vs-live]], [[feedback-owner-checklist-before-release]].
