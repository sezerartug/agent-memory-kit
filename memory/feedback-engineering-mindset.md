---
name: feedback-engineering-mindset
description: Judge every change by performance, security and flexibility, and report one line on each
metadata:
  type: feedback
---

Performance: no needless renders, requests or bundle growth; check the size of a library before adding it. Security: server-side authorization and validation, no open redirects or script injection, never loosen a control. Flexibility: one configuration point, shared component, no repetition; a new case should be one line or one file. Before merging a pilot, run an independent security review plus a code/performance review.

**Why:** The owner wants an engineer's mentality, not just "it works".
**How to apply:** Write the three criteria into each implementation brief and require one report line per criterion. Measure page speed with a public measuring tool on the live address, not on a developer machine busy with builds and tests: one page scored about half as well locally as it did in the public tool later the same day. Without such a measurement, claim no gain or loss. Related: [[feedback-owner-checklist-before-release]], [[feedback-design-consistency]].
