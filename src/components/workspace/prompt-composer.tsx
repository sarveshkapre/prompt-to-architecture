"use client";

import { ChevronUp, PencilLine, Sparkles, Wand2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { EXAMPLE_PROMPTS } from "@/features/architecture/examples";

const QUICK_TOKENS = [
  "AWS",
  "Azure",
  "GCP",
  "Kubernetes",
  "Security",
  "Observability",
  "Private/Public subnets",
  "Async events",
];

export function PromptComposer({
  prompt,
  collapsed,
  generating,
  hasPendingChanges,
  onPromptChange,
  onGenerate,
  onCollapsedChange,
}: {
  prompt: string;
  collapsed: boolean;
  generating: boolean;
  hasPendingChanges: boolean;
  onPromptChange: (value: string) => void;
  onGenerate: () => void;
  onCollapsedChange: (value: boolean) => void;
}) {
  if (collapsed) {
    return (
      <div className="pointer-events-auto flex w-[min(980px,calc(100vw-132px))] items-center gap-3 rounded-[30px] border border-[var(--panel-border)] bg-[var(--panel-bg)]/94 px-4 py-3 shadow-[0_18px_42px_rgba(15,23,42,0.12)] backdrop-blur-lg">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <div className="text-[11px] uppercase tracking-[0.22em] text-[var(--text-muted)]">
              Prompt
            </div>
            <Badge variant="accent">Canvas mode</Badge>
          </div>
          <div className="mt-1 truncate text-sm text-[var(--text-soft)]">
            {prompt.trim() || "Describe your architecture…"}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {hasPendingChanges ? <Badge variant="warning">Draft pending</Badge> : null}
          <Button variant="secondary" size="sm" type="button" onClick={() => onCollapsedChange(false)}>
            <PencilLine className="h-4 w-4" />
            Edit
          </Button>
          <Button onClick={onGenerate} disabled={generating || !prompt.trim()} type="button" size="sm">
            <Sparkles className="h-4 w-4" />
            {generating ? "Generating..." : "Regenerate"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="pointer-events-auto w-[min(840px,calc(100vw-132px))] rounded-[34px] border border-[var(--panel-border)] bg-[var(--panel-bg)]/92 p-4 shadow-[0_20px_48px_rgba(15,23,42,0.14)] backdrop-blur-lg">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <div className="text-xs uppercase tracking-[0.22em] text-[var(--text-muted)]">
            Prompt-to-Architecture
          </div>
          <div className="mt-1 text-sm text-[var(--text-soft)]">
            {hasPendingChanges
              ? "Draft prompt differs from the current diagram. Regenerate to apply it."
              : "Describe topology, trust boundaries, services, ports, and external systems."}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {hasPendingChanges ? <Badge variant="warning">Draft pending</Badge> : null}
          <Badge variant="accent">Semantic spec → deterministic canvas</Badge>
          <Button variant="ghost" size="sm" type="button" onClick={() => onCollapsedChange(true)}>
            <ChevronUp className="h-4 w-4" />
            Collapse
          </Button>
        </div>
      </div>

      <Textarea
        value={prompt}
        onChange={(event) => onPromptChange(event.target.value)}
        placeholder="Generate a production architecture diagram for a SaaS app with Cloudflare, WAF, AWS ALB, EKS in private subnets, Redis, Postgres, S3, Kafka, Stripe, OpenAI, and Datadog. Show TLS, IAM, and public/private boundaries."
        className="min-h-[120px] resize-none border-0 bg-[var(--panel-elevated)] text-[15px] leading-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]"
      />

      <div className="mt-4 flex flex-wrap gap-2">
        {QUICK_TOKENS.map((token) => (
          <button
            key={token}
            className="rounded-full border border-[var(--panel-border)] px-3 py-1.5 text-xs text-[var(--text-soft)] transition hover:bg-[var(--panel-elevated)]"
            onClick={() => onPromptChange(prompt ? `${prompt.trim()} ${token}` : token)}
            type="button"
          >
            {token}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {EXAMPLE_PROMPTS.slice(0, 4).map((example) => (
            <button
              key={example.id}
              type="button"
              className="rounded-full bg-[var(--panel-elevated)] px-3 py-1.5 text-xs text-[var(--text-soft)] transition hover:text-[var(--text-strong)]"
              onClick={() => onPromptChange(example.prompt)}
            >
              {example.title}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" type="button">
            <Wand2 className="h-4 w-4" />
            Refine prompt
          </Button>
          <Button onClick={onGenerate} disabled={generating || !prompt.trim()} type="button">
            <Sparkles className="h-4 w-4" />
            {generating ? "Generating..." : "Generate"}
          </Button>
        </div>
      </div>
    </div>
  );
}
