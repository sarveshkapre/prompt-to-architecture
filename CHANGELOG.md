# Changelog

## Unreleased

- Built the full Prompt-to-Architecture workspace as a canvas-first Next.js application.
- Added a typed architecture schema covering metadata, assumptions, warnings, zones, groups, nodes, edges, legend, and audit metadata.
- Implemented normalization and validation rules for ports, icon inference, assumptions, cross-zone protocols, public data exposure, and invalid references.
- Added a multi-step OpenAI generation pipeline with strict JSON output, critique, repair, and fixture fallback when no API key is configured.
- Implemented deterministic layout with ELK, including layout diagnostics, invalid-edge skipping, and a deterministic fallback layout path.
- Built the React Flow renderer with custom node and boundary components, semantic edge styling, inspector editing, JSON editing, and export controls.
- Added local icon registry coverage for cloud, database, queue, observability, security, and vendor nodes.
- Added local persistence, undo/redo history, example prompt library, and fixture specs.
- Added regression tests for schema normalization, validation, and layout behavior.
- Replaced starter project docs with product-specific repository guidance and operating instructions.
