import { toCanvas, toSvg } from "html-to-image";

import { slugify } from "@/lib/utils";
import type { ArchitectureSpec } from "@/types/architecture";

const DEFAULT_EXPORT_BASENAME = "architecture-diagram";
const EXPORT_EXCLUDED_CLASSNAMES = new Set([
  "react-flow__controls",
  "react-flow__minimap",
  "react-flow__panel",
]);

export type RasterExportFormat = "png" | "jpg" | "webp";

const RASTER_EXPORT_MIME_TYPES: Record<RasterExportFormat, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
};

function downloadDataUrl(dataUrl: string, filename: string) {
  const link = document.createElement("a");
  link.download = filename;
  link.href = dataUrl;
  link.click();
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = filename;
  link.href = url;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

function downloadText(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  downloadBlob(blob, filename);
}

function shouldIncludeInExport(node: HTMLElement | SVGElement) {
  if (!(node instanceof Element)) {
    return true;
  }

  if (node.getAttribute("data-export-ignore") === "true") {
    return false;
  }

  for (const className of EXPORT_EXCLUDED_CLASSNAMES) {
    if (node.classList.contains(className)) {
      return false;
    }
  }

  return true;
}

function resolveExportBackground(element: HTMLElement) {
  const rootStyles = getComputedStyle(document.documentElement);
  const shellBackground = rootStyles.getPropertyValue("--shell-bg").trim();
  if (shellBackground) {
    return shellBackground;
  }

  const elementBackground = getComputedStyle(element).backgroundColor;
  if (elementBackground && elementBackground !== "transparent" && elementBackground !== "rgba(0, 0, 0, 0)") {
    return elementBackground;
  }

  return "#f8fafc";
}

function buildRasterBlob(canvas: HTMLCanvasElement, format: RasterExportFormat) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error(`Could not render ${format.toUpperCase()} export.`));
          return;
        }

        resolve(blob);
      },
      RASTER_EXPORT_MIME_TYPES[format],
      format === "png" ? undefined : 0.96,
    );
  });
}

async function exportCanvasRaster(
  element: HTMLElement,
  format: RasterExportFormat,
  filename: string,
) {
  const canvas = await toCanvas(element, {
    backgroundColor: resolveExportBackground(element),
    pixelRatio: 2,
    cacheBust: true,
    filter: shouldIncludeInExport,
  });

  const blob = await buildRasterBlob(canvas, format);
  downloadBlob(blob, filename);
}

export function buildDiagramExportBasename(spec: ArchitectureSpec) {
  return slugify(spec.metadata.title) || DEFAULT_EXPORT_BASENAME;
}

export function buildDiagramExportFilename(spec: ArchitectureSpec, extension: string) {
  return `${buildDiagramExportBasename(spec)}.${extension}`;
}

export function exportSpecJson(
  spec: ArchitectureSpec,
  filename = buildDiagramExportFilename(spec, "json"),
) {
  downloadText(filename, JSON.stringify(spec, null, 2), "application/json");
}

export function exportSpecMermaid(
  spec: ArchitectureSpec,
  filename = buildDiagramExportFilename(spec, "mmd"),
) {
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

export async function exportCanvasPng(
  element: HTMLElement,
  spec: ArchitectureSpec,
  filename = buildDiagramExportFilename(spec, "png"),
) {
  await exportCanvasRaster(element, "png", filename);
}

export async function exportCanvasJpeg(
  element: HTMLElement,
  spec: ArchitectureSpec,
  filename = buildDiagramExportFilename(spec, "jpg"),
) {
  await exportCanvasRaster(element, "jpg", filename);
}

export async function exportCanvasWebp(
  element: HTMLElement,
  spec: ArchitectureSpec,
  filename = buildDiagramExportFilename(spec, "webp"),
) {
  await exportCanvasRaster(element, "webp", filename);
}

export async function exportCanvasSvg(
  element: HTMLElement,
  spec: ArchitectureSpec,
  filename = buildDiagramExportFilename(spec, "svg"),
) {
  const dataUrl = await toSvg(element, {
    backgroundColor: resolveExportBackground(element),
    cacheBust: true,
    filter: shouldIncludeInExport,
  });

  downloadDataUrl(dataUrl, filename);
}
