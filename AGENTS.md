<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Repository Guidance

- Keep the architecture spec typed and validated before any render or persistence step.
- The model may describe topology, assumptions, warnings, ports, and metadata.
- The model may not author x/y geometry, SVG paths, or arbitrary markup.
- Prefer server components by default and opt into client components only for interactive surfaces.
- Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build` before completing major work.
