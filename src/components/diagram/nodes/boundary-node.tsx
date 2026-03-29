"use client";

import { motion } from "framer-motion";
import type { NodeProps } from "@xyflow/react";
import { Braces, Layers3 } from "lucide-react";

import type { ArchitectureFlowNode } from "@/features/architecture/render";
import { cn } from "@/lib/utils";

export function BoundaryNode({ data, selected }: NodeProps<ArchitectureFlowNode>) {
  const title =
    data.zone?.label ??
    data.group?.label ??
    "Boundary";
  const kind = data.kind === "zone" ? "Zone" : "Boundary";

  return (
    <motion.div
      layout
      className={cn(
        "relative h-full w-full rounded-[32px] border border-dashed border-[var(--boundary-border)] bg-[var(--boundary-bg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]",
        selected && "ring-2 ring-[var(--accent-soft)] ring-offset-2 ring-offset-[var(--canvas-bg)]",
      )}
    >
      <div className="absolute inset-x-4 top-3 flex items-center gap-2 rounded-full bg-[var(--panel-bg)]/88 px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--text-soft)] backdrop-blur">
        {data.kind === "zone" ? <Layers3 className="h-3.5 w-3.5" /> : <Braces className="h-3.5 w-3.5" />}
        <span>{kind}</span>
        <span className="truncate text-[var(--text-strong)]">{title}</span>
      </div>
    </motion.div>
  );
}
