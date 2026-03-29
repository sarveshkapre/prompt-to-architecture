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
import {
  exportCanvasJpeg,
  exportCanvasPng,
  exportCanvasSvg,
  exportCanvasWebp,
  exportSpecJson,
  exportSpecMermaid,
} from "@/features/architecture/export";
import { EXAMPLE_PROMPTS } from "@/features/architecture/examples";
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
  const past = useArchitectureStore((state) => state.past);
  const undo = useArchitectureStore((state) => state.undo);
  const redo = useArchitectureStore((state) => state.redo);
  const setDirection = useArchitectureStore((state) => state.setDirection);
  const clearNodeOverrides = useArchitectureStore((state) => state.clearNodeOverrides);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const defaultPrompt = EXAMPLE_PROMPTS[0]?.prompt ?? "";
  const hasPendingPromptChanges = draftPrompt.trim() !== snapshot.prompt.trim();
  const [hasHydrated, setHasHydrated] = useState(false);
  const isWorkspaceLoaded =
    past.length > 0 ||
    snapshot.prompt !== defaultPrompt ||
    snapshot.spec.metadata.title !== "SaaS Web App on AWS" ||
    snapshot.spec.nodes.length !== 15;
  const [composerCollapsed, setComposerCollapsed] = useState(isWorkspaceLoaded && !hasPendingPromptChanges);
  const [bottomTrayCollapsed, setBottomTrayCollapsed] = useState(true);

  useEffect(() => {
    const unsubscribeHydrate = useArchitectureStore.persist.onHydrate(() => setHasHydrated(false));
    const unsubscribeFinishHydration = useArchitectureStore.persist.onFinishHydration(() =>
      setHasHydrated(true),
    );

    setHasHydrated(useArchitectureStore.persist.hasHydrated());

    return () => {
      unsubscribeHydrate();
      unsubscribeFinishHydration();
    };
  }, []);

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

  useEffect(() => {
    if (isWorkspaceLoaded && !hasPendingPromptChanges) {
      setComposerCollapsed(true);
      setBottomTrayCollapsed(true);
    }
  }, [hasPendingPromptChanges, isWorkspaceLoaded]);

  if (!hasHydrated) {
    return (
      <div className="flex h-[100dvh] flex-col bg-[var(--shell-bg)] text-[var(--text-strong)]">
        <div className="flex h-14 items-center justify-between border-b border-[var(--panel-border)] bg-[var(--shell-bg)]/88 px-4 backdrop-blur-xl">
          <div>
            <div className="font-[family-name:var(--font-display)] text-[18px] tracking-tight text-[var(--text-strong)]">
              Prompt-to-Architecture
            </div>
            <div className="text-xs text-[var(--text-muted)]">Restoring workspace</div>
          </div>
        </div>
        <div className="flex min-h-0 flex-1 items-center justify-center">
          <div className="rounded-[32px] border border-[var(--panel-border)] bg-[var(--panel-bg)]/92 px-6 py-5 text-sm text-[var(--text-soft)] shadow-[0_24px_70px_rgba(15,23,42,0.18)] backdrop-blur-xl">
            Restoring your last diagram…
          </div>
        </div>
        <Toaster richColors position="top-right" />
      </div>
    );
  }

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
      setComposerCollapsed(true);
      setBottomTrayCollapsed(true);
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

  async function handleExport(label: string, action: () => Promise<void> | void) {
    try {
      await action();
      toast.success(`${label} exported.`);
    } catch (exportError) {
      const message = exportError instanceof Error ? exportError.message : `Could not export ${label}.`;
      toast.error(message);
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
        onExportJson={() => void handleExport("JSON", () => exportSpecJson(snapshot.spec))}
        onExportMermaid={() => void handleExport("Mermaid", () => exportSpecMermaid(snapshot.spec))}
        onExportPng={() =>
          void handleExport("PNG", () => {
            if (!canvasRef.current) {
              throw new Error("Canvas is not ready for PNG export.");
            }
            return exportCanvasPng(canvasRef.current, snapshot.spec);
          })
        }
        onExportJpeg={() =>
          void handleExport("JPEG", () => {
            if (!canvasRef.current) {
              throw new Error("Canvas is not ready for JPEG export.");
            }
            return exportCanvasJpeg(canvasRef.current, snapshot.spec);
          })
        }
        onExportWebp={() =>
          void handleExport("WebP", () => {
            if (!canvasRef.current) {
              throw new Error("Canvas is not ready for WebP export.");
            }
            return exportCanvasWebp(canvasRef.current, snapshot.spec);
          })
        }
        onExportSvg={() =>
          void handleExport("SVG", () => {
            if (!canvasRef.current) {
              throw new Error("Canvas is not ready for SVG export.");
            }
            return exportCanvasSvg(canvasRef.current, snapshot.spec);
          })
        }
      />

      <div className="relative flex min-h-0 flex-1">
        <LeftRail />

        <div className="relative flex min-w-0 flex-1 flex-col">
          <div className="pointer-events-none absolute inset-x-0 top-5 z-20 flex justify-center px-5">
            <PromptComposer
              prompt={draftPrompt}
              collapsed={composerCollapsed}
              generating={isGenerating}
              hasPendingChanges={hasPendingPromptChanges}
              onPromptChange={(value) => {
                setComposerCollapsed(false);
                setDraftPrompt(value);
              }}
              onGenerate={handleGenerate}
              onCollapsedChange={setComposerCollapsed}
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
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.08),_transparent_34%),linear-gradient(180deg,rgba(255,255,255,0.35),transparent_28%)] dark:bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.08),_transparent_34%),linear-gradient(180deg,rgba(255,255,255,0.02),transparent_28%)]" />
              <div
                className={`pointer-events-none absolute inset-0 ${composerCollapsed ? "pt-[208px]" : "pt-[220px]"}`}
              >
                <div className="pointer-events-auto h-full w-full">
                  <DiagramCanvas spec={snapshot.spec} canvasRef={canvasRef} />
                </div>
              </div>
            </main>

            <InspectorPanel />
          </div>

          <BottomTray
            onExportJson={() => void handleExport("JSON", () => exportSpecJson(snapshot.spec))}
            onExportMermaid={() => void handleExport("Mermaid", () => exportSpecMermaid(snapshot.spec))}
            onExportPng={() =>
              void handleExport("PNG", () => {
                if (!canvasRef.current) {
                  throw new Error("Canvas is not ready for PNG export.");
                }
                return exportCanvasPng(canvasRef.current, snapshot.spec);
              })
            }
            onExportJpeg={() =>
              void handleExport("JPEG", () => {
                if (!canvasRef.current) {
                  throw new Error("Canvas is not ready for JPEG export.");
                }
                return exportCanvasJpeg(canvasRef.current, snapshot.spec);
              })
            }
            onExportWebp={() =>
              void handleExport("WebP", () => {
                if (!canvasRef.current) {
                  throw new Error("Canvas is not ready for WebP export.");
                }
                return exportCanvasWebp(canvasRef.current, snapshot.spec);
              })
            }
            onExportSvg={() =>
              void handleExport("SVG", () => {
                if (!canvasRef.current) {
                  throw new Error("Canvas is not ready for SVG export.");
                }
                return exportCanvasSvg(canvasRef.current, snapshot.spec);
              })
            }
            collapsed={bottomTrayCollapsed}
            onCollapsedChange={setBottomTrayCollapsed}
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
