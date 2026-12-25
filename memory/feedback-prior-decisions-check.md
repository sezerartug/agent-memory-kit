---
name: feedback-prior-decisions-check
description: Search the records before delegating work or claiming something is missing or undecided
metadata:
  type: feedback
---

Before writing a brief, look up whether the owner already decided something about the topic (team doc, decisions file, restricted list). Put the relevant decision into the brief. The same goes for "we do not have X" and "this was never decided": search the guides, decisions, log and archive first; one tracker row may be outdated.

**Why:** A coordinator overlooked an earlier "no AI-generated images" decision and an agent did it anyway; the owner had to correct it and then changed the rule on purpose. Another time a report said a monitoring check was missing, based on an old tracker row, although a guide described it as running.
**How to apply:** Search the topic index in `docs/DECISIONS.md`, then the rest of `docs/`. Search case-insensitively and confirm an empty result a second way (a case-sensitive search twice reported a page attribute as missing that was there). If the record exists, correct the outdated row too. Related: [[feedback-record-decisions-with-why]], [[feedback-verified-facts]].
