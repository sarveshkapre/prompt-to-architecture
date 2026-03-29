"use client";

import {
  ArrowDownToLine,
  ChevronDown,
  ChevronUp,
  History,
  ScrollText,
  ShieldAlert,
  TriangleAlert,
} from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useArchitectureStore } from "@/features/architecture/store";

export function BottomTray({
  collapsed,
  onExportJson,
  onExportMermaid,
  onExportPng,
  onExportJpeg,
  onExportWebp,
  onExportSvg,
  onCollapsedChange,
}: {
  collapsed: boolean;
  onExportJson: () => void;
  onExportMermaid: () => void;
  onExportPng: () => void;
  onExportJpeg: () => void;
  onExportWebp: () => void;
  onExportSvg: () => void;
  onCollapsedChange: (value: boolean) => void;
}) {
  const snapshot = useArchitectureStore((state) => state.snapshot);
  const jsonEditorValue = useArchitectureStore((state) => state.jsonEditorValue);
  const setJsonEditorValue = useArchitectureStore((state) => state.setJsonEditorValue);
  const applyJsonEditorValue = useArchitectureStore((state) => state.applyJsonEditorValue);
  const past = useArchitectureStore((state) => state.past);
  const future = useArchitectureStore((state) => state.future);
  const undo = useArchitectureStore((state) => state.undo);
  const redo = useArchitectureStore((state) => state.redo);
  const lastLayoutDiagnostics = useArchitectureStore((state) => state.lastLayoutDiagnostics);
  const [activeTab, setActiveTab] = useState("spec");

  function handleOpenTab(value: string) {
    setActiveTab(value);
    if (collapsed) {
      onCollapsedChange(false);
    }
  }

  return (
    <div className="border-t border-[var(--panel-border)] bg-[var(--shell-bg)]/84 px-4 py-3 backdrop-blur-xl">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex items-center justify-between gap-4">
          <TabsList>
            <TabsTrigger value="spec" onClick={() => handleOpenTab("spec")}>
              <ScrollText className="mr-2 h-4 w-4" />
              Spec JSON
            </TabsTrigger>
            <TabsTrigger value="assumptions" onClick={() => handleOpenTab("assumptions")}>
              <ShieldAlert className="mr-2 h-4 w-4" />
              Assumptions
            </TabsTrigger>
            <TabsTrigger value="warnings" onClick={() => handleOpenTab("warnings")}>
              <TriangleAlert className="mr-2 h-4 w-4" />
              Warnings
            </TabsTrigger>
            <TabsTrigger value="history" onClick={() => handleOpenTab("history")}>
              <History className="mr-2 h-4 w-4" />
              History
            </TabsTrigger>
          </TabsList>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={onExportJson}>
              JSON
            </Button>
            <Button variant="secondary" size="sm" onClick={onExportMermaid}>
              Mermaid
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="sm">
                  <ArrowDownToLine className="mr-2 h-4 w-4" />
                  Images
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={onExportPng}>Export PNG</DropdownMenuItem>
                <DropdownMenuItem onClick={onExportJpeg}>Export JPEG</DropdownMenuItem>
                <DropdownMenuItem onClick={onExportWebp}>Export WebP</DropdownMenuItem>
                <DropdownMenuItem onClick={onExportSvg}>Export SVG</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="ghost" size="sm" onClick={() => onCollapsedChange(!collapsed)}>
              {collapsed ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              {collapsed ? "Open" : "Hide"}
            </Button>
          </div>
        </div>

        {!collapsed ? (
          <>
            <TabsContent value="spec">
              <div className="grid grid-cols-[1fr_auto] gap-4">
                <Textarea
                  value={jsonEditorValue}
                  onChange={(event) => setJsonEditorValue(event.target.value)}
                  className="min-h-[220px] font-mono text-xs leading-6"
                />
                <div className="flex flex-col gap-2">
                  <Button onClick={() => applyJsonEditorValue()}>Apply JSON</Button>
                  <Badge variant="accent">{snapshot.spec.nodes.length} nodes</Badge>
                  <Badge>{snapshot.spec.edges.length} edges</Badge>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="assumptions">
              <ScrollArea className="h-[220px]">
                <div className="space-y-3">
                  {snapshot.spec.assumptions.map((item) => (
                    <div key={item.id} className="rounded-3xl bg-[var(--panel-bg)] p-4">
                      <div className="text-sm text-[var(--text-strong)]">{item.message}</div>
                      <div className="mt-2 text-xs uppercase tracking-[0.12em] text-[var(--text-muted)]">
                        {item.source}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="warnings">
              <ScrollArea className="h-[220px]">
                <div className="space-y-3">
                  {[...snapshot.spec.warnings, ...snapshot.warnings].map((item) => (
                    <div key={item.id} className="rounded-3xl bg-[var(--panel-bg)] p-4">
                      <div className="text-sm text-[var(--text-strong)]">
                        {"message" in item ? item.message : ""}
                      </div>
                      {"code" in item ? (
                        <div className="mt-2 text-xs uppercase tracking-[0.12em] text-[var(--text-muted)]">
                          {item.code}
                        </div>
                      ) : null}
                    </div>
                  ))}
                  {lastLayoutDiagnostics.length > 0 ? (
                    <div className="rounded-3xl bg-[var(--panel-bg)] p-4">
                      <div className="text-xs uppercase tracking-[0.12em] text-[var(--text-muted)]">
                        Layout diagnostics
                      </div>
                      <div className="mt-2 space-y-2 text-sm text-[var(--text-strong)]">
                        {lastLayoutDiagnostics.map((item) => (
                          <div key={item}>{item}</div>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="history">
              <div className="grid grid-cols-[1fr_auto] gap-4">
                <div className="space-y-3">
                  <div className="rounded-3xl bg-[var(--panel-bg)] p-4">
                    <div className="text-xs uppercase tracking-[0.12em] text-[var(--text-muted)]">
                      Current version
                    </div>
                    <div className="mt-2 text-sm text-[var(--text-strong)]">
                      {snapshot.updatedAt}
                    </div>
                  </div>
                  {past.slice().reverse().map((entry) => (
                    <div key={entry.updatedAt} className="rounded-3xl bg-[var(--panel-bg)] p-4">
                      <div className="text-sm text-[var(--text-strong)]">{entry.updatedAt}</div>
                      <div className="mt-1 text-xs text-[var(--text-muted)]">
                        {entry.prompt.slice(0, 120)}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex flex-col gap-2">
                  <Button variant="secondary" onClick={undo} disabled={past.length === 0}>
                    Undo
                  </Button>
                  <Button variant="secondary" onClick={redo} disabled={future.length === 0}>
                    Redo
                  </Button>
                </div>
              </div>
            </TabsContent>
          </>
        ) : (
          <div className="mt-3 flex items-center justify-between rounded-3xl border border-[var(--panel-border)] bg-[var(--panel-bg)] px-4 py-3 text-sm text-[var(--text-soft)]">
            <div>
              Canvas mode active. Open the tray to inspect JSON, assumptions, warnings, and history.
            </div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.12em] text-[var(--text-muted)]">
              <span>{snapshot.spec.nodes.length} nodes</span>
              <span>{snapshot.spec.edges.length} edges</span>
            </div>
          </div>
        )}
      </Tabs>
    </div>
  );
}
