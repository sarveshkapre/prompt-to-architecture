import { describe, expect, it, vi } from "vitest";

vi.mock("@/server/ai/client", () => ({
  getArchitectureModel: () => "fixture",
  getOpenAIClient: () => null,
}));

import { saasAwsSpec } from "@/examples/specs/library";
import { generateArchitectureFromPrompt } from "@/server/pipeline/generate-architecture";

describe("generateArchitectureFromPrompt", () => {
  it("keeps the selected fixture title when falling back from a different existing spec", async () => {
    const result = await generateArchitectureFromPrompt({
      prompt:
        "Generate a production architecture diagram for a multi-tenant enterprise AI agent platform with GitHub, Google Drive, Notion, approvals, and a tool gateway.",
      existingSpec: saasAwsSpec,
    });

    expect(result.source).toBe("fixture");
    expect(result.demoMode).toBe(true);
    expect(result.spec.metadata.title).toBe("Enterprise AI Agent Platform");
    expect(result.spec.metadata.description).toContain("enterprise agent platform");
  });

  it("keeps the support fixture title aligned with the example library", async () => {
    const result = await generateArchitectureFromPrompt({
      prompt:
        "Generate a production architecture diagram for an enterprise AI customer support and workflow automation SaaS platform with Cloudflare, Vercel, API Gateway, Slack, Jira, Stripe, and OpenAI.",
      existingSpec: saasAwsSpec,
    });

    expect(result.source).toBe("fixture");
    expect(result.demoMode).toBe(true);
    expect(result.spec.metadata.title).toBe("Enterprise AI Support");
    expect(result.spec.metadata.description).toContain("customer support");
  });
});
