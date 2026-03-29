import ELK, {
  type ElkExtendedEdge,
  type ElkNode,
  type ElkPoint,
  type LayoutOptions,
} from "elkjs/lib/elk.bundled.js";

import { normalizeArchitectureSpec } from "@/features/architecture/normalize";
import type { ArchitectureNode, ArchitectureSpec, DiagramDirection } from "@/types/architecture";

export interface ArchitectureLayoutSettings {
  direction: DiagramDirection;
  connectorStyle: "orthogonal" | "smooth";
  snapToGrid: boolean;
}

export interface LayoutBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface LayoutEdgePath {
  id: string;
  points: ElkPoint[];
  labelPoint: ElkPoint | null;
}

export interface ArchitectureLayoutResult {
  boxes: Record<string, LayoutBox>;
  edgePaths: Record<string, LayoutEdgePath>;
  qualityScore: number;
  diagnostics: string[];
}

interface LayoutGraphBuildResult {
  graph: ElkNode;
  diagnostics: string[];
}

const elk = new ELK();

const GRID_SIZE = 12;
const FALLBACK_LANE_GAP = 360;
const FALLBACK_STACK_GAP = 148;
const FALLBACK_PADDING = 84;

const NODE_SIZE_BY_TYPE: Record<ArchitectureNode["type"], { width: number; height: number }> = {
  actor: { width: 184, height: 74 },
  browser: { width: 192, height: 78 },
  mobile: { width: 192, height: 78 },
  gateway: { width: 218, height: 92 },
  service: { width: 234, height: 94 },
  compute: { width: 234, height: 96 },
  database: { width: 214, height: 94 },
  cache: { width: 204, height: 90 },
  queue: { width: 214, height: 90 },
  storage: { width: 214, height: 90 },
  security: { width: 210, height: 90 },
  observability: { width: 206, height: 88 },
  network: { width: 230, height: 96 },
  "external-api": { width: 210, height: 88 },
  ai: { width: 210, height: 88 },
  vendor: { width: 210, height: 88 },
  generic: { width: 214, height: 90 },
};

function mapDirection(direction: DiagramDirection) {
  return {
    LR: "RIGHT",
    RL: "LEFT",
    TB: "DOWN",
    BT: "UP",
  }[direction];
}

function portId(nodeId: string, portName: string) {
  return `${nodeId}.${portName}`;
}

function nodeSize(node: ArchitectureNode) {
  return NODE_SIZE_BY_TYPE[node.type];
}

function snap(value: number) {
  return Math.round(value / GRID_SIZE) * GRID_SIZE;
}

function compareNumbers(left: number, right: number) {
  return left - right;
}

function compareStrings(left: string, right: string) {
  return left.localeCompare(right, undefined, { sensitivity: "base" });
}

function groupDepth(groupId: string | undefined, parents: Map<string, string | undefined>) {
  let depth = 0;
  let cursor = groupId;

  while (cursor) {
    depth += 1;
    cursor = parents.get(cursor);
  }

  return depth;
}

function nodeOrderValue(node: ArchitectureNode) {
  return {
    actor: 0,
    browser: 0,
    mobile: 0,
    gateway: 1,
    security: 2,
    service: 3,
    compute: 3,
    cache: 4,
    queue: 4,
    database: 5,
    storage: 5,
    observability: 6,
    network: 6,
    "external-api": 7,
    ai: 7,
    vendor: 7,
    generic: 8,
  }[node.type];
}

function shouldStartLayer(node: ArchitectureNode, zoneType: string | undefined) {
  return zoneType === "internet" || node.type === "actor" || node.type === "browser" || node.type === "mobile";
}

function shouldEndLayer(node: ArchitectureNode, zoneType: string | undefined) {
  return (
    zoneType === "external" ||
    zoneType === "observability" ||
    node.type === "external-api" ||
    node.type === "ai" ||
    node.type === "observability"
  );
}

function buildLeafNode(node: ArchitectureNode, zoneType: string | undefined): ElkNode {
  const size = nodeSize(node);
  const layoutOptions: LayoutOptions = {
    "elk.portConstraints": "FIXED_SIDE",
    "elk.padding": "[top=12,left=12,bottom=12,right=12]",
  };

  if (shouldStartLayer(node, zoneType)) {
    layoutOptions["elk.layered.layerConstraint"] = "FIRST";
  } else if (shouldEndLayer(node, zoneType)) {
    layoutOptions["elk.layered.layerConstraint"] = "LAST";
  }

  return {
    id: node.id,
    width: size.width,
    height: size.height,
    ports: node.ports.map((port) => ({
      id: portId(node.id, port.id),
      width: 8,
      height: 8,
      layoutOptions: {
        "elk.port.side": port.side.toUpperCase(),
      },
    })),
    layoutOptions,
  };
}

function resolvePortReference(
  node: ArchitectureNode | undefined,
  requestedPortId: string | undefined,
  fallbackPortId: string,
) {
  if (!node) {
    return null;
  }

  const portIds = new Set(node.ports.map((port) => port.id));
  const resolvedPortId = requestedPortId && portIds.has(requestedPortId)
    ? requestedPortId
    : portIds.has(fallbackPortId)
      ? fallbackPortId
      : node.ports[0]?.id;

  return resolvedPortId ? portId(node.id, resolvedPortId) : null;
}

function buildOrderedNodes(spec: ArchitectureSpec) {
  const zonesById = new Map(spec.zones.map((zone) => [zone.id, zone]));
  const groupParents = new Map(spec.groups.map((group) => [group.id, group.parentGroupId]));

  return spec.nodes
    .slice()
    .sort((left, right) => {
      const leftZone = zonesById.get(left.zoneId ?? "");
      const rightZone = zonesById.get(right.zoneId ?? "");

      return (
        compareNumbers(leftZone?.order ?? Number.MAX_SAFE_INTEGER, rightZone?.order ?? Number.MAX_SAFE_INTEGER) ||
        compareNumbers(groupDepth(left.groupId, groupParents), groupDepth(right.groupId, groupParents)) ||
        compareStrings(left.groupId ?? "", right.groupId ?? "") ||
        compareNumbers(nodeOrderValue(left), nodeOrderValue(right)) ||
        compareStrings(left.label, right.label)
      );
    });
}

function buildEdges(spec: ArchitectureSpec): { edges: ElkExtendedEdge[]; diagnostics: string[] } {
  const nodesById = new Map(spec.nodes.map((node) => [node.id, node]));
  const diagnostics: string[] = [];
  const edges: ElkExtendedEdge[] = [];

  for (const edge of spec.edges) {
    const source = nodesById.get(edge.source);
    const target = nodesById.get(edge.target);

    if (!source || !target) {
      diagnostics.push(`Skipped edge "${edge.id}" during layout because one endpoint is missing.`);
      continue;
    }

    const sourceRef = resolvePortReference(source, edge.sourcePort, "right");
    const targetRef = resolvePortReference(target, edge.targetPort, "left");

    if (!sourceRef || !targetRef) {
      diagnostics.push(`Skipped edge "${edge.id}" during layout because a required port could not be resolved.`);
      continue;
    }

    edges.push({
      id: edge.id,
      sources: [sourceRef],
      targets: [targetRef],
    });
  }

  return { edges, diagnostics };
}

function buildRootGraph(
  spec: ArchitectureSpec,
  settings: ArchitectureLayoutSettings,
  spacingScale: number,
): LayoutGraphBuildResult {
  const rootOptions: LayoutOptions = {
    "elk.algorithm": "layered",
    "elk.direction": mapDirection(settings.direction),
    "elk.edgeRouting": settings.connectorStyle === "orthogonal" ? "ORTHOGONAL" : "SPLINES",
    "elk.portConstraints": "FIXED_SIDE",
    "elk.layered.considerModelOrder.strategy": "NODES_AND_EDGES",
    "elk.layered.nodePlacement.strategy": "BRANDES_KOEPF",
    "elk.layered.crossingMinimization.strategy": "LAYER_SWEEP",
    "elk.layered.spacing.nodeNodeBetweenLayers": String(92 * spacingScale),
    "elk.spacing.nodeNode": String(56 * spacingScale),
    "elk.spacing.edgeNode": String(28 * spacingScale),
    "elk.padding": "[top=24,left=24,bottom=24,right=24]",
  };

  const zonesById = new Map(spec.zones.map((zone) => [zone.id, zone.type]));
  const orderedNodes = buildOrderedNodes(spec).map((node) => buildLeafNode(node, zonesById.get(node.zoneId ?? "")));
  const builtEdges = buildEdges(spec);

  return {
    graph: {
      id: "root",
      layoutOptions: rootOptions,
      children: orderedNodes,
      edges: builtEdges.edges,
    },
    diagnostics: builtEdges.diagnostics,
  };
}

function collectBoxes(
  node: ElkNode,
  specNodeIds: Set<string>,
  output: Record<string, LayoutBox>,
  offsetX = 0,
  offsetY = 0,
  snapToGrid = false,
) {
  const absoluteX = offsetX + (node.x ?? 0);
  const absoluteY = offsetY + (node.y ?? 0);

  if (specNodeIds.has(node.id)) {
    output[node.id] = {
      x: snapToGrid ? snap(absoluteX) : absoluteX,
      y: snapToGrid ? snap(absoluteY) : absoluteY,
      width: node.width ?? 0,
      height: node.height ?? 0,
    };
  }

  for (const child of node.children ?? []) {
    collectBoxes(child, specNodeIds, output, absoluteX, absoluteY, snapToGrid);
  }
}

function collectEdgePaths(edges: ElkExtendedEdge[]) {
  const output: Record<string, LayoutEdgePath> = {};

  for (const edge of edges) {
    const section = edge.sections?.[0];
    const points = section
      ? [section.startPoint, ...(section.bendPoints ?? []), section.endPoint]
      : [];

    output[edge.id] = {
      id: edge.id,
      points,
      labelPoint: points.length > 0 ? points[Math.floor(points.length / 2)] ?? null : null,
    };
  }

  return output;
}

function boxesOverlap(a: LayoutBox, b: LayoutBox) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

function assessLayout(boxes: Record<string, LayoutBox>, edgePaths: Record<string, LayoutEdgePath>) {
  const diagnostics: string[] = [];
  const values = Object.values(boxes);
  let overlaps = 0;

  for (let index = 0; index < values.length; index += 1) {
    for (let compareIndex = index + 1; compareIndex < values.length; compareIndex += 1) {
      if (boxesOverlap(values[index]!, values[compareIndex]!)) {
        overlaps += 1;
      }
    }
  }

  if (overlaps > 0) {
    diagnostics.push(`Detected ${overlaps} overlapping node pairs after layout.`);
  }

  const missingEdgeRoutes = Object.values(edgePaths).filter((edge) => edge.points.length === 0).length;
  if (missingEdgeRoutes > 0) {
    diagnostics.push(`${missingEdgeRoutes} edges were missing routed sections from ELK.`);
  }

  const qualityScore = Math.max(0, 100 - overlaps * 20 - missingEdgeRoutes * 8);

  return {
    qualityScore,
    diagnostics,
  };
}

function fallbackLayout(
  spec: ArchitectureSpec,
  settings: ArchitectureLayoutSettings,
  diagnostics: string[],
): ArchitectureLayoutResult {
  const boxes: Record<string, LayoutBox> = {};
  const zones = spec.zones
    .slice()
    .sort((left, right) => left.order - right.order);
  const zoneIndexById = new Map(zones.map((zone, index) => [zone.id, index]));
  const groups = new Map<string, ArchitectureNode[]>();

  for (const node of buildOrderedNodes(spec)) {
    const key = `${zoneIndexById.get(node.zoneId ?? "") ?? zones.length}:${node.groupId ?? node.id}`;
    groups.set(key, [...(groups.get(key) ?? []), node]);
  }

  const orderedGroups = [...groups.entries()].sort(([leftKey], [rightKey]) => compareStrings(leftKey, rightKey));

  orderedGroups.forEach(([, nodes], laneIndex) => {
    nodes.forEach((node, stackIndex) => {
      const size = nodeSize(node);
      const primary = FALLBACK_PADDING + laneIndex * FALLBACK_LANE_GAP;
      const secondary = FALLBACK_PADDING + stackIndex * FALLBACK_STACK_GAP;
      const x = settings.direction === "TB" || settings.direction === "BT" ? secondary : primary;
      const y = settings.direction === "TB" || settings.direction === "BT" ? primary : secondary;

      boxes[node.id] = {
        x: settings.snapToGrid ? snap(x) : x,
        y: settings.snapToGrid ? snap(y) : y,
        width: size.width,
        height: size.height,
      };
    });
  });

  return {
    boxes,
    edgePaths: {},
    qualityScore: 42,
    diagnostics,
  };
}

export async function computeArchitectureLayout(
  spec: ArchitectureSpec,
  settings: ArchitectureLayoutSettings,
): Promise<ArchitectureLayoutResult> {
  const normalizedSpec = normalizeArchitectureSpec(spec, {
    generatedAt: spec.audit.generatedAt,
    model: spec.audit.model,
  });
  const specNodeIds = new Set(normalizedSpec.nodes.map((node) => node.id));
  let spacingScale = 1;
  let bestResult: ArchitectureLayoutResult | null = null;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const built = buildRootGraph(normalizedSpec, settings, spacingScale);

    try {
      const layout = await elk.layout(built.graph);
      const boxes: Record<string, LayoutBox> = {};

      collectBoxes(layout, specNodeIds, boxes, 0, 0, settings.snapToGrid);
      const edgePaths = collectEdgePaths(layout.edges ?? []);
      const quality = assessLayout(boxes, edgePaths);

      bestResult = {
        boxes,
        edgePaths,
        qualityScore: quality.qualityScore,
        diagnostics: [...built.diagnostics, ...quality.diagnostics],
      };

      if (quality.qualityScore >= 92 || quality.diagnostics.length === 0) {
        break;
      }

      spacingScale += 0.2;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown ELK layout failure.";
      return fallbackLayout(normalizedSpec, settings, [
        ...built.diagnostics,
        `ELK layout failed and the renderer fell back to a deterministic lane layout: ${message}`,
      ]);
    }
  }

  return (
    bestResult ?? {
      boxes: {},
      edgePaths: {},
      qualityScore: 0,
      diagnostics: ["Layout did not produce a result."],
    }
  );
}
