"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";

import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useArchitectureStore } from "@/features/architecture/store";

export function CommandPalette({
  open,
  onOpenChange,
  onGenerate,
}: {
  open: boolean;
  onOpenChange: (value: boolean) => void;
  onGenerate: () => void;
}) {
  const addNode = useArchitectureStore((state) => state.addNode);
  const addBoundary = useArchitectureStore((state) => state.addBoundary);
  const clearNodeOverrides = useArchitectureStore((state) => state.clearNodeOverrides);
  const toggleProtocols = useArchitectureStore((state) => state.toggleProtocols);
  const toggleSecurityLabels = useArchitectureStore((state) => state.toggleSecurityLabels);
  const toggleMiniMap = useArchitectureStore((state) => state.toggleMiniMap);
  const [query, setQuery] = useState("");

  const actions = useMemo(
    () => [
      { id: "generate", label: "Generate from prompt", run: onGenerate },
      { id: "cleanup", label: "Clean up diagram", run: clearNodeOverrides },
      { id: "boundary", label: "Add trust boundary", run: addBoundary },
      { id: "service", label: "Add service node", run: () => addNode("service") },
      { id: "database", label: "Add database node", run: () => addNode("database") },
      { id: "external", label: "Add external API node", run: () => addNode("external-api") },
      { id: "toggle-protocols", label: "Toggle protocols", run: toggleProtocols },
      { id: "toggle-security", label: "Toggle security labels", run: toggleSecurityLabels },
      { id: "toggle-minimap", label: "Toggle minimap", run: toggleMiniMap },
    ],
    [
      addBoundary,
      addNode,
      clearNodeOverrides,
      onGenerate,
      toggleMiniMap,
      toggleProtocols,
      toggleSecurityLabels,
    ],
  );

  const filtered = actions.filter((action) =>
    action.label.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden p-0">
        <div className="border-b border-[var(--panel-border)] p-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <Input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search actions"
              className="pl-10"
            />
          </div>
        </div>
        <div className="grid gap-1 p-3">
          {filtered.map((action) => (
            <Button
              key={action.id}
              variant="ghost"
              className="justify-start rounded-2xl px-4 py-3 text-left text-[var(--text-strong)]"
              onClick={() => {
                action.run();
                onOpenChange(false);
              }}
            >
              {action.label}
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
