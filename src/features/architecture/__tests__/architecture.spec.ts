import { ARCHITECTURE_SCHEMA_VERSION, architectureSpecSchema } from "@/schema/architecture";
import { computeArchitectureLayout } from "@/features/architecture/layout";
import { normalizeArchitectureSpec } from "@/features/architecture/normalize";
import {
  enterpriseAiAgentPlatformSpec,
  enterpriseAiSupportSpec,
  saasAwsSpec,
} from "@/examples/specs/library";
import { validateArchitectureSpec } from "@/features/architecture/validate";

describe("architecture normalization", () => {
  it("adds deterministic ports and inferred icon keys", () => {
    const normalized = normalizeArchitectureSpec({
      ...saasAwsSpec,
      nodes: [
        {
          id: "postgres-db",
          label: "PostgreSQL",
          type: "database",
          zoneId: "zone-data",
          ports: [],
          tags: [],
        },
      ],
      edges: [],
    });

    const node = normalized.nodes[0];

    expect(node.shortLabel).toBe("PostgreSQL");
    expect(node.iconKey).toBe("postgres");
    expect(node.ports.map((port) => port.id)).toEqual(["left", "right", "top", "bottom"]);
    expect(normalized.audit.schemaVersion).toBe(ARCHITECTURE_SCHEMA_VERSION);
  });

  it("creates assumption notes for inferred nodes", () => {
    const normalized = normalizeArchitectureSpec({
      ...saasAwsSpec,
      assumptions: [],
      nodes: [
        {
          id: "openai-api",
          label: "OpenAI API",
          type: "ai",
          zoneId: "zone-external",
          inferred: true,
          ports: [],
          tags: [],
        },
      ],
      edges: [],
    });

    expect(normalized.assumptions).toHaveLength(1);
    expect(normalized.assumptions[0]?.relatedIds).toContain("openai-api");
  });

  it("resolves official AWS service icons from vendor and label hints", () => {
    const normalized = normalizeArchitectureSpec({
      ...saasAwsSpec,
      nodes: [
        {
          id: "api-entry",
          label: "Amazon API Gateway",
          type: "gateway",
          vendor: "aws",
          zoneId: "zone-public",
          ports: [],
          tags: [],
        },
      ],
      edges: [],
    });

    expect(normalized.nodes[0]?.iconKey).toBe("aws.api-gateway");
  });

  it("resolves official enterprise connector icons from vendor hints", () => {
    const normalized = normalizeArchitectureSpec({
      ...saasAwsSpec,
      nodes: [
        {
          id: "github-connector",
          label: "GitHub",
          type: "external-api",
          vendor: "github",
          zoneId: "zone-external",
          external: true,
          ports: [],
          tags: [],
        },
        {
          id: "calendar-connector",
          label: "Google Calendar",
          type: "external-api",
          vendor: "google calendar",
          zoneId: "zone-external",
          external: true,
          ports: [],
          tags: [],
        },
      ],
      edges: [],
    });

    expect(normalized.nodes[0]?.iconKey).toBe("github");
    expect(normalized.nodes[1]?.iconKey).toBe("google-calendar");
  });
});

describe("architecture validation", () => {
  it("warns when a database is placed in a public zone and exposed from the internet", () => {
    const result = validateArchitectureSpec(
      normalizeArchitectureSpec({
        ...saasAwsSpec,
        zones: [
          { id: "zone-internet", label: "Internet", type: "internet", order: 0 },
          { id: "zone-public", label: "Public", type: "public", order: 1 },
        ],
        groups: [],
        nodes: [
          {
            id: "browser",
            label: "Browser",
            type: "browser",
            zoneId: "zone-internet",
            ports: [],
            tags: [],
          },
          {
            id: "db",
            label: "Orders Postgres",
            type: "database",
            zoneId: "zone-public",
            ports: [],
            tags: [],
          },
        ],
        edges: [
          {
            id: "browser-db",
            source: "browser",
            target: "db",
            directionality: "unidirectional",
            category: "external",
            securityNotes: [],
          },
        ],
      }),
    );

    expect(result.errors).toHaveLength(0);
    expect(result.warnings.some((warning) => warning.code === "stateful-in-public-zone")).toBe(true);
    expect(result.warnings.some((warning) => warning.code === "database-exposed-to-internet")).toBe(true);
    expect(result.warnings.some((warning) => warning.code === "cross-zone-without-protocol")).toBe(true);
  });

  it("keeps fixture specs schema-valid after normalization", () => {
    const normalized = normalizeArchitectureSpec(saasAwsSpec);
    expect(() => architectureSpecSchema.parse(normalized)).not.toThrow();
  });

  it("keeps the enterprise AI support fixture schema-valid after normalization", () => {
    const normalized = normalizeArchitectureSpec(enterpriseAiSupportSpec);
    expect(() => architectureSpecSchema.parse(normalized)).not.toThrow();
  });

  it("keeps the enterprise AI agent platform fixture schema-valid after normalization", () => {
    const normalized = normalizeArchitectureSpec(enterpriseAiAgentPlatformSpec);
    expect(() => architectureSpecSchema.parse(normalized)).not.toThrow();
  });
});

describe("architecture layout", () => {
  it("lays out the raw fixture spec without requiring callers to pre-normalize it", async () => {
    const result = await computeArchitectureLayout(saasAwsSpec, {
      direction: saasAwsSpec.metadata.direction,
      connectorStyle: "orthogonal",
      snapToGrid: true,
    });

    expect(Object.keys(result.boxes)).toHaveLength(saasAwsSpec.nodes.length);
    expect(result.diagnostics.some((item) => item.includes("ELK layout failed"))).toBe(false);
  });

  it("drops invalid edges from the ELK pass instead of crashing the layout", async () => {
    const result = await computeArchitectureLayout(
      {
        ...saasAwsSpec,
        edges: [
          ...saasAwsSpec.edges,
          {
            id: "broken-edge",
            source: "missing-node",
            target: "postgres",
            directionality: "unidirectional",
            category: "data",
            securityNotes: [],
          },
        ],
      },
      {
        direction: saasAwsSpec.metadata.direction,
        connectorStyle: "orthogonal",
        snapToGrid: true,
      },
    );

    expect(result.diagnostics).toContain(
      'Skipped edge "broken-edge" during layout because one endpoint is missing.',
    );
    expect(result.boxes.postgres).toBeDefined();
  });

  it("lays out the enterprise AI support fixture with all official-icon nodes intact", async () => {
    const result = await computeArchitectureLayout(enterpriseAiSupportSpec, {
      direction: enterpriseAiSupportSpec.metadata.direction,
      connectorStyle: "orthogonal",
      snapToGrid: true,
    });

    expect(Object.keys(result.boxes)).toHaveLength(enterpriseAiSupportSpec.nodes.length);
    expect(result.boxes["openai-api"]).toBeDefined();
    expect(result.boxes["paloalto-egress"]).toBeDefined();
  });

  it("lays out the enterprise AI agent platform fixture with connector-heavy topology intact", async () => {
    const result = await computeArchitectureLayout(enterpriseAiAgentPlatformSpec, {
      direction: enterpriseAiAgentPlatformSpec.metadata.direction,
      connectorStyle: "orthogonal",
      snapToGrid: true,
    });

    expect(Object.keys(result.boxes)).toHaveLength(enterpriseAiAgentPlatformSpec.nodes.length);
    expect(result.boxes["mcp-gateway"]).toBeDefined();
    expect(result.boxes["github"]).toBeDefined();
    expect(result.boxes["google-drive"]).toBeDefined();
  });
});
