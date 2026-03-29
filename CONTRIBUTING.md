# Contributing

## Setup

```bash
pnpm install
pnpm dev
```

## Before Opening a PR

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## Standards

- Keep the typed architecture spec as the source of truth.
- Do not let the model author geometry or raw SVG paths.
- Prefer small, verified changes over broad speculative refactors.
- Surface assumptions and warnings instead of silently inferring certainty.
