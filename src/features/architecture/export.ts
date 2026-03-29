import { toPng, toSvg } from "html-to-image";

import type { ArchitectureSpec } from "@/types/architecture";

function downloadDataUrl(dataUrl: string, filename: string) {
  const link = document.createElement("a");
  link.download = filename;
  link.href = dataUrl;
  link.click();
}

function downloadText(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = filename;
  link.href = url;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportSpecJson(spec: ArchitectureSpec, filename = "architecture-spec.json") {
  downloadText(filename, JSON.stringify(spec, null, 2), "application/json");
}

export function exportSpecMermaid(spec: ArchitectureSpec, filename = "architecture.mmd") {
  const lines = ["flowchart LR"];

  for (const node of spec.nodes) {
    lines.push(`  ${node.id}[${JSON.stringify(node.label)}]`);
  }

  for (const edge of spec.edges) {
    const label = edge.protocol ?? edge.label;
    lines.push(
      label
        ? `  ${edge.source} -->|${label}| ${edge.target}`
        : `  ${edge.source} --> ${edge.target}`,
    );
  }

  downloadText(filename, lines.join("\n"), "text/plain");
}

export async function exportCanvasPng(element: HTMLElement, filename = "diagram.png") {
  const dataUrl = await toPng(element, {
    backgroundColor: "transparent",
    pixelRatio: 2,
    cacheBust: true,
  });

  downloadDataUrl(dataUrl, filename);
}

export async function exportCanvasSvg(element: HTMLElement, filename = "diagram.svg") {
  const dataUrl = await toSvg(element, {
    cacheBust: true,
  });

  downloadDataUrl(dataUrl, filename);
}
