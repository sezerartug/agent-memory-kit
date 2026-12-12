# Generated code is silently wrong after a shell write

**Symptom:** A backslash or regex is missing, a line became a comment, extra file content got pasted in, "unexpected EOF", or a script prints a literal `\n`. Tests may still pass.
**First check:** Grep the written file for the exact characters you intended.
**Fix:** Rewrite it with the editor tool or as a script file; use split/join instead of string replace when the text contains `$`. Do not pipe script output into `head`.
**Rule it created:** [[feedback-shell-escape-traps]].
