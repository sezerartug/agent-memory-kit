---
name: feedback-responsive-check-every-ui
description: After every UI change, check five widths: 375, 390, 768, 1024, 1280
metadata:
  type: feedback
---

Capture screenshots at 375 (small phone), 390 (current phone), 768 (tablet portrait), 1024 (tablet landscape: desktop layout starts), 1280 (desktop). Fix overflow and overlap. If an agent says it did not do the visual check, give that as a separate task immediately. Emulated browsers do not show every real-phone behaviour (touch focus, mobile browser quirks), so ask the owner for a real-device check when behaviour is touch-specific.

**Why:** Agents skipped the phone and tablet checks; real devices exposed bugs emulation could not.
**How to apply:** Write "5 widths" into every UI brief; state in the report if it was not done. Related: [[feedback-design-consistency]], [[feedback-no-privileged-login-for-verification]].
