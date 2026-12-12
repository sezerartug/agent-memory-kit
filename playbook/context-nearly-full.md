# Context is nearly full

**Symptom:** The conversation is long (around 60%+ of the window), answers slow down or drop earlier details.
**First check:** Are there running agents? What is still unrecorded (questions, decisions, requests)?
**Fix:** Without asking: run `/session-close` (session record, log, tracker, decisions, a "current" memory note, commit). List unanswered questions and keep them open. Suggest `/clear` to the owner; after the clear, the start file and the tracker views rebuild the picture.
**Rule it created:** [[feedback-session-record]], [[feedback-parallel-agents-and-resources]], [[feedback-token-discipline]].
