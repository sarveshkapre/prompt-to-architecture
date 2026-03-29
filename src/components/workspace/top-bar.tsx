"use client";

import { useTheme } from "next-themes";
import {
  ArrowDownToLine,
  Command,
  Moon,
  Redo2,
  RefreshCcw,
  SunMedium,
  Undo2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import type { DiagramDirection } from "@/types/architecture";

export function TopBar({
  title,
  source,
  demoMode,
  direction,
  onDirectionChange,
  onUndo,
  onRedo,
  onRelayout,
  onCommandPalette,
  onExportJson,
  onExportMermaid,
  onExportPng,
  onExportJpeg,
  onExportWebp,
  onExportSvg,
}: {
  title: string;
  source: string;
  demoMode: boolean;
  direction: DiagramDirection;
  onDirectionChange: (direction: DiagramDirection) => void;
  onUndo: () => void;
  onRedo: () => void;
  onRelayout: () => void;
  onCommandPalette: () => void;
  onExportJson: () => void;
  onExportMermaid: () => void;
  onExportPng: () => void;
  onExportJpeg: () => void;
  onExportWebp: () => void;
  onExportSvg: () => void;
}) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <header className="flex h-14 items-center justify-between border-b border-[var(--panel-border)] bg-[var(--shell-bg)]/88 px-4 backdrop-blur-xl">
      <div className="flex items-center gap-4">
        <div>
          <div className="font-[family-name:var(--font-display)] text-[18px] tracking-tight text-[var(--text-strong)]">
            Prompt-to-Architecture
          </div>
          <div className="text-xs text-[var(--text-muted)]">{title}</div>
        </div>
        <Badge variant={demoMode ? "warning" : "accent"}>
          {demoMode ? "Demo mode" : `Live · ${source}`}
        </Badge>
      </div>

      <div className="flex items-center gap-1.5">
        <Button variant="ghost" size="icon" onClick={onUndo}>
          <Undo2 className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={onRedo}>
          <Redo2 className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={onRelayout}>
          <RefreshCcw className="h-4 w-4" />
        </Button>
        <div className="mx-2 flex items-center rounded-full border border-[var(--panel-border)] bg-[var(--panel-bg)] p-1">
          {(["LR", "TB", "RL"] as const).map((item) => (
            <button
              key={item}
              type="button"
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                direction === item
                  ? "bg-[var(--panel-elevated)] text-[var(--text-strong)]"
                  : "text-[var(--text-muted)]"
              }`}
              onClick={() => onDirectionChange(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <Button variant="ghost" onClick={onCommandPalette}>
          <Command className="h-4 w-4" />
          Palette
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary">
              <ArrowDownToLine className="h-4 w-4" />
              Export
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onExportJson}>Export spec JSON</DropdownMenuItem>
            <DropdownMenuItem onClick={onExportMermaid}>Export Mermaid</DropdownMenuItem>
            <DropdownMenuItem onClick={onExportPng}>Export PNG</DropdownMenuItem>
            <DropdownMenuItem onClick={onExportJpeg}>Export JPEG</DropdownMenuItem>
            <DropdownMenuItem onClick={onExportWebp}>Export WebP</DropdownMenuItem>
            <DropdownMenuItem onClick={onExportSvg}>Export SVG</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
          {resolvedTheme === "dark" ? (
            <SunMedium className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </Button>
      </div>
    </header>
  );
}
