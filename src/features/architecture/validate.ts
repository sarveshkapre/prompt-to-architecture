import type {
  ArchitectureIssue,
  ArchitectureNode,
  ArchitectureSpec,
  ArchitectureValidationResult,
} from "@/types/architecture";
import { normalizeArchitectureSpec, type NormalizeArchitectureOptions } from "@/features/architecture/normalize";

const DATA_NODE_TYPES = new Set(["database", "cache", "queue", "storage"]);
const EXTERNAL_NODE_TYPES = new Set(["external-api", "ai"]);

function issue(
  level: ArchitectureIssue["level"],
  code: string,
  message: string,
  relatedIds: string[] = [],
): ArchitectureIssue {
  return {
    id: `${level}-${code}-${relatedIds.join("-") || "global"}`,
    level,
    code,
    message,
    relatedIds,
  };
}

function getNodePortIds(node: ArchitectureNode) {
  return new Set(node.ports.map((port) => port.id));
}

export function validateArchitectureSpec(spec: ArchitectureSpec): ArchitectureValidationResult {
  const errors: ArchitectureIssue[] = [];
  const warnings: ArchitectureIssue[] = [];

  const nodeIds = new Set<string>();
  const edgeIds = new Set<string>();
  const zoneIds = new Set(spec.zones.map((zone) => zone.id));
  const groupIds = new Set<string>();
  const nodeMap = new Map(spec.nodes.map((node) => [node.id, node]));
  const zoneMap = new Map(spec.zones.map((zone) => [zone.id, zone]));
  const duplicateEdgePaths = new Set<string>();

  for (const node of spec.nodes) {
    if (nodeIds.has(node.id)) {
      errors.push(issue("error", "duplicate-node-id", `Duplicate node id "${node.id}".`, [node.id]));
    }
    nodeIds.add(node.id);

    if (node.zoneId && !zoneIds.has(node.zoneId)) {
      errors.push(issue("error", "unknown-zone", `Node "${node.label}" references missing zone "${node.zoneId}".`, [node.id, node.zoneId]));
    }

    if (node.groupId && !spec.groups.some((group) => group.id === node.groupId)) {
      errors.push(issue("error", "unknown-group", `Node "${node.label}" references missing group "${node.groupId}".`, [node.id, node.groupId]));
    }

    if (
      DATA_NODE_TYPES.has(node.type) &&
      node.zoneId &&
      ["internet", "edge", "public"].includes(zoneMap.get(node.zoneId)?.type ?? "")
    ) {
      warnings.push(issue("warning", "stateful-in-public-zone", `${node.label} is a stateful component placed in a public-facing zone.`, [node.id, node.zoneId]));
    }

    if (
      EXTERNAL_NODE_TYPES.has(node.type) &&
      node.zoneId &&
      zoneMap.get(node.zoneId)?.type !== "external"
    ) {
      warnings.push(issue("warning", "external-not-external-zone", `${node.label} looks external but is not placed in an external zone.`, [node.id, node.zoneId]));
    }

    if (node.inferred && !spec.assumptions.some((item) => item.relatedIds.includes(node.id))) {
      warnings.push(issue("warning", "missing-assumption", `${node.label} is inferred but has no matching assumption note.`, [node.id]));
    }
  }

  for (const group of spec.groups) {
    if (groupIds.has(group.id)) {
      errors.push(issue("error", "duplicate-group-id", `Duplicate group id "${group.id}".`, [group.id]));
    }
    groupIds.add(group.id);

    if (group.parentGroupId && !spec.groups.some((candidate) => candidate.id === group.parentGroupId)) {
      errors.push(issue("error", "unknown-parent-group", `Group "${group.label}" references missing parent "${group.parentGroupId}".`, [group.id, group.parentGroupId]));
    }

    if (group.zoneId && !zoneIds.has(group.zoneId)) {
      errors.push(issue("error", "unknown-group-zone", `Group "${group.label}" references missing zone "${group.zoneId}".`, [group.id, group.zoneId]));
    }
  }

  for (const edge of spec.edges) {
    if (edgeIds.has(edge.id)) {
      errors.push(issue("error", "duplicate-edge-id", `Duplicate edge id "${edge.id}".`, [edge.id]));
    }
    edgeIds.add(edge.id);

    const source = nodeMap.get(edge.source);
    const target = nodeMap.get(edge.target);

    if (!source) {
      errors.push(issue("error", "missing-edge-source", `Edge "${edge.id}" references missing source "${edge.source}".`, [edge.id, edge.source]));
      continue;
    }

    if (!target) {
      errors.push(issue("error", "missing-edge-target", `Edge "${edge.id}" references missing target "${edge.target}".`, [edge.id, edge.target]));
      continue;
    }

    if (edge.source === edge.target && !["control", "observability"].includes(edge.category)) {
      errors.push(issue("error", "invalid-self-loop", `Edge "${edge.id}" is a self-loop without an intentional control/observability category.`, [edge.id, edge.source]));
    }

    const sourcePorts = getNodePortIds(source);
    const targetPorts = getNodePortIds(target);

    if (edge.sourcePort && !sourcePorts.has(edge.sourcePort)) {
      errors.push(issue("error", "missing-source-port", `Edge "${edge.id}" references missing source port "${edge.sourcePort}".`, [edge.id, source.id, edge.sourcePort]));
    }

    if (edge.targetPort && !targetPorts.has(edge.targetPort)) {
      errors.push(issue("error", "missing-target-port", `Edge "${edge.id}" references missing target port "${edge.targetPort}".`, [edge.id, target.id, edge.targetPort]));
    }

    if (source.zoneId !== target.zoneId && !edge.protocol) {
      warnings.push(issue("warning", "cross-zone-without-protocol", `Cross-zone edge "${edge.id}" is missing a protocol label.`, [edge.id, source.id, target.id]));
    }

    if (
      (zoneMap.get(source.zoneId ?? "")?.type === "internet" ||
        zoneMap.get(source.zoneId ?? "")?.type === "edge") &&
      target.type === "database"
    ) {
      warnings.push(issue("warning", "database-exposed-to-internet", `${target.label} appears reachable from an internet-facing zone.`, [edge.id, source.id, target.id]));
    }

    const signature = `${edge.source}->${edge.target}:${edge.label ?? ""}:${edge.protocol ?? ""}`;
    if (duplicateEdgePaths.has(signature)) {
      warnings.push(issue("warning", "duplicate-edge-path", `Multiple edges share the same topology between ${source.label} and ${target.label}.`, [edge.id, source.id, target.id]));
    }
    duplicateEdgePaths.add(signature);
  }

  return { spec, errors, warnings };
}

export function analyzeArchitectureSpec(
  input: ArchitectureSpec,
  options: NormalizeArchitectureOptions = {},
) {
  const normalized = normalizeArchitectureSpec(input, options);
  return validateArchitectureSpec(normalized);
}
