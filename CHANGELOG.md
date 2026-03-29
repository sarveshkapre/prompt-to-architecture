# Changelog

## Unreleased

- Built the full Prompt-to-Architecture workspace as a canvas-first Next.js application.
- Added a typed architecture schema covering metadata, assumptions, warnings, zones, groups, nodes, edges, legend, and audit metadata.
- Implemented normalization and validation rules for ports, icon inference, assumptions, cross-zone protocols, public data exposure, and invalid references.
- Added a multi-step OpenAI generation pipeline with strict JSON output, critique, repair, and fixture fallback when no API key is configured.
- Implemented deterministic layout with ELK, including layout diagnostics, invalid-edge skipping, and a deterministic fallback layout path.
- Built the React Flow renderer with custom node and boundary components, semantic edge styling, inspector editing, JSON editing, and export controls.
- Added local icon registry coverage for cloud, database, queue, observability, security, and vendor nodes.
- Added an enterprise AI support reference diagram covering Cloudflare, Vercel, API Gateway, EKS, RDS, Redis, S3, SQS, EventBridge, OpenAI, Slack, Salesforce, Jira, Stripe, and Datadog.
- Added an enterprise AI agent platform stress-test diagram covering Cloudflare, Vercel, API Gateway, EKS, Lambda, approvals, MCP gateway flows, secure execution runners, PostgreSQL, Redis, OpenAI, GitHub, Google Drive, Notion, Gmail, Google Calendar, Jira, Slack, Salesforce, and Datadog.
- Replaced placeholder vendor glyphs with local official service and vendor assets for AWS, Cloudflare, Vercel, OpenAI, Slack, Salesforce, Jira, Stripe, Datadog, Redis, PostgreSQL, Kubernetes, and Palo Alto.
- Extended the local icon registry with official local assets for GitHub, Google Drive, Google Calendar, Gmail, and Notion.
- Expanded image export support to PNG, JPEG, WebP, and SVG with title-based filenames and export-clean canvas captures that exclude editor chrome.
- Added local persistence, undo/redo history, example prompt library, and fixture specs.
- Added regression tests for schema normalization, validation, and layout behavior.
- Replaced starter project docs with product-specific repository guidance and operating instructions.
