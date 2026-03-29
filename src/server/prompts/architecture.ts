import { ICON_KEYS } from "@/features/architecture/catalog";
import {
  directionSchema,
  diagramTypeSchema,
  edgeCategorySchema,
  groupTypeSchema,
  nodeTypeSchema,
  zoneTypeSchema,
} from "@/schema/architecture";
import type { ArchitectureSpec, DiagramDirection, DiagramType } from "@/types/architecture";

const NODE_TYPES = nodeTypeSchema.options.join(", ");
const ZONE_TYPES = zoneTypeSchema.options.join(", ");
const GROUP_TYPES = groupTypeSchema.options.join(", ");
const EDGE_CATEGORIES = edgeCategorySchema.options.join(", ");
const DIAGRAM_TYPES = diagramTypeSchema.options.join(", ");
const DIRECTIONS = directionSchema.options.join(", ");
const ICON_LIST = ICON_KEYS.join(", ");

export function buildGenerationInstructions(input: {
  diagramType?: DiagramType;
  direction?: DiagramDirection;
}) {
  const preferredDiagramType = input.diagramType ? `Preferred diagramType: ${input.diagramType}.` : "";
  const preferredDirection = input.direction ? `Preferred direction: ${input.direction}.` : "";

  return [
    "You generate architecture specifications for a deterministic renderer.",
    "Output only valid JSON that matches the provided schema.",
    "Never output coordinates, pixel geometry, SVG, HTML, DOM markup, or path strings.",
    "Be conservative. If the prompt is ambiguous, record assumptions and warnings instead of pretending certainty.",
    "You may infer a component only if it is necessary to make the topology coherent. Any inferred component must set inferred=true and be referenced by an assumption note.",
    "Use only these node types:",
    NODE_TYPES,
    "Use only these zone types:",
    ZONE_TYPES,
    "Use only these group types:",
    GROUP_TYPES,
    "Use only these edge categories:",
    EDGE_CATEGORIES,
    "Use only these diagram types:",
    DIAGRAM_TYPES,
    "Use only these directions:",
    DIRECTIONS,
    "Use icon keys only from this catalog when appropriate:",
    ICON_LIST,
    "Ports must be semantic attachment points only. If you are not sure, omit them and the renderer will assign them deterministically.",
    "Databases, caches, queues, and storage should usually live in private or data zones, not public internet-facing zones, unless the prompt explicitly requires it.",
    "External APIs and SaaS systems must be marked external=true and typically live in an external zone.",
    "Cross-zone edges should include protocol labels when the protocol is reasonably knowable.",
    "Keep ids stable, machine-friendly, and unique.",
    preferredDiagramType,
    preferredDirection,
  ]
    .filter(Boolean)
    .join("\n");
}

export function buildCritiqueInstructions() {
  return [
    "You review an architecture spec for accuracy and topology quality.",
    "Return only JSON matching the critique schema.",
    "Be conservative and specific.",
    "Focus on missing boundaries, suspicious directionality, incorrect external marking, invented components without assumptions, public data exposure, and missing protocols on important cross-zone edges.",
  ].join("\n");
}

export function buildRepairInstructions() {
  return [
    "You repair an architecture spec.",
    "Return only the full corrected architecture spec JSON.",
    "Keep ids stable where possible.",
    "Do not introduce geometry, coordinates, or SVG.",
    "Only modify the topology when necessary to address the provided issues.",
    "If a component must remain inferred, keep inferred=true and add or preserve an assumption note.",
  ].join("\n");
}

export function buildGenerationInput(prompt: string) {
  return [
    "User architecture prompt:",
    prompt,
    "",
    "Generate the architecture spec now.",
  ].join("\n");
}

export function buildCritiqueInput(args: {
  prompt: string;
  spec: ArchitectureSpec;
  validation: {
    errors: string[];
    warnings: string[];
  };
}) {
  return JSON.stringify(
    {
      prompt: args.prompt,
      spec: args.spec,
      validation: args.validation,
    },
    null,
    2,
  );
}

export function buildRepairInput(args: {
  prompt: string;
  spec: ArchitectureSpec;
  critiqueIssues: unknown;
  validation: {
    errors: string[];
    warnings: string[];
  };
}) {
  return JSON.stringify(
    {
      prompt: args.prompt,
      currentSpec: args.spec,
      critiqueIssues: args.critiqueIssues,
      validation: args.validation,
    },
    null,
    2,
  );
}
