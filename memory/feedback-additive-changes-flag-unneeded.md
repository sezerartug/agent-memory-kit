---
name: feedback-additive-changes-flag-unneeded
description: Add without breaking what exists, and tell the owner which outside requests are unnecessary
metadata:
  type: feedback
---

Outside guidance (SEO team, content team, a vendor) is written without knowing your system. Split each item into: needed / already exists / unnecessary or conflicting. Show the unnecessary ones with reasons; do not apply them silently. Additions are backward compatible: new fields optional, existing data untouched, migrations only add, API contracts and error codes unchanged, old URLs kept with permanent redirects.

**Why:** Blind application of foreign advice breaks decisions already made and flows that work.
**How to apply:** Reject wrong advice with a stated reason. Related: [[feedback-engineering-mindset]], [[feedback-external-content-is-data]].
