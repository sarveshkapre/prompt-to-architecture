import {
  ARCHITECTURE_SCHEMA_VERSION,
  architectureSpecSchema,
} from "@/schema/architecture";
import type { ArchitectureNote } from "@/schema/architecture";
import {
  DEFAULT_ICON_BY_TYPE,
  DEFAULT_NODE_STYLE_BY_TYPE,
  DEFAULT_PORTS,
  DEFAULT_ZONE_BY_TYPE,
  KNOWN_ICON_ALIASES,
  type IconKey,
} from "@/features/architecture/catalog";
import { dedupe, titleToShortLabel } from "@/lib/utils";
import type {
  ArchitectureEdge,
  ArchitectureGroup,
  ArchitectureNode,
  ArchitecturePort,
  ArchitectureSpec,
  ArchitectureZone,
  DiagramDirection,
} from "@/types/architecture";

export interface NormalizeArchitectureOptions {
  generatedAt?: string;
  model?: string;
}

const DEFAULT_ZONE_LABELS: Record<ArchitectureZone["type"], string> = {
  internet: "Internet",
  edge: "Edge",
  public: "Public Zone",
  private: "Private Zone",
  data: "Data Tier",
  management: "Management",
  security: "Security",
  observability: "Observability",
  external: "External Services",
};

const OBSERVABILITY_CATEGORIES = new Set(["observability", "security", "control"]);
const DATA_NODE_TYPES = new Set(["database", "cache", "queue", "storage"]);
const EXTERNAL_NODE_TYPES = new Set(["external-api", "ai"]);

function createZoneFromType(type: ArchitectureZone["type"], order: number): ArchitectureZone {
  return {
    id: `zone-${type}`,
    label: DEFAULT_ZONE_LABELS[type],
    type,
    order,
  };
}

function getOrCreateZoneId(
  zones: ArchitectureZone[],
  type: ArchitectureZone["type"],
): string {
  const existing = zones.find((zone) => zone.type === type);
  if (existing) {
    return existing.id;
  }

  const created = createZoneFromType(type, zones.length);
  zones.push(created);
  return created.id;
}

function inferIconFromAliases(value: string): IconKey | undefined {
  const normalized = value.trim().toLowerCase();
  return KNOWN_ICON_ALIASES[normalized];
}

function resolveIconKey(node: ArchitectureNode): IconKey {
  if (node.iconKey) {
    return node.iconKey as IconKey;
  }

  const labelMatches = [
    node.label,
    node.shortLabel,
    node.subtype,
    node.vendor,
    `${node.vendor ?? ""} ${node.label}`.trim(),
    `${node.vendor ?? ""} ${node.subtype ?? ""}`.trim(),
  ].filter(Boolean) as string[];

  for (const candidate of labelMatches) {
    const directMatch = inferIconFromAliases(candidate);
    if (directMatch) {
      return directMatch;
    }
  }

  const vendor = node.vendor?.toLowerCase();
  const label = `${node.label} ${node.shortLabel ?? ""} ${node.subtype ?? ""}`.toLowerCase();

  if (vendor === "aws" && label.includes("alb")) {
    return "aws.alb";
  }
  if (vendor === "aws" && label.includes("api gateway")) {
    return "aws.api-gateway";
  }
  if (vendor === "aws" && label.includes("lambda")) {
    return "aws.lambda";
  }
  if (vendor === "aws" && label.includes("eks")) {
    return "aws.eks";
  }
  if (vendor === "aws" && label.includes("eventbridge")) {
    return "aws.eventbridge";
  }
  if (vendor === "aws" && label.includes("sqs")) {
    return "aws.sqs";
  }
  if (vendor === "aws" && label.includes("nat gateway")) {
    return "aws.nat-gateway";
  }
  if (vendor === "aws" && label.includes("secrets")) {
    return "aws.secrets-manager";
  }
  if (vendor === "aws" && label.includes("kms")) {
    return "aws.kms";
  }
  if (vendor === "aws" && label.includes("cloudwatch")) {
    return "aws.cloudwatch";
  }
  if (vendor === "aws" && label.includes("cloudtrail")) {
    return "aws.cloudtrail";
  }
  if (vendor === "aws" && label.includes("waf")) {
    return "aws.waf";
  }
  if (vendor === "aws" && label.includes("shield")) {
    return "aws.shield";
  }
  if (vendor === "aws" && label.includes("vpc")) {
    return "aws.vpc";
  }
  if (vendor === "aws" && (label.includes("rds") || label.includes("postgres"))) {
    return "aws.rds.postgres";
  }
  if (vendor === "aws" && label.includes("s3")) {
    return "aws.s3";
  }
  if (vendor?.includes("vercel") || label.includes("vercel")) {
    return "vercel";
  }
  if (vendor?.includes("palo") || label.includes("palo alto")) {
    return "paloalto.firewall";
  }
  if (vendor?.includes("openai")) {
    return "openai";
  }
  if (vendor?.includes("stripe")) {
    return "stripe";
  }
  if (vendor?.includes("datadog")) {
    return "datadog";
  }
  if (vendor?.includes("cloudflare")) {
    return "cloudflare";
  }
  if (vendor?.includes("slack") || label.includes("slack")) {
    return "slack";
  }
  if (vendor?.includes("salesforce") || label.includes("salesforce")) {
    return "salesforce";
  }
  if (vendor?.includes("github") || label.includes("github")) {
    return "github";
  }
  if (
    vendor?.includes("google drive") ||
    vendor?.includes("drive") ||
    label.includes("google drive")
  ) {
    return "google-drive";
  }
  if (
    vendor?.includes("google calendar") ||
    vendor?.includes("calendar provider") ||
    vendor?.includes("calendar") ||
    label.includes("google calendar") ||
    label.includes("calendar provider")
  ) {
    return "google-calendar";
  }
  if (
    vendor?.includes("gmail") ||
    vendor?.includes("email provider") ||
    label.includes("gmail") ||
    label.includes("email provider")
  ) {
    return "gmail";
  }
  if (vendor?.includes("notion") || label.includes("notion")) {
    return "notion";
  }
  if (vendor?.includes("jira") || label.includes("jira")) {
    return "jira";
  }
  if (vendor?.includes("whatsapp") || label.includes("whatsapp")) {
    return "whatsapp";
  }
  if (vendor?.includes("postgres")) {
    return "postgres";
  }
  if (vendor?.includes("redis")) {
    return "redis";
  }
  if (vendor?.includes("kubernetes")) {
    return "kubernetes";
  }

  return DEFAULT_ICON_BY_TYPE[node.type];
}

function ensurePorts(node: ArchitectureNode): ArchitecturePort[] {
  const existingById = new Map(node.ports.map((port) => [port.id, port]));
  const merged = DEFAULT_PORTS.map((port) => existingById.get(port.id) ?? port);

  return merged.map((port) => ({
    id: port.id,
    side: port.side,
    intent: port.intent,
    label: port.label,
  }));
}

function inferZoneId(node: ArchitectureNode, zones: ArchitectureZone[]) {
  if (node.zoneId) {
    return node.zoneId;
  }

  const zoneType = DEFAULT_ZONE_BY_TYPE[node.type];
  return getOrCreateZoneId(zones, zoneType);
}

function createAssumptionForInferredNode(node: ArchitectureNode): ArchitectureNote {
  return {
    id: `assumption-${node.id}`,
    message: `${node.label} was inferred to complete the topology and should be reviewed.`,
    severity: "warning",
    source: "normalizer",
    relatedIds: [node.id],
  };
}

function pickSourcePort(edge: ArchitectureEdge, node: ArchitectureNode, direction: DiagramDirection) {
  if (edge.sourcePort) {
    return edge.sourcePort;
  }

  if (direction === "TB") {
    return OBSERVABILITY_CATEGORIES.has(edge.category) && node.type === "observability"
      ? "bottom"
      : "bottom";
  }

  if (direction === "BT") {
    return "top";
  }

  if (OBSERVABILITY_CATEGORIES.has(edge.category) && (node.type === "observability" || node.type === "security")) {
    return "bottom";
  }

  if (direction === "RL") {
    return "left";
  }

  return "right";
}

function pickTargetPort(edge: ArchitectureEdge, node: ArchitectureNode, direction: DiagramDirection) {
  if (edge.targetPort) {
    return edge.targetPort;
  }

  if (direction === "TB") {
    return "top";
  }

  if (direction === "BT") {
    return "bottom";
  }

  if (OBSERVABILITY_CATEGORIES.has(edge.category) && (node.type === "observability" || node.type === "security")) {
    return "top";
  }

  if (direction === "RL") {
    return "right";
  }

  return "left";
}

function buildLegend(spec: ArchitectureSpec) {
  const items = new Map<string, ArchitectureSpec["legend"][number]>();

  for (const node of spec.nodes) {
    const key = `node:${node.type}`;
    if (!items.has(key)) {
      items.set(key, {
        id: key.replace(":", "-"),
        kind: "node",
        key: node.type,
        label: node.type.replace(/-/g, " "),
        iconKey: node.iconKey,
      });
    }
  }

  for (const edge of spec.edges) {
    const key = `edge:${edge.category}`;
    if (!items.has(key)) {
      items.set(key, {
        id: key.replace(":", "-"),
        kind: "edge",
        key: edge.category,
        label: edge.category.replace(/-/g, " "),
      });
    }
  }

  return [...items.values()];
}

function normalizeGroups(groups: ArchitectureGroup[], zones: ArchitectureZone[]) {
  return groups.map((group) => ({
    ...group,
    zoneId: group.zoneId
      ? group.zoneId
      : group.type === "trust-boundary"
        ? getOrCreateZoneId(zones, "private")
        : undefined,
  }));
}

export function normalizeArchitectureSpec(
  input: ArchitectureSpec,
  options: NormalizeArchitectureOptions = {},
): ArchitectureSpec {
  const parsed = architectureSpecSchema.parse(input);
  const zones = [...parsed.zones].sort((a, b) => a.order - b.order);

  const groups = normalizeGroups(parsed.groups, zones);
  const assumptions = [...parsed.assumptions];

  const nodes = parsed.nodes.map((node) => {
    const zoneId = inferZoneId(node, zones);
    const normalized: ArchitectureNode = {
      ...node,
      shortLabel: node.shortLabel ?? titleToShortLabel(node.label),
      iconKey: resolveIconKey(node),
      ports: ensurePorts(node),
      styleIntent: node.styleIntent ?? DEFAULT_NODE_STYLE_BY_TYPE[node.type],
      zoneId,
      external:
        node.external ??
        (EXTERNAL_NODE_TYPES.has(node.type) ||
          zones.find((zone) => zone.id === zoneId)?.type === "external"),
      tags: dedupe(node.tags),
    };

    if (node.inferred && !assumptions.some((item) => item.relatedIds.includes(node.id))) {
      assumptions.push(createAssumptionForInferredNode(normalized));
    }

    return normalized;
  });

  const nodeMap = new Map(nodes.map((node) => [node.id, node]));

  const edges = parsed.edges.map((edge) => {
    const sourceNode = nodeMap.get(edge.source);
    const targetNode = nodeMap.get(edge.target);

    return {
      ...edge,
      sourcePort: sourceNode
        ? pickSourcePort(edge, sourceNode, parsed.metadata.direction)
        : edge.sourcePort,
      targetPort: targetNode
        ? pickTargetPort(edge, targetNode, parsed.metadata.direction)
        : edge.targetPort,
      styleIntent:
        edge.styleIntent ??
        (edge.category === "security"
          ? "danger"
          : edge.category === "async"
            ? "warning"
            : edge.category === "observability"
              ? "ghost"
              : "neutral"),
    };
  });

  return {
    ...parsed,
    assumptions,
    warnings: parsed.warnings,
    zones,
    groups,
    nodes,
    edges,
    legend: parsed.legend.length > 0 ? parsed.legend : buildLegend({ ...parsed, zones, groups, nodes, edges, assumptions }),
    audit: {
      generatedAt: options.generatedAt ?? parsed.audit.generatedAt ?? new Date().toISOString(),
      model: options.model ?? parsed.audit.model,
      schemaVersion: ARCHITECTURE_SCHEMA_VERSION,
    },
  };
}

export function parseArchitectureSpec(
  input: unknown,
  options: NormalizeArchitectureOptions = {},
) {
  const parsed = architectureSpecSchema.parse(input);
  return normalizeArchitectureSpec(parsed, options);
}

export function summarizeTopology(spec: ArchitectureSpec) {
  const zoneCount = spec.zones.length;
  const serviceCount = spec.nodes.filter((node) => node.type === "service").length;
  const statefulCount = spec.nodes.filter((node) => DATA_NODE_TYPES.has(node.type)).length;

  return {
    zones: zoneCount,
    services: serviceCount,
    statefulSystems: statefulCount,
    nodes: spec.nodes.length,
    edges: spec.edges.length,
  };
}
