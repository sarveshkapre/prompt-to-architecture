import { ARCHITECTURE_SCHEMA_VERSION, architectureSpecSchema } from "@/schema/architecture";
import { computeArchitectureLayout } from "@/features/architecture/layout";
import { normalizeArchitectureSpec } from "@/features/architecture/normalize";
import { saasAwsSpec } from "@/examples/specs/library";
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
});
