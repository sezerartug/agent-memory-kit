---
name: feedback-design-consistency
description: Extend the existing design language; pick the right component, not a button for everything; no pointless elements
metadata:
  type: feedback
---

New screens reuse the existing tokens, components and layout and bend them little; do not invent styles. Choose the fitting component: segmented control, tabs with counters, dropdown, filter chips, search box, badge, empty state, a visible primary action. The same label never appears twice in a row (two "All"), and each filter group says what it does. If a consistent look of dropdowns is wanted, build one accessible shared select component (for example a bottom sheet); keep the native select underneath so it works without scripts. While the sheet is open, lock the scrolling containers under it, otherwise their scrollbars draw above the sheet. Add nothing without a reason; confusing or illogical elements are removed. Get a design suggestion from a design-advisor agent first, then implement.

**Why:** A new admin screen had a hidden primary action, unclear tabs and two identical labels; the owner said "no illogical things, no confusion".
**How to apply:** In the brief list the existing components and tokens to reuse. Related: [[feedback-responsive-check-every-ui]], [[feedback-cross-model-testing]].
