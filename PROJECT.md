# Project Overview

## Product

Prompt-to-Architecture

## One-Sentence Summary

A canvas-first AI architecture diagramming tool that converts natural language into validated architecture specs and deterministic diagrams rendered on our own web surface.

## Principles

- Semantic first, geometry second
- Deterministic rendering over model-authored SVG
- Assumptions visible, not hidden
- Canvas-first UX
- Local icon registry and exportable output

## Source of Truth

The typed intermediate architecture spec is the single source of truth for generation, validation, persistence, editing, layout, and export.

## Planned Workspace Areas

- `src/app`
  App Router pages, layout, and API routes
- `src/components`
  UI shell, workspace chrome, canvas components, nodes, edges
- `src/features/architecture`
  Domain logic for spec handling, layout, rendering transforms, export, and state
- `src/server`
  OpenAI orchestration and prompt pipeline
- `src/schema`
  Zod contracts
- `src/icons`
  Local SVG registry and brand-safe icon components
- `src/examples`
  Example prompts and sample specs

## Current Delivery Scope

V1 includes the prompt-to-spec pipeline, interactive canvas, inspector, JSON/spec editing, layout toggles, assumptions/warnings, local persistence, and export/import support.
