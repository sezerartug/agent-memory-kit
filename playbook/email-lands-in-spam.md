# Outgoing email lands in spam

**Symptom:** Transactional or notification emails arrive in the spam folder or are rejected.
**First check:** Authentication records for the sending domain (SPF, DKIM, DMARC) pass for the real sender; the sender address matches the authenticated domain; the message has a plain-text part and a sensible subject; links do not point to a different domain; the sending reputation or provider approval status.
**Fix:** Fix the failing record at the DNS provider, send a test to several mailbox providers, and keep a tracker row of type watch to check delivery and reports on a date.
**Note:** The agent usually cannot read the mailbox; the owner checks or forwards reports and the agent interprets them.
**Rule it created:** [[feedback-single-tracker]] (dated follow-ups), [[feedback-verified-facts]].
