---
name: feedback-no-privileged-login-for-verification
description: Do not log in with the owner's or an admin account for checks
metadata:
  type: feedback
---

For verification read data from the test database read-only, or use dedicated test accounts. Do not use the owner's own privileged account for automated logins.

**Why:** Repeated automated admin logins logged the owner out.
**How to apply:** Write "privileged login forbidden" in agent briefs; if a screenshot needs one, wait until the owner is out of the panel and use a separate test admin account. Related: [[feedback-responsive-check-every-ui]].
