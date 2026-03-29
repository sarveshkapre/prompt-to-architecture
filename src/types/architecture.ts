export type {
  ArchitectureEdge,
  ArchitectureGroup,
  ArchitectureLegendItem,
  ArchitectureMetadata,
  ArchitectureNode,
  ArchitectureNote,
  ArchitecturePort,
  ArchitectureSpec,
  ArchitectureZone,
  DiagramDirection,
  DiagramType,
  EdgeCategory,
  GroupType,
  NodeType,
  PortIntent,
  PortSide,
  ZoneType,
} from "@/schema/architecture";

export type ArchitectureIssueLevel = "error" | "warning";

export interface ArchitectureIssue {
  id: string;
  level: ArchitectureIssueLevel;
  code: string;
  message: string;
  relatedIds: string[];
}

export interface ArchitectureValidationResult {
  spec: import("@/schema/architecture").ArchitectureSpec;
  errors: ArchitectureIssue[];
  warnings: ArchitectureIssue[];
}
