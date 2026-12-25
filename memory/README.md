# Seed memory

Claude Code keeps long-term memory as small markdown files in a folder. This folder is a seed set: 42 generic working rules, each with the reason behind it. A new project installs them on day one so the agent already knows how you want to work.

## The four memory types

| Type | What it holds | Example |
|---|---|---|
| `user` | Who the user is: role, skills, preferences, language | "Owner is a non-technical founder; explain in plain words." |
| `feedback` | Rules and corrections from the user, with **Why** and **How to apply** | everything in this folder |
| `project` | Current facts and decisions about one project: state, deadlines, who decided what | "Release freeze until YYYY-MM-DD, because ..." |
| `reference` | Where to find things outside the repo: dashboards, tools, accounts (never the secrets) | "Bug reports live in the tracker named X." |

This kit ships only `feedback` memories because they are project independent. `user`, `project` and `reference` memories grow as you work; write them in the same format:

```
---
name: feedback-short-name        # file name without .md
description: one line, under about 100 characters   # shown in the index
metadata:
  type: feedback                 # user | feedback | project | reference
---

The rule in one or two sentences.

**Why:** the failure or preference behind it.
**How to apply:** when and how it applies. Related: [[feedback-other-rule]].
**Example:** the real situation it came from (never invented; "unknown" if not known).
```

`MEMORY.md` is the index: one line per memory, under about 150 characters, `- [Title](file.md) — hook`. The agent loads the index each session and opens a memory only when relevant.

## Install

The setup agent (`/setup`) does this for you. By hand:

1. Find your project's memory folder: `~/.claude/projects/<project-path-with-separators-as-dashes>/memory/` (Windows: `C:\Users\<you>\.claude\projects\...`). Start Claude Code once in the project folder to create it.
2. Copy `MEMORY.md` and the `feedback-*.md` files you want. Do not overwrite existing files without looking.
3. Delete rules that do not fit (say a rule about UI widths for a command-line tool) and the matching index lines.
4. Keep the memory folder in a private repository as a backup. It must never contain secrets.

## Maintaining it

- A rule you create twice becomes a memory (see `CONTRIBUTING.md`).
- Weekly run `/weekly-memory-review`: facts get verified and dated, stale memory is deleted.
- Memory records the "why"; if the reason stops holding, change or delete the rule.
