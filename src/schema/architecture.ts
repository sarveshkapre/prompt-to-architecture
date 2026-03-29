import { z } from "zod";

export const ARCHITECTURE_SCHEMA_VERSION = "1.0.0";

const idSchema = z
  .string()
  .min(1)
  .max(80)
  .regex(/^[A-Za-z0-9._:-]+$/, "IDs may only contain letters, numbers, '.', '_', ':', and '-'.");

const looseStringSchema = z.string().trim().min(1).max(160);

export const diagramTypeSchema = z.enum([
  "saas-app",
  "cloud-infra",
  "enterprise-network",
  "ai-rag",
  "microservices",
  "data-platform",
  "security",
  "custom",
]);

export const directionSchema = z.enum(["LR", "RL", "TB", "BT"]);

export const portSideSchema = z.enum(["left", "right", "top", "bottom"]);
export const portIntentSchema = z.enum([
  "ingress",
  "egress",
  "bidirectional",
  "observe",
  "control",
  "async",
]);

export const nodeTypeSchema = z.enum([
  "actor",
  "browser",
  "mobile",
  "gateway",
  "service",
  "compute",
  "database",
  "cache",
  "queue",
  "storage",
  "security",
  "observability",
  "network",
  "external-api",
  "ai",
  "vendor",
  "generic",
]);

export const nodeStyleIntentSchema = z.enum([
  "neutral",
  "accent",
  "success",
  "warning",
  "danger",
  "ghost",
  "highlight",
]);

export const groupTypeSchema = z.enum([
  "cluster",
  "subnet",
  "trust-boundary",
  "network",
  "service-group",
  "platform",
  "security-domain",
  "observability-domain",
  "container",
]);

export const zoneTypeSchema = z.enum([
  "internet",
  "edge",
  "public",
  "private",
  "data",
  "management",
  "security",
  "observability",
  "external",
]);

export const edgeDirectionalitySchema = z.enum([
  "unidirectional",
  "bidirectional",
]);

export const edgeCategorySchema = z.enum([
  "sync",
  "async",
  "security",
  "internal",
  "external",
  "observability",
  "control",
  "data",
]);

export const noteSeveritySchema = z.enum(["info", "warning", "critical"]);
export const noteSourceSchema = z.enum([
  "prompt",
  "model",
  "normalizer",
  "validator",
  "repair",
  "user",
]);

export const visualStyleSchema = z
  .object({
    tone: z.enum(["neutral", "brand", "edge", "security", "data", "soft"]).optional(),
    borderStyle: z.enum(["solid", "dashed", "dotted"]).optional(),
    tint: z.string().regex(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/).optional(),
  })
  .strict();

export const architectureNoteSchema = z
  .object({
    id: idSchema,
    title: looseStringSchema.optional(),
    message: z.string().trim().min(1).max(500),
    severity: noteSeveritySchema.default("info"),
    source: noteSourceSchema.default("model"),
    relatedIds: z.array(idSchema).default([]),
  })
  .strict();

export const legendItemSchema = z
  .object({
    id: idSchema,
    kind: z.enum(["node", "edge", "zone", "group"]),
    key: looseStringSchema,
    label: looseStringSchema,
    iconKey: z.string().trim().min(1).max(120).optional(),
    description: z.string().trim().min(1).max(240).optional(),
  })
  .strict();

export const portSchema = z
  .object({
    id: idSchema,
    label: looseStringSchema.optional(),
    side: portSideSchema,
    intent: portIntentSchema.default("bidirectional"),
  })
  .strict();

export const zoneSchema = z
  .object({
    id: idSchema,
    label: looseStringSchema,
    type: zoneTypeSchema,
    order: z.number().int().min(0).max(50),
    description: z.string().trim().min(1).max(240).optional(),
  })
  .strict();

export const groupSchema = z
  .object({
    id: idSchema,
    label: looseStringSchema,
    type: groupTypeSchema,
    parentGroupId: idSchema.optional(),
    visualStyle: visualStyleSchema.optional(),
    zoneId: idSchema.optional(),
    description: z.string().trim().min(1).max(240).optional(),
  })
  .strict();

export const nodeSchema = z
  .object({
    id: idSchema,
    label: looseStringSchema,
    shortLabel: z.string().trim().min(1).max(32).optional(),
    type: nodeTypeSchema,
    subtype: z.string().trim().min(1).max(80).optional(),
    vendor: z.string().trim().min(1).max(40).optional(),
    iconKey: z.string().trim().min(1).max(120).optional(),
    description: z.string().trim().min(1).max(500).optional(),
    zoneId: idSchema.optional(),
    groupId: idSchema.optional(),
    styleIntent: nodeStyleIntentSchema.optional(),
    ports: z.array(portSchema).default([]),
    tags: z.array(looseStringSchema).default([]),
    external: z.boolean().optional(),
    inferred: z.boolean().optional(),
    confidence: z.number().min(0).max(1).optional(),
  })
  .strict();

export const edgeSchema = z
  .object({
    id: idSchema,
    source: idSchema,
    target: idSchema,
    sourcePort: idSchema.optional(),
    targetPort: idSchema.optional(),
    label: z.string().trim().min(1).max(120).optional(),
    protocol: z.string().trim().min(1).max(80).optional(),
    directionality: edgeDirectionalitySchema,
    category: edgeCategorySchema,
    securityNotes: z.array(looseStringSchema).default([]),
    styleIntent: nodeStyleIntentSchema.optional(),
    inferred: z.boolean().optional(),
    confidence: z.number().min(0).max(1).optional(),
  })
  .strict();

export const auditMetadataSchema = z
  .object({
    generatedAt: z.string().datetime(),
    model: z.string().trim().min(1).max(120),
    schemaVersion: z.string().trim().min(1).max(40),
  })
  .strict();

export const architectureMetadataSchema = z
  .object({
    title: looseStringSchema,
    subtitle: z.string().trim().min(1).max(180).optional(),
    description: z.string().trim().min(1).max(500).optional(),
    diagramType: diagramTypeSchema,
    direction: directionSchema,
  })
  .strict();

export const architectureSpecSchema = z
  .object({
    metadata: architectureMetadataSchema,
    assumptions: z.array(architectureNoteSchema).default([]),
    warnings: z.array(architectureNoteSchema).default([]),
    zones: z.array(zoneSchema).default([]),
    groups: z.array(groupSchema).default([]),
    nodes: z.array(nodeSchema).min(1),
    edges: z.array(edgeSchema).default([]),
    legend: z.array(legendItemSchema).default([]),
    audit: auditMetadataSchema,
  })
  .strict();

export type ArchitectureSpec = z.infer<typeof architectureSpecSchema>;
export type ArchitectureMetadata = z.infer<typeof architectureMetadataSchema>;
export type ArchitectureNode = z.infer<typeof nodeSchema>;
export type ArchitectureEdge = z.infer<typeof edgeSchema>;
export type ArchitectureGroup = z.infer<typeof groupSchema>;
export type ArchitectureZone = z.infer<typeof zoneSchema>;
export type ArchitecturePort = z.infer<typeof portSchema>;
export type ArchitectureNote = z.infer<typeof architectureNoteSchema>;
export type ArchitectureLegendItem = z.infer<typeof legendItemSchema>;
export type DiagramType = z.infer<typeof diagramTypeSchema>;
export type DiagramDirection = z.infer<typeof directionSchema>;
export type PortSide = z.infer<typeof portSideSchema>;
export type PortIntent = z.infer<typeof portIntentSchema>;
export type NodeType = z.infer<typeof nodeTypeSchema>;
export type GroupType = z.infer<typeof groupTypeSchema>;
export type ZoneType = z.infer<typeof zoneTypeSchema>;
export type EdgeCategory = z.infer<typeof edgeCategorySchema>;
