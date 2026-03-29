# Prompt-to-Architecture Plan

## Product Vision

Prompt-to-Architecture is a canvas-first web app that turns natural language into an accurate, editable software architecture diagram. The AI is responsible only for semantic topology. The application owns validation, normalization, deterministic layout, rendering, editing, and export.

## Visual Thesis

Quiet, editorial, tool-grade. The canvas should feel closer to a serious design surface than an AI dashboard: minimal chrome, strong spacing, premium typography, calm contrast, and subtle motion.

## Interaction Thesis

1. The prompt bar should feel like a command surface, not a hero section.
2. The diagram should appear as a first draft, then transition into direct manipulation.
3. Editing should happen mostly on-canvas, with the inspector acting as contextual support.

## Golden Path

1. User lands directly in the workspace.
2. User writes a natural-language architecture prompt or loads an example.
3. Backend generates a strict architecture spec JSON using OpenAI Structured Outputs.
4. Server validates and normalizes the spec, critiques it, and repairs once if needed.
5. ELK computes deterministic layout.
6. React Flow renders the diagram with semantic ports and polished custom nodes.
7. User edits labels, nodes, edges, boundaries, and raw spec JSON.
8. User exports SVG, PNG, Mermaid, or spec JSON.

## Architecture

### Frontend

- Next.js 16 App Router with React 19 and TypeScript
- Tailwind CSS v4
- React Flow for canvas rendering and interactions
- Framer Motion for restrained motion
- Zustand for editor state, history, and persistence
- Radix/shadcn-style primitives for inspector, dialogs, tabs, menus, and tooltips

### Backend

- Route handlers under `src/app/api/*`
- OpenAI Responses API for prompt-to-spec generation
- Zod schema as the authoritative architecture contract
- Normalization + critique + repair pipeline on the server

### Core Modules

- `src/schema/architecture.ts`
  Source-of-truth schema and derived types
- `src/features/architecture/catalog.ts`
  Node types, icon keys, vendor mappings, presets, style intents
- `src/features/architecture/normalize.ts`
  Spec normalization, inferred defaults, icon resolution, warning generation
- `src/features/architecture/validate.ts`
  Structural and topology validation rules
- `src/features/architecture/layout.ts`
  ELK adapter and post-layout quality checks
- `src/features/architecture/render.ts`
  React Flow node/edge transformation
- `src/server/pipeline/generate-architecture.ts`
  AI orchestration, schema validation, critique, and repair

## Milestones

### Milestone 1

- Bootstrap repo and docs
- Define schema, catalogs, examples, and validation utilities
- Add tests around spec normalization and topology validation

### Milestone 2

- Implement OpenAI orchestration route
- Add conservative prompt instructions and repair pass
- Persist generated specs and prompt history

### Milestone 3

- Build canvas shell, toolbar, prompt composer, and right inspector
- Implement React Flow custom nodes, custom edges, and ELK layout adapter
- Add assumptions, warnings, spec editor, and history views

### Milestone 4

- Add import/export, theme support, command palette, and editing affordances
- Improve empty/loading/error states
- Finalize docs, screenshots, tests, and release hygiene

## Risks

- AI may omit critical components or over-infer topology.
  Mitigation: conservative prompts, assumptions tagging, critique + repair pass.
- Dense diagrams can degrade line quality.
  Mitigation: ELK layered layout, semantic ports, post-layout quality pass, re-layout controls.
- Official service icon coverage can become inconsistent.
  Mitigation: local icon registry with graceful generic fallback chain.
- Export fidelity may drift across browsers.
  Mitigation: SVG-first rendering and local snapshot-based PNG export.

## Run Commands

```bash
pnpm install
pnpm dev
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## Release Criteria

- Prompt-to-spec flow works against the live OpenAI API when `OPENAI_API_KEY` is set.
- Generated specs are strictly validated and normalized before render.
- Diagram layout is deterministic and semantically routed.
- Canvas is editable, inspectable, and exportable.
- Assumptions and warnings are visible instead of hidden.
- Repo includes tests, examples, and contributor docs.
