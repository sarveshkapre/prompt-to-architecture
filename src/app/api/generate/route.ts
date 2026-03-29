import { NextResponse } from "next/server";
import { ZodError } from "zod";

import {
  generateArchitectureFromPrompt,
  generateArchitectureRequestSchema,
} from "@/server/pipeline/generate-architecture";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const payload = generateArchitectureRequestSchema.parse(body);
    const result = await generateArchitectureFromPrompt(payload);

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          error: "Invalid request payload.",
          issues: error.issues,
        },
        { status: 400 },
      );
    }

    const message = error instanceof Error ? error.message : "Unexpected error";

    return NextResponse.json(
      {
        error: message,
      },
      { status: 500 },
    );
  }
}
