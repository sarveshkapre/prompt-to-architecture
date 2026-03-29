import { saasAwsSpec } from "@/examples/specs/library";
import {
  buildDiagramExportBasename,
  buildDiagramExportFilename,
} from "@/features/architecture/export";

describe("architecture export", () => {
  it("derives export filenames from the diagram title", () => {
    expect(buildDiagramExportBasename(saasAwsSpec)).toBe("saas-web-app-on-aws");
    expect(buildDiagramExportFilename(saasAwsSpec, "webp")).toBe("saas-web-app-on-aws.webp");
  });

  it("falls back to a stable filename when the title cannot be slugified", () => {
    expect(
      buildDiagramExportBasename({
        ...saasAwsSpec,
        metadata: {
          ...saasAwsSpec.metadata,
          title: "!!!",
        },
      }),
    ).toBe("architecture-diagram");
  });
});
