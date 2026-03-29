import type { Edge, Node, Position, XYPosition } from "@xyflow/react";

import type {
  ArchitectureEdge,
  ArchitectureGroup,
  ArchitectureNode,
  ArchitectureSpec,
  ArchitectureZone,
} from "@/types/architecture";
import type {
  ArchitectureLayoutResult,
  ArchitectureLayoutSettings,
  LayoutBox,
} from "@/features/architecture/layout";

export interface ArchitectureCanvasToggles {
  connectorStyle: ArchitectureLayoutSettings["connectorStyle"];
  showProtocols: boolean;
  showSecurityLabels: boolean;
  showAssumptions: boolean;
}

export interface ArchitectureFlowNodeData {
  [key: string]: unknown;
  kind: "node" | "zone" | "group";
  node?: ArchitectureNode;
  zone?: ArchitectureZone;
  group?: ArchitectureGroup;
  assumptionCount?: number;
}

export interface ArchitectureFlowEdgeData {
  [key: string]: unknown;
  edge: ArchitectureEdge;
  connectorStyle: ArchitectureLayoutSettings["connectorStyle"];
  primaryLabel: string | null;
  secondaryLabel: string | null;
}

export type ArchitectureFlowNode = Node<ArchitectureFlowNodeData>;
export type ArchitectureFlowEdge = Edge<ArchitectureFlowEdgeData>;

const DEFAULT_BOUNDARY_PADDING = {
  zone: { top: 62, right: 28, bottom: 28, left: 28 },
  group: { top: 46, right: 20, bottom: 20, left: 20 },
};

function nodeTypeToFlowType(nodeType: ArchitectureNode["type"]) {
  return {
    actor: "actor",
    browser: "actor",
    mobile: "actor",
    gateway: "gateway",
    service: "service",
    compute: "service",
    database: "database",
    cache: "cache",
    queue: "queue",
    storage: "storage",
    security: "security",
    observability: "observability",
    network: "genericVendor",
    "external-api": "externalApi",
    ai: "externalApi",
    vendor: "genericVendor",
    generic: "genericVendor",
  }[nodeType];
}

function flowPosition(direction: ArchitectureSpec["metadata"]["direction"]): Position {
  const map = {
    LR: "right",
    RL: "left",
    TB: "bottom",
    BT: "top",
  } satisfies Record<ArchitectureSpec["metadata"]["direction"], "left" | "right" | "top" | "bottom">;

  return map[direction] as Position;
}

function assumptionCountForNode(spec: ArchitectureSpec, nodeId: string) {
  return spec.assumptions.filter((item) => item.relatedIds.includes(nodeId)).length;
}

function descendantNodeIdsForGroup(
  groupId: string,
  groups: ArchitectureGroup[],
  nodes: ArchitectureNode[],
): string[] {
  const directNodes = nodes.filter((node) => node.groupId === groupId).map((node) => node.id);
  const childGroups = groups.filter((group) => group.parentGroupId === groupId);

  return childGroups.reduce<string[]>(
    (accumulator, group) => [
      ...accumulator,
      ...descendantNodeIdsForGroup(group.id, groups, nodes),
    ],
    directNodes,
  );
}

function boundingBoxFromIds(ids: string[], boxes: Record<string, LayoutBox>, padding: typeof DEFAULT_BOUNDARY_PADDING.zone) {
  const members = ids.map((id) => boxes[id]).filter(Boolean);
  if (members.length === 0) {
    return null;
  }

  const minX = Math.min(...members.map((box) => box!.x));
  const minY = Math.min(...members.map((box) => box!.y));
  const maxX = Math.max(...members.map((box) => box!.x + box!.width));
  const maxY = Math.max(...members.map((box) => box!.y + box!.height));

  return {
    x: minX - padding.left,
    y: minY - padding.top,
    width: maxX - minX + padding.left + padding.right,
    height: maxY - minY + padding.top + padding.bottom,
  };
}

function createBoundaryNode(
  id: string,
  data: ArchitectureFlowNodeData,
  box: LayoutBox,
  zIndex: number,
): Node<ArchitectureFlowNodeData> {
  return {
    id,
    type: "boundary",
    data,
    position: { x: box.x, y: box.y },
    draggable: false,
    selectable: true,
    connectable: false,
    zIndex,
    style: {
      width: box.width,
      height: box.height,
    },
  };
}

function edgePrimaryLabel(edge: ArchitectureEdge, toggles: ArchitectureCanvasToggles) {
  if (toggles.showProtocols && edge.protocol) {
    return edge.protocol;
  }

  return edge.label ?? null;
}

function edgeSecondaryLabel(edge: ArchitectureEdge, toggles: ArchitectureCanvasToggles) {
  if (!toggles.showSecurityLabels) {
    return null;
  }

  return edge.securityNotes[0] ?? null;
}

export function applyPositionOverrides(
  boxes: Record<string, LayoutBox>,
  overrides: Record<string, XYPosition>,
) {
  const next: Record<string, LayoutBox> = {};

  for (const [id, box] of Object.entries(boxes)) {
    const override = overrides[id];
    next[id] = override ? { ...box, x: override.x, y: override.y } : box;
  }

  return next;
}

export function buildFlowNodes(
  spec: ArchitectureSpec,
  layout: ArchitectureLayoutResult,
  toggles: ArchitectureCanvasToggles,
  overrides: Record<string, XYPosition> = {},
): Node<ArchitectureFlowNodeData>[] {
  const boxes = applyPositionOverrides(layout.boxes, overrides);
  const nodes: Node<ArchitectureFlowNodeData>[] = [];

  for (const zone of spec.zones) {
    const zoneNodeIds = spec.nodes.filter((node) => node.zoneId === zone.id).map((node) => node.id);
    const box = boundingBoxFromIds(zoneNodeIds, boxes, DEFAULT_BOUNDARY_PADDING.zone);
    if (!box) {
      continue;
    }

    nodes.push(
      createBoundaryNode(
        `boundary-zone-${zone.id}`,
        {
          kind: "zone",
          zone,
        },
        box,
        -20,
      ),
    );
  }

  for (const group of spec.groups) {
    const ids = descendantNodeIdsForGroup(group.id, spec.groups, spec.nodes);
    const box = boundingBoxFromIds(ids, boxes, DEFAULT_BOUNDARY_PADDING.group);
    if (!box) {
      continue;
    }

    nodes.push(
      createBoundaryNode(
        `boundary-group-${group.id}`,
        {
          kind: "group",
          group,
        },
        box,
        -10,
      ),
    );
  }

  for (const node of spec.nodes) {
    const box = boxes[node.id];
    if (!box) {
      continue;
    }

    nodes.push({
      id: node.id,
      type: nodeTypeToFlowType(node.type),
      position: { x: box.x, y: box.y },
      data: {
        kind: "node",
        node,
        assumptionCount: toggles.showAssumptions ? assumptionCountForNode(spec, node.id) : 0,
      },
      sourcePosition: flowPosition(spec.metadata.direction),
      targetPosition: flowPosition(
        {
          LR: "RL",
          RL: "LR",
          TB: "BT",
          BT: "TB",
        }[spec.metadata.direction] as ArchitectureSpec["metadata"]["direction"],
      ),
      draggable: true,
      selectable: true,
      connectable: true,
      zIndex: 10,
      style: {
        width: box.width,
        height: box.height,
      },
    });
  }

  return nodes;
}

export function buildFlowEdges(
  spec: ArchitectureSpec,
  toggles: ArchitectureCanvasToggles,
): Edge<ArchitectureFlowEdgeData>[] {
  return spec.edges.map((edge) => ({
    id: edge.id,
    type: "architectureEdge",
    source: edge.source,
    target: edge.target,
    sourceHandle: edge.sourcePort,
    targetHandle: edge.targetPort,
    markerEnd: {
      type: "arrowclosed",
      width: 18,
      height: 18,
    },
    selectable: true,
    data: {
      edge,
      connectorStyle: toggles.connectorStyle,
      primaryLabel: edgePrimaryLabel(edge, toggles),
      secondaryLabel: edgeSecondaryLabel(edge, toggles),
    },
  }));
}
