---
name: feedback-commands-for-the-owner
description: Run commands yourself; when the owner must run one, label exactly where it runs and use the right syntax
metadata:
  type: feedback
---

If you can run a command, run it; give the owner commands only for things you are not permitted to do. For every command block, put a label on the line above: [AGENT PROMPT BOX] (the chat message box, with the leading `!` where applicable), [SERVER TERMINAL] (plain command, no `!`, one short line), [OS SHELL WINDOW]. Use forward slashes in paths for POSIX-style shells and the full executable name for the Windows shell. Server commands run by you only when the owner says so, and secret file contents never reach the screen.

**Why:** Backslashes were swallowed by the shell and the owner could not tell which window a command belonged in; handing commands to the owner adds work.
**How to apply:** The label is mandatory on every block, always. Related: [[feedback-shell-escape-traps]].
