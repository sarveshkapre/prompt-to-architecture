"use client";

import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  getSmoothStepPath,
  type EdgeProps,
} from "@xyflow/react";

import type { ArchitectureFlowEdge } from "@/features/architecture/render";
import { cn } from "@/lib/utils";

export function ArchitectureEdge({
  data,
  selected,
  markerEnd,
  markerStart,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
}: EdgeProps<ArchitectureFlowEdge>) {
  const [path, labelX, labelY] =
    data?.connectorStyle === "smooth"
      ? getBezierPath({
          sourceX,
          sourceY,
          targetX,
          targetY,
          sourcePosition,
          targetPosition,
        })
      : getSmoothStepPath({
          sourceX,
          sourceY,
          targetX,
          targetY,
          sourcePosition,
          targetPosition,
          borderRadius: 16,
          offset: 24,
        });

  const tone =
    data?.edge.category === "security"
      ? "#dc2626"
      : data?.edge.category === "async"
        ? "#d97706"
        : data?.edge.category === "observability"
          ? "#7c3aed"
          : data?.edge.category === "external"
            ? "#0f766e"
            : "#475569";

  return (
    <>
      <BaseEdge
        path={path}
        markerEnd={markerEnd}
        markerStart={markerStart}
        style={{
          stroke: tone,
          strokeWidth: selected ? 2.6 : 2.1,
        }}
        interactionWidth={38}
      />
      {(data?.primaryLabel || data?.secondaryLabel) && (
        <EdgeLabelRenderer>
          <div
            className="pointer-events-none nodrag nopan absolute -translate-x-1/2 -translate-y-1/2"
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
            }}
          >
            <div className="rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)]/95 px-2.5 py-1.5 text-center text-[11px] font-medium text-[var(--text-strong)] shadow-[0_10px_28px_rgba(15,23,42,0.12)] backdrop-blur">
              {data.primaryLabel ? <div>{data.primaryLabel}</div> : null}
              {data.secondaryLabel ? (
                <div className={cn("mt-1 text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)]")}>
                  {data.secondaryLabel}
                </div>
              ) : null}
            </div>
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}
