---
description: Turn a new rule or lesson from this project into a sanitized contribution for the agent-memory-kit repository
---

Input: the rule or lesson the user describes (or the latest one you learned in this conversation). Goal: prepare a change for the kit repository that contains NO project specifics. You never push, open a pull request or send anything without the user's explicit OK; showing the text is the default.

1. Restate the lesson in one sentence. Is it general (any project) or domain-only? Domain-only goes to `domain-packs/<name>/`, general goes to `memory/` and `docs/working-style.md`.
2. Draft the rule with these four parts: **Rule** (stack-agnostic, imperative), **Why** (the failure it prevents, generalised), **How to apply** (steps, who does what, how to check), **Origin lesson** (what happened, in generic words, no dates, no names).
3. Sanitize with the checklist from `CONTRIBUTING.md`: remove company, product and person names; sector terms; technology and tool names; hosts, ports, paths, addresses; identifiers and error codes from the project; any credential or security weakness; concrete dates (use YYYY-MM-DD). Rewrite the example in a neutral domain. If something cannot be generalised, drop it.
4. Check duplicates: search the kit's `memory/` and `playbook/` for an existing rule; extend it instead of adding a near-copy.
5. Create files in the kit working copy (ask for its path; never write into this project): `memory/feedback-<slug>.md` in the seed format, an index line in `memory/MEMORY.md` (under 150 characters), a bullet in BOTH `template/docs/working-style.md` and `template/docs/working-style.tr.md` of the kit (update the English and the Turkish file), a playbook entry if it is a "what to do when" case, a line in `CHANGELOG.md` under "Unreleased".
6. Run the kit's leak scan (see `CONTRIBUTING.md`) and `node --test scripts/tests/docs-check.test.mjs`. Show every hit and why it is fine.
7. Prepare a branch name (`rule/<slug>`), a commit message (English) and a pull request text: summary, the four rule parts, the sanitization confirmation. Show them. Ask: "Create the branch and commit locally? Push or open a pull request?" Each step needs its own yes.
8. Add a tracker row in the current project (type idea or decision) pointing to the contribution, so it is not forgotten.
