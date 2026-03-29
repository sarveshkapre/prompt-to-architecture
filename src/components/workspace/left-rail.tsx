"use client";

import { Blocks, Database, Shield, Sparkles, Wand2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useArchitectureStore } from "@/features/architecture/store";
import type { NodeType } from "@/types/architecture";

const TOOL_BUTTONS = [
  {
    id: "service",
    label: "Add Service",
    icon: Sparkles,
    action: (addNode: (type: NodeType) => void) => addNode("service"),
  },
  {
    id: "database",
    label: "Add Database",
    icon: Database,
    action: (addNode: (type: NodeType) => void) => addNode("database"),
  },
  {
    id: "external",
    label: "Add External API",
    icon: Blocks,
    action: (addNode: (type: NodeType) => void) => addNode("external-api"),
  },
  {
    id: "boundary",
    label: "Add Boundary",
    icon: Shield,
    action: (_: (type: NodeType) => void, addBoundary: () => void) => addBoundary(),
  },
];

export function LeftRail() {
  const addNode = useArchitectureStore((state) => state.addNode);
  const addBoundary = useArchitectureStore((state) => state.addBoundary);
  const clearNodeOverrides = useArchitectureStore((state) => state.clearNodeOverrides);

  return (
    <TooltipProvider>
      <div className="flex w-16 flex-col items-center gap-2 border-r border-[var(--panel-border)] bg-[var(--shell-bg)]/84 py-4 backdrop-blur-xl">
        {TOOL_BUTTONS.map((tool) => (
          <Tooltip key={tool.id}>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => tool.action(addNode, addBoundary)}
              >
                <tool.icon className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">{tool.label}</TooltipContent>
          </Tooltip>
        ))}
        <div className="my-2 h-px w-8 bg-[var(--panel-border)]" />
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" onClick={clearNodeOverrides}>
              <Wand2 className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">Clean up diagram</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
