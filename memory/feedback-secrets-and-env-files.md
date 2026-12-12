---
name: feedback-secrets-and-env-files
description: Do not read `.env*` files; no secret, card data or personal data in code, logs or tests
metadata:
  type: feedback
---

Never read or write environment files; the owner updates the example file by hand. Never print a secret; for verification show only a size or a hash fingerprint. Run the secret scan before every push. Never change repository visibility without the owner's explicit decision.

**Why:** A leaked secret is hard to revoke and easy to leak twice (logs, tests, chat).
**How to apply:** If a secret appears anywhere, follow the playbook "a secret was exposed". Related: [[feedback-no-privileged-login-for-verification]].
