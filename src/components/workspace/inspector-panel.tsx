"use client";

import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useArchitectureStore } from "@/features/architecture/store";
import { ICON_KEYS } from "@/features/architecture/catalog";
import { nodeTypeSchema } from "@/schema/architecture";

export function InspectorPanel() {
  const selection = useArchitectureStore((state) => state.selection);
  const snapshot = useArchitectureStore((state) => state.snapshot);
  const updateNode = useArchitectureStore((state) => state.updateNode);
  const updateEdge = useArchitectureStore((state) => state.updateEdge);

  if (!selection.kind || !selection.id) {
    return (
      <aside className="w-[320px] border-l border-[var(--panel-border)] bg-[var(--shell-bg)]/84 p-5 backdrop-blur-xl">
        <div className="text-sm text-[var(--text-muted)]">
          Select a node, edge, or boundary to inspect and edit it.
        </div>
      </aside>
    );
  }

  if (selection.kind === "node") {
    const selectedNode = snapshot.spec.nodes.find((node) => node.id === selection.id);
    if (!selectedNode) {
      return null;
    }

    const inbound = snapshot.spec.edges.filter((edge) => edge.target === selectedNode.id);
    const outbound = snapshot.spec.edges.filter((edge) => edge.source === selectedNode.id);

    return (
      <aside className="w-[320px] border-l border-[var(--panel-border)] bg-[var(--shell-bg)]/84 p-5 backdrop-blur-xl">
        <ScrollArea className="h-full">
          <div className="space-y-5">
            <div>
              <div className="text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">Inspector</div>
              <h2 className="mt-2 text-xl font-semibold text-[var(--text-strong)]">{selectedNode.label}</h2>
            </div>
            <div className="space-y-3">
              <Input
                value={selectedNode.label}
                onChange={(event) => updateNode(selectedNode.id, { label: event.target.value })}
                placeholder="Label"
              />
              <Select
                value={selectedNode.type}
                onValueChange={(value) =>
                  updateNode(selectedNode.id, {
                    type: value as (typeof nodeTypeSchema.options)[number],
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  {nodeTypeSchema.options.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={selectedNode.iconKey}
                onValueChange={(value) => updateNode(selectedNode.id, { iconKey: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Icon" />
                </SelectTrigger>
                <SelectContent>
                  {ICON_KEYS.map((iconKey) => (
                    <SelectItem key={iconKey} value={iconKey}>
                      {iconKey}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Textarea
                value={selectedNode.description ?? ""}
                onChange={(event) => updateNode(selectedNode.id, { description: event.target.value })}
                placeholder="Notes or description"
                className="min-h-[120px]"
              />
            </div>
            <Separator />
            <div>
              <div className="text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">Metadata</div>
              <div className="mt-3 flex flex-wrap gap-2">
                {selectedNode.tags.map((tag) => (
                  <Badge key={tag}>{tag}</Badge>
                ))}
                {selectedNode.zoneId ? <Badge variant="accent">{selectedNode.zoneId}</Badge> : null}
              </div>
            </div>
            <Separator />
            <div className="space-y-3">
              <div>
                <div className="text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">
                  Inbound
                </div>
                <div className="mt-2 space-y-2">
                  {inbound.map((edge) => (
                    <div key={edge.id} className="rounded-2xl bg-[var(--panel-elevated)] px-3 py-2 text-sm">
                      {edge.source} → {edge.protocol ?? edge.label ?? "flow"}
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">
                  Outbound
                </div>
                <div className="mt-2 space-y-2">
                  {outbound.map((edge) => (
                    <div key={edge.id} className="rounded-2xl bg-[var(--panel-elevated)] px-3 py-2 text-sm">
                      {edge.target} ← {edge.protocol ?? edge.label ?? "flow"}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>
      </aside>
    );
  }

  if (selection.kind === "edge") {
    const selectedEdge = snapshot.spec.edges.find((edge) => edge.id === selection.id);
    if (!selectedEdge) {
      return null;
    }

    return (
      <aside className="w-[320px] border-l border-[var(--panel-border)] bg-[var(--shell-bg)]/84 p-5 backdrop-blur-xl">
        <div className="space-y-4">
          <div>
            <div className="text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">Edge</div>
            <h2 className="mt-2 text-xl font-semibold text-[var(--text-strong)]">{selectedEdge.id}</h2>
          </div>
          <Input
            value={selectedEdge.label ?? ""}
            onChange={(event) => updateEdge(selectedEdge.id, { label: event.target.value })}
            placeholder="Label"
          />
          <Input
            value={selectedEdge.protocol ?? ""}
            onChange={(event) => updateEdge(selectedEdge.id, { protocol: event.target.value })}
            placeholder="Protocol"
          />
          <Input
            value={selectedEdge.category}
            onChange={(event) =>
              updateEdge(selectedEdge.id, {
                category: event.target.value as typeof selectedEdge.category,
              })
            }
            placeholder="Category"
          />
        </div>
      </aside>
    );
  }

  const selectedBoundary =
    selection.kind === "group"
      ? snapshot.spec.groups.find((group) => group.id === selection.id)
      : snapshot.spec.zones.find((zone) => zone.id === selection.id);

  return (
    <aside className="w-[320px] border-l border-[var(--panel-border)] bg-[var(--shell-bg)]/84 p-5 backdrop-blur-xl">
      <div className="space-y-3">
        <div className="text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">
          {selection.kind}
        </div>
        <div className="text-lg font-semibold text-[var(--text-strong)]">
          {selectedBoundary?.label ?? selection.id}
        </div>
      </div>
    </aside>
  );
}
