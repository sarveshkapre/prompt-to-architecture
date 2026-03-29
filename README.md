# Prompt-to-Architecture

Prompt-to-Architecture is a canvas-first web app that converts natural-language system descriptions into validated architecture specs and polished, deterministic diagrams rendered directly in the browser.

The product does not let the model draw arbitrary SVG. The model produces semantic topology only. The app owns schema validation, normalization, layout, routing, rendering, editing, and export.

## What It Does

- Accepts a freeform architecture prompt
- Generates a strict typed architecture spec with OpenAI Structured Outputs
- Validates and normalizes nodes, groups, zones, ports, edges, assumptions, and warnings
- Computes deterministic layout with ELK
- Renders an interactive diagram with React Flow
- Supports direct editing, JSON editing, relayout, exports, and local persistence

## Product Shape

The app is intentionally canvas-first:

- Thin top toolbar
- Minimal left tool rail
- Large diagram surface
- Floating prompt composer
- Contextual inspector
- Bottom tray for spec JSON, assumptions, warnings, history, and exports

## Core Pipeline

```text
Prompt
  -> OpenAI Responses API
  -> strict architecture JSON
  -> Zod validation
  -> normalization + critique + repair
  -> deterministic ELK layout
  -> React Flow render
  -> interactive editing + export
```

## Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS v4
- React Flow
- ELKjs
- Zod
- Zustand
- Framer Motion
- OpenAI API
- Vitest

## Run Locally

### Prerequisites

- Node.js 20+ or newer
- `pnpm`

### Install

```bash
pnpm install
```

### Environment

Copy the example env and set your API key:

```bash
cp .env.example .env.local
```

Required for live generation:

```bash
OPENAI_API_KEY=...
```

Optional:

```bash
OPENAI_MODEL=gpt-5.4
NEXT_PUBLIC_APP_NAME=Prompt-to-Architecture
```

If `OPENAI_API_KEY` is not set, the app still runs and falls back to local fixture diagrams so the full workspace remains usable.

### Development

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### Verification

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

### Production

```bash
pnpm build
pnpm start
```

## Key Capabilities

- Prompt-to-spec generation with conservative model instructions
- Strict architecture schema with metadata, zones, groups, nodes, edges, legend, and audit metadata
- Validation rules for missing refs, bad ports, suspicious exposure, and missing assumptions
- Deterministic port-aware layout with ELK
- Local official icon coverage for AWS services and major vendor integrations used in the shipped examples
- Boundary and trust-zone rendering on the canvas
- Manual edits for nodes, edges, labels, icons, direction, and raw JSON
- Export to JSON, Mermaid, PNG, JPEG, WebP, and SVG
- Local prompt/history persistence via Zustand

## Example Prompts Included

- SaaS app on AWS
- Enterprise AI customer support and workflow automation platform
- Enterprise AI agent platform for internal workflows and secure connectors
- RAG chatbot with vector database and OpenAI
- Zero-trust enterprise network
- Mobile backend with API gateway and observability
- Event-driven microservices
- Security monitoring pipeline

## Repository Layout

```text
src/app                  App Router pages and API routes
src/components           Canvas, workspace chrome, UI primitives
src/examples             Prompt library and sample specs
src/features/architecture Domain logic for schema handling, layout, render, export, state
src/icons                Local SVG icon registry
src/schema               Zod source-of-truth contracts
src/server               OpenAI orchestration and prompt pipeline
src/types                Shared domain types
```

## Notable Implementation Details

- The model never emits x/y coordinates or SVG paths
- Ports are deterministic and normalized before layout
- Invalid edges are dropped from the ELK pass instead of crashing the renderer
- The layout adapter falls back to a deterministic lane layout if ELK fails
- Trust boundaries are derived and rendered locally, not outsourced to a diagram SaaS

## Testing

Current automated coverage focuses on:

- schema validity
- normalization
- topology validation
- layout regression coverage around raw and partially invalid specs

## Documentation

- [PLAN.md](/Users/sarvesh/code/techdiagrams/PLAN.md)
- [PROJECT.md](/Users/sarvesh/code/techdiagrams/PROJECT.md)
- [ROADMAP.md](/Users/sarvesh/code/techdiagrams/ROADMAP.md)
- [SECURITY.md](/Users/sarvesh/code/techdiagrams/SECURITY.md)
- [CONTRIBUTING.md](/Users/sarvesh/code/techdiagrams/CONTRIBUTING.md)

## License

See [LICENSE](/Users/sarvesh/code/techdiagrams/LICENSE).
