import type {
  ArchitectureNode,
  DiagramType,
  NodeType,
  PortIntent,
  PortSide,
  ZoneType,
} from "@/types/architecture";

export const ICON_KEYS = [
  "user",
  "browser",
  "mobile",
  "server",
  "database",
  "cache",
  "queue",
  "storage",
  "gateway",
  "firewall",
  "observability",
  "openai",
  "stripe",
  "datadog",
  "cloudflare",
  "kubernetes",
  "kafka",
  "postgres",
  "redis",
  "vpc",
  "trust-boundary",
  "aws.alb",
  "aws.eks",
  "aws.rds.postgres",
  "aws.s3",
  "azure",
  "gcp",
  "paloalto.firewall",
  "external-api",
] as const;

export type IconKey = (typeof ICON_KEYS)[number];

export interface DefaultPortTemplate {
  id: string;
  side: PortSide;
  intent: PortIntent;
  label?: string;
}

export const DEFAULT_PORTS: DefaultPortTemplate[] = [
  { id: "left", side: "left", intent: "ingress", label: "Ingress" },
  { id: "right", side: "right", intent: "egress", label: "Egress" },
  { id: "top", side: "top", intent: "observe", label: "Aux" },
  { id: "bottom", side: "bottom", intent: "control", label: "Control" },
];

export const DEFAULT_NODE_STYLE_BY_TYPE: Record<NodeType, ArchitectureNode["styleIntent"]> = {
  actor: "neutral",
  browser: "neutral",
  mobile: "neutral",
  gateway: "accent",
  service: "accent",
  compute: "accent",
  database: "success",
  cache: "success",
  queue: "warning",
  storage: "success",
  security: "danger",
  observability: "ghost",
  network: "ghost",
  "external-api": "warning",
  ai: "accent",
  vendor: "neutral",
  generic: "neutral",
};

export const DEFAULT_ZONE_BY_TYPE: Record<NodeType, ZoneType> = {
  actor: "internet",
  browser: "internet",
  mobile: "internet",
  gateway: "edge",
  service: "private",
  compute: "private",
  database: "data",
  cache: "data",
  queue: "data",
  storage: "data",
  security: "security",
  observability: "observability",
  network: "private",
  "external-api": "external",
  ai: "external",
  vendor: "external",
  generic: "private",
};

export const DEFAULT_ICON_BY_TYPE: Record<NodeType, IconKey> = {
  actor: "user",
  browser: "browser",
  mobile: "mobile",
  gateway: "gateway",
  service: "server",
  compute: "server",
  database: "database",
  cache: "cache",
  queue: "queue",
  storage: "storage",
  security: "firewall",
  observability: "observability",
  network: "vpc",
  "external-api": "external-api",
  ai: "openai",
  vendor: "server",
  generic: "server",
};

export const KNOWN_ICON_ALIASES: Record<string, IconKey> = {
  alb: "aws.alb",
  "api gateway": "gateway",
  browser: "browser",
  cache: "cache",
  chatgpt: "openai",
  cloudflare: "cloudflare",
  datadog: "datadog",
  eks: "aws.eks",
  kafka: "kafka",
  kubernetes: "kubernetes",
  "load balancer": "gateway",
  "mobile app": "mobile",
  openai: "openai",
  postgres: "postgres",
  postgresql: "postgres",
  "palo alto": "paloalto.firewall",
  redis: "redis",
  s3: "aws.s3",
  stripe: "stripe",
  "trust boundary": "trust-boundary",
  user: "user",
  vpc: "vpc",
  waf: "firewall",
};

export const DIAGRAM_TYPE_LABELS: Record<DiagramType, string> = {
  "saas-app": "SaaS App",
  "cloud-infra": "Cloud Infrastructure",
  "enterprise-network": "Enterprise Network",
  "ai-rag": "AI / RAG",
  microservices: "Microservices",
  "data-platform": "Data Platform",
  security: "Security",
  custom: "Custom",
};
