---
name: feedback-shell-escape-traps
description: Write code that contains escape characters with the editor tool, not shell heredocs
metadata:
  type: feedback
---

Regexes, backslashes, backticks and `$` patterns get silently changed by shells and string replacement (a backslash vanished, a regex turned into a comment, `$'` in a replacement pasted file content). Write such code with the editor/Edit tool or write a script file; after writing, grep the result to see it. Prefer split/join over string replace when the replacement text may contain `$`. Tests can still pass with wrong code; a weak test hides it.

**Why:** Wrong code was produced silently several times on one platform, once breaking a release script that stopped just before the cutover.
**How to apply:** Do not pipe a script into `head` (it closes early). Do not pipe a check into `tail` or another filter and then trust the result: the pipeline returns the filter's exit code and a failed check looks green. Write the output to a file and keep the exit code, or use `set -o pipefail`. Related: [[feedback-commands-for-the-owner]].
