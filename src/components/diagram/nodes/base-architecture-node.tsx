"use client";

import { motion } from "framer-motion";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Database, Network, Shield, Sparkles } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { ArchitectureIcon } from "@/icons/registry";
import { useArchitectureStore } from "@/features/architecture/store";
import type { ArchitectureFlowNode } from "@/features/architecture/render";
import { cn } from "@/lib/utils";

const toneByType: Record<string, string> = {
  actor: "from-white to-[rgba(255,255,255,0.74)]",
  gateway: "from-[rgba(20,184,166,0.12)] to-[rgba(59,130,246,0.08)]",
  service: "from-[rgba(59,130,246,0.1)] to-[rgba(99,102,241,0.08)]",
  database: "from-[rgba(16,185,129,0.12)] to-[rgba(6,95,70,0.05)]",
  cache: "from-[rgba(251,191,36,0.12)] to-[rgba(245,158,11,0.08)]",
  queue: "from-[rgba(245,158,11,0.12)] to-[rgba(217,119,6,0.06)]",
  security: "from-[rgba(248,113,113,0.14)] to-[rgba(190,24,93,0.06)]",
  observability: "from-[rgba(168,85,247,0.12)] to-[rgba(79,70,229,0.06)]",
  "external-api": "from-[rgba(15,23,42,0.08)] to-[rgba(148,163,184,0.08)]",
  genericVendor: "from-[rgba(15,23,42,0.05)] to-[rgba(148,163,184,0.05)]",
};

function NodeGlyph({ type }: { type: string }) {
  if (type === "database") {
    return <Database className="h-3.5 w-3.5" />;
  }
  if (type === "security") {
    return <Shield className="h-3.5 w-3.5" />;
  }
  if (type === "observability") {
    return <Sparkles className="h-3.5 w-3.5" />;
  }
  return <Network className="h-3.5 w-3.5" />;
}

function LooseHandles() {
  const handles = [
    { id: "left", position: Position.Left },
    { id: "right", position: Position.Right },
    { id: "top", position: Position.Top },
    { id: "bottom", position: Position.Bottom },
  ];

  return (
    <>
      {handles.map((handle) => (
        <Handle
          key={`${handle.id}-target`}
          id={handle.id}
          type="target"
          position={handle.position}
          className="!h-3 !w-3 !border-2 !border-[var(--canvas-bg)] !bg-[var(--accent-strong)] opacity-0 transition group-hover:opacity-100 group-data-[selected=true]:opacity-100"
        />
      ))}
      {handles.map((handle) => (
        <Handle
          key={`${handle.id}-source`}
          id={handle.id}
          type="source"
          position={handle.position}
          className="!h-3 !w-3 !border-2 !border-[var(--canvas-bg)] !bg-[var(--accent-strong)] opacity-0 transition group-hover:opacity-100 group-data-[selected=true]:opacity-100"
        />
      ))}
    </>
  );
}

interface BaseNodeProps extends NodeProps<ArchitectureFlowNode> {
  flavor: keyof typeof toneByType;
}

export function BaseArchitectureNode({ data, selected, flavor }: BaseNodeProps) {
  const node = data.node;
  const updateNode = useArchitectureStore((state) => state.updateNode);
  const [editing, setEditing] = useState(false);
  const [draftLabel, setDraftLabel] = useState(node?.label ?? "");

  if (!node) {
    return null;
  }

  const commitLabel = () => {
    setEditing(false);
    if (draftLabel.trim() && draftLabel.trim() !== node.label) {
      updateNode(node.id, { label: draftLabel.trim() });
    }
  };

  return (
    <motion.div
      layout
      whileHover={{ y: -2 }}
      data-selected={selected}
      className={cn(
        "group relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[26px] border border-[var(--node-border)] bg-gradient-to-br px-4 py-3 shadow-[0_16px_44px_rgba(15,23,42,0.08)] backdrop-blur-md transition",
        toneByType[flavor],
        selected && "ring-2 ring-[var(--accent-soft)] ring-offset-2 ring-offset-[var(--canvas-bg)]",
      )}
      onDoubleClick={(event) => {
        event.stopPropagation();
        setDraftLabel(node.label);
        setEditing(true);
      }}
    >
      <LooseHandles />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.72),transparent)]" />
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/40 bg-white/88 text-[var(--text-strong)] shadow-[inset_0_1px_0_rgba(255,255,255,0.72)] dark:bg-white/92 dark:text-[var(--text-strong)]">
            <ArchitectureIcon iconKey={node.iconKey} />
          </div>
          <div className="min-w-0">
            {editing ? (
              <input
                autoFocus
                value={draftLabel}
                onChange={(event) => setDraftLabel(event.target.value)}
                onBlur={commitLabel}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    commitLabel();
                  }
                  if (event.key === "Escape") {
                    setEditing(false);
                  }
                }}
                className="w-full rounded-xl border border-[var(--panel-border)] bg-white/90 px-2 py-1 text-[15px] font-semibold text-[var(--text-strong)] outline-none focus:border-[var(--accent-soft)] dark:bg-[rgba(15,23,42,0.9)]"
              />
            ) : (
              <div className="truncate text-[15px] font-semibold text-[var(--text-strong)]">
                {node.label}
              </div>
            )}
            <div className="mt-1 flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <NodeGlyph type={flavor} />
              <span className="truncate">
                {node.subtype ?? node.vendor ?? node.type.replace(/-/g, " ")}
              </span>
            </div>
          </div>
        </div>
        {data.assumptionCount ? (
          <Badge variant="warning">{data.assumptionCount} assumptions</Badge>
        ) : null}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {node.tags.slice(0, 3).map((tag) => (
          <Badge key={tag}>{tag}</Badge>
        ))}
      </div>
    </motion.div>
  );
}

export function ActorNode(props: NodeProps<ArchitectureFlowNode>) {
  return <BaseArchitectureNode {...props} flavor="actor" />;
}

export function GatewayNode(props: NodeProps<ArchitectureFlowNode>) {
  return <BaseArchitectureNode {...props} flavor="gateway" />;
}

export function ServiceNode(props: NodeProps<ArchitectureFlowNode>) {
  return <BaseArchitectureNode {...props} flavor="service" />;
}

export function DatabaseNode(props: NodeProps<ArchitectureFlowNode>) {
  return <BaseArchitectureNode {...props} flavor="database" />;
}

export function CacheNode(props: NodeProps<ArchitectureFlowNode>) {
  return <BaseArchitectureNode {...props} flavor="cache" />;
}

export function QueueNode(props: NodeProps<ArchitectureFlowNode>) {
  return <BaseArchitectureNode {...props} flavor="queue" />;
}

export function StorageNode(props: NodeProps<ArchitectureFlowNode>) {
  return <BaseArchitectureNode {...props} flavor="database" />;
}

export function SecurityNode(props: NodeProps<ArchitectureFlowNode>) {
  return <BaseArchitectureNode {...props} flavor="security" />;
}

export function ObservabilityNode(props: NodeProps<ArchitectureFlowNode>) {
  return <BaseArchitectureNode {...props} flavor="observability" />;
}

export function ExternalApiNode(props: NodeProps<ArchitectureFlowNode>) {
  return <BaseArchitectureNode {...props} flavor="external-api" />;
}

export function GenericVendorNode(props: NodeProps<ArchitectureFlowNode>) {
  return <BaseArchitectureNode {...props} flavor="genericVendor" />;
}
