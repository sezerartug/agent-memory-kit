# Security

## Never commit secrets

This repository is public. Contributions must not contain passwords, API tokens, private keys, connection strings, certificates, internal hostnames, IP addresses, personal data, or descriptions of an unfixed weakness in a real system. This also applies to examples and tests: use obviously fake values (`example.invalid`, `REDACTED`).

Before every commit run the sanitization checklist in `CONTRIBUTING.md` and the leak scan: `node scripts/leak-scan.mjs`.

The kit itself never asks for secrets: the setup agent does not request credentials, and the seed rules forbid reading environment files and printing secrets.

If you find a secret in the history, treat it as burned: rotate it at its provider first (see `playbook/secret-exposed.md`), then report it.

## Reporting a problem

- A secret or private data in this repository: open a private security advisory on the repository host (preferred), or contact the maintainers privately. Do not open a public issue with the secret in it.
- A rule in the kit that leads agents to unsafe behaviour (for example one that weakens a security check): open an issue or advisory with the rule file and the unsafe outcome.
- We acknowledge reports within a few days and fix confirmed problems in the next release.

## Scope notes

The kit is documentation, prompts and a small zero-dependency script. The script reads files in the project and runs `git` read-only commands; it makes no network calls.
