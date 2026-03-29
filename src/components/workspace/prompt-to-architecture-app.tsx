"use client";

import { useEffect, useRef, useState } from "react";
import { TriangleAlert } from "lucide-react";
import { Toaster, toast } from "sonner";

import { DiagramCanvas } from "@/components/diagram/diagram-canvas";
import { CommandPalette } from "@/components/workspace/command-palette";
import { BottomTray } from "@/components/workspace/bottom-tray";
import { InspectorPanel } from "@/components/workspace/inspector-panel";
import { LeftRail } from "@/components/workspace/left-rail";
import { PromptComposer } from "@/components/workspace/prompt-composer";
import { TopBar } from "@/components/workspace/top-bar";
import { exportCanvasPng, exportCanvasSvg, exportSpecJson, exportSpecMermaid } from "@/features/architecture/export";
import { useArchitectureStore } from "@/features/architecture/store";

export function PromptToArchitectureApp() {
  const snapshot = useArchitectureStore((state) => state.snapshot);
  const draftPrompt = useArchitectureStore((state) => state.draftPrompt);
  const setDraftPrompt = useArchitectureStore((state) => state.setDraftPrompt);
  const applyGenerationResult = useArchitectureStore((state) => state.applyGenerationResult);
  const setGenerating = useArchitectureStore((state) => state.setGenerating);
  const isGenerating = useArchitectureStore((state) => state.isGenerating);
  const error = useArchitectureStore((state) => state.error);
  const setError = useArchitectureStore((state) => state.setError);
  const undo = useArchitectureStore((state) => state.undo);
  const redo = useArchitectureStore((state) => state.redo);
  const setDirection = useArchitectureStore((state) => state.setDirection);
  const clearNodeOverrides = useArchitectureStore((state) => state.clearNodeOverrides);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [commandOpen, setCommandOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((value) => !value);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  async function handleGenerate() {
    if (!draftPrompt.trim()) {
      return;
    }

    setGenerating(true);
    setError(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: draftPrompt,
          direction: snapshot.spec.metadata.direction,
          existingSpec: snapshot.spec,
        }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error || "Generation failed");
      }

      const payload = await response.json();
      applyGenerationResult(payload, draftPrompt);
      toast.success(payload.demoMode ? "Loaded local fixture diagram." : "Architecture generated.");
    } catch (generationError) {
      const message =
        generationError instanceof Error ? generationError.message : "Generation failed";
      setError(message);
      toast.error(message);
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="flex h-[100dvh] flex-col bg-[var(--shell-bg)] text-[var(--text-strong)]">
      <TopBar
        title={snapshot.spec.metadata.title}
        source={snapshot.model}
        demoMode={snapshot.demoMode}
        direction={snapshot.spec.metadata.direction}
        onDirectionChange={setDirection}
        onUndo={undo}
        onRedo={redo}
        onRelayout={clearNodeOverrides}
        onCommandPalette={() => setCommandOpen(true)}
        onExportJson={() => exportSpecJson(snapshot.spec)}
        onExportMermaid={() => exportSpecMermaid(snapshot.spec)}
        onExportPng={() => canvasRef.current && void exportCanvasPng(canvasRef.current)}
        onExportSvg={() => canvasRef.current && void exportCanvasSvg(canvasRef.current)}
      />

      <div className="relative flex min-h-0 flex-1">
        <LeftRail />

        <div className="relative flex min-w-0 flex-1 flex-col">
          <div className="absolute inset-x-0 top-5 z-20 flex justify-center px-5">
            <PromptComposer
              prompt={draftPrompt}
              generating={isGenerating}
              onPromptChange={setDraftPrompt}
              onGenerate={handleGenerate}
            />
          </div>

          {error ? (
            <div className="absolute left-5 top-5 z-30 flex items-center gap-2 rounded-full border border-[rgba(220,38,38,0.24)] bg-[rgba(220,38,38,0.12)] px-4 py-2 text-sm text-[#991b1b]">
              <TriangleAlert className="h-4 w-4" />
              {error}
            </div>
          ) : null}

          <div className="flex min-h-0 flex-1">
            <main className="relative min-w-0 flex-1">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.08),_transparent_34%),linear-gradient(180deg,rgba(255,255,255,0.35),transparent_28%)] dark:bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.08),_transparent_34%),linear-gradient(180deg,rgba(255,255,255,0.02),transparent_28%)]" />
              <div className="absolute inset-0 pt-[220px]">
                <DiagramCanvas spec={snapshot.spec} canvasRef={canvasRef} />
              </div>
            </main>

            <InspectorPanel />
          </div>

          <BottomTray
            onExportJson={() => exportSpecJson(snapshot.spec)}
            onExportMermaid={() => exportSpecMermaid(snapshot.spec)}
            onExportPng={() => canvasRef.current && void exportCanvasPng(canvasRef.current)}
            onExportSvg={() => canvasRef.current && void exportCanvasSvg(canvasRef.current)}
          />
        </div>
      </div>

      <CommandPalette
        open={commandOpen}
        onOpenChange={setCommandOpen}
        onGenerate={handleGenerate}
      />
      <Toaster richColors position="top-right" />
    </div>
  );
}
