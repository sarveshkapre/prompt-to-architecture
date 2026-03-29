import { zodTextFormat } from "openai/helpers/zod";
import { z } from "zod";

import {
  FIXTURE_SPECS,
  enterpriseAiAgentPlatformSpec,
  enterpriseAiSupportSpec,
  ragChatbotSpec,
  saasAwsSpec,
} from "@/examples/specs/library";
import { analyzeArchitectureSpec } from "@/features/architecture/validate";
import {
  architectureSpecSchema,
  type ArchitectureSpec,
  diagramTypeSchema,
  directionSchema,
} from "@/schema/architecture";
import { getArchitectureModel, getOpenAIClient } from "@/server/ai/client";
import {
  buildCritiqueInput,
  buildCritiqueInstructions,
  buildGenerationInput,
  buildGenerationInstructions,
  buildRepairInput,
  buildRepairInstructions,
} from "@/server/prompts/architecture";
import type {
  ArchitectureIssue,
  ArchitectureValidationResult,
  DiagramDirection,
  DiagramType,
} from "@/types/architecture";

const critiqueSchema = z.object({
  shouldRepair: z.boolean(),
  confidence: z.number().min(0).max(1),
  issues: z.array(
    z.object({
      severity: z.enum(["info", "warning", "critical"]),
      message: z.string().min(1).max(300),
      relatedIds: z.array(z.string()).default([]),
    }),
  ),
});

export const generateArchitectureRequestSchema = z.object({
  prompt: z.string().trim().min(4).max(5000),
  diagramType: diagramTypeSchema.optional(),
  direction: directionSchema.optional(),
  existingSpec: architectureSpecSchema.optional(),
});

export interface ArchitectureGenerationResult {
  spec: ArchitectureSpec;
  analysis: ArchitectureValidationResult;
  critique: z.infer<typeof critiqueSchema> | null;
  source: "openai" | "fixture";
  repaired: boolean;
  model: string;
  demoMode: boolean;
}

function validationMessages(issues: ArchitectureIssue[]) {
  return issues.map((item) => `${item.code}: ${item.message}`);
}

function cloneFixture(spec: ArchitectureSpec): ArchitectureSpec {
  return JSON.parse(JSON.stringify(spec)) as ArchitectureSpec;
}

function pickFixture(prompt: string) {
  const normalized = prompt.toLowerCase();

  if (
    normalized.includes("agent platform") ||
    normalized.includes("developer productivity") ||
    normalized.includes("mcp gateway") ||
    normalized.includes("tool gateway") ||
    normalized.includes("approval-service") ||
    normalized.includes("google drive") ||
    normalized.includes("notion") ||
    normalized.includes("github")
  ) {
    return cloneFixture(enterpriseAiAgentPlatformSpec);
  }

  if (
    normalized.includes("customer support") ||
    normalized.includes("workflow automation") ||
    normalized.includes("intercom") ||
    normalized.includes("zendesk") ||
    normalized.includes("agent dashboard") ||
    normalized.includes("salesforce") ||
    normalized.includes("whatsapp")
  ) {
    return cloneFixture(enterpriseAiSupportSpec);
  }

  if (normalized.includes("rag") || normalized.includes("vector") || normalized.includes("embedding")) {
    return cloneFixture(ragChatbotSpec);
  }

  if (normalized.includes("stripe") || normalized.includes("eks") || normalized.includes("cloudflare")) {
    return cloneFixture(saasAwsSpec);
  }

  return cloneFixture(FIXTURE_SPECS["saas-aws"]);
}

function addDemoWarning(spec: ArchitectureSpec, message: string) {
  return {
    ...spec,
    warnings: [
      ...spec.warnings,
      {
        id: "warning-demo-mode",
        message,
        severity: "warning" as const,
        source: "validator" as const,
        relatedIds: [],
      },
    ],
  };
}

async function generateWithOpenAI(args: {
  prompt: string;
  diagramType?: DiagramType;
  direction?: DiagramDirection;
  existingSpec?: ArchitectureSpec;
}) {
  const client = getOpenAIClient();
  if (!client) {
    return null;
  }

  const model = getArchitectureModel();
  const generation = await client.responses.parse({
    model,
    store: false,
    reasoning: { effort: "medium" },
    temperature: 0.2,
    instructions: buildGenerationInstructions({
      diagramType: args.diagramType,
      direction: args.direction,
    }),
    input: buildGenerationInput(args.prompt),
    text: {
      format: zodTextFormat(architectureSpecSchema, "architecture_spec"),
    },
  });

  if (!generation.output_parsed) {
    throw new Error("Model did not return a parsed architecture spec.");
  }

  const initialAnalysis = analyzeArchitectureSpec(generation.output_parsed, {
    generatedAt: new Date().toISOString(),
    model,
  });

  const critique = await client.responses.parse({
    model,
    store: false,
    reasoning: { effort: "low" },
    temperature: 0.1,
    instructions: buildCritiqueInstructions(),
    input: buildCritiqueInput({
      prompt: args.prompt,
      spec: initialAnalysis.spec,
      validation: {
        errors: validationMessages(initialAnalysis.errors),
        warnings: validationMessages(initialAnalysis.warnings),
      },
    }),
    text: {
      format: zodTextFormat(critiqueSchema, "architecture_critique"),
    },
  });

  const critiqueParsed = critique.output_parsed ?? null;
  const mustRepair =
    initialAnalysis.errors.length > 0 ||
    critiqueParsed?.shouldRepair ||
    critiqueParsed?.issues.some((item) => item.severity === "critical");

  if (!mustRepair) {
    return {
      spec: initialAnalysis.spec,
      analysis: initialAnalysis,
      critique: critiqueParsed,
      source: "openai" as const,
      repaired: false,
      model,
      demoMode: false,
    };
  }

  const repair = await client.responses.parse({
    model,
    store: false,
    reasoning: { effort: "medium" },
    temperature: 0.1,
    instructions: buildRepairInstructions(),
    input: buildRepairInput({
      prompt: args.prompt,
      spec: initialAnalysis.spec,
      critiqueIssues: critiqueParsed?.issues ?? [],
      validation: {
        errors: validationMessages(initialAnalysis.errors),
        warnings: validationMessages(initialAnalysis.warnings),
      },
    }),
    text: {
      format: zodTextFormat(architectureSpecSchema, "architecture_spec_repair"),
    },
  });

  if (!repair.output_parsed) {
    return {
      spec: initialAnalysis.spec,
      analysis: initialAnalysis,
      critique: critiqueParsed,
      source: "openai" as const,
      repaired: false,
      model,
      demoMode: false,
    };
  }

  const repairedAnalysis = analyzeArchitectureSpec(repair.output_parsed, {
    generatedAt: new Date().toISOString(),
    model,
  });

  const improved =
    repairedAnalysis.errors.length < initialAnalysis.errors.length ||
    (repairedAnalysis.errors.length === initialAnalysis.errors.length &&
      repairedAnalysis.warnings.length <= initialAnalysis.warnings.length);

  return {
    spec: improved ? repairedAnalysis.spec : initialAnalysis.spec,
    analysis: improved ? repairedAnalysis : initialAnalysis,
    critique: critiqueParsed,
    source: "openai" as const,
    repaired: improved,
    model,
    demoMode: false,
  };
}

export async function generateArchitectureFromPrompt(
  input: z.infer<typeof generateArchitectureRequestSchema>,
): Promise<ArchitectureGenerationResult> {
  const request = generateArchitectureRequestSchema.parse(input);

  try {
    const result = await generateWithOpenAI(request);
    if (result) {
      return result;
    }
  } catch (error) {
    console.error("OpenAI generation failed, falling back to fixture mode.", error);
  }

  const fixture = pickFixture(request.prompt);
  const analyzed = analyzeArchitectureSpec(
    addDemoWarning(
      fixture,
      "Live generation is unavailable. This diagram was loaded from a local fixture. Add OPENAI_API_KEY to enable prompt-to-spec generation.",
    ),
    {
      generatedAt: new Date().toISOString(),
      model: "fixture",
    },
  );

  return {
    spec: analyzed.spec,
    analysis: analyzed,
    critique: null,
    source: "fixture",
    repaired: false,
    model: "fixture",
    demoMode: true,
  };
}
