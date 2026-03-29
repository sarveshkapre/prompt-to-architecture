# Security Policy

## Supported Versions

The latest `main` branch is the supported version during early development.

## Reporting

If you discover a security issue, report it privately to the maintainers before opening a public issue.

## Security Posture

- Secrets must remain server-side.
- User prompts and generated specs are validated before render or persistence.
- Export/import flows must treat uploaded JSON as untrusted input.
- Local persistence is client-only in V1 and should not be treated as secure storage.
