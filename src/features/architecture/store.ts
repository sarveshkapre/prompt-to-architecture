"use client";

import { nanoid } from "nanoid";
import type { XYPosition } from "@xyflow/react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { DEFAULT_ZONE_BY_TYPE } from "@/features/architecture/catalog";
import { EXAMPLE_PROMPTS } from "@/features/architecture/examples";
import { analyzeArchitectureSpec } from "@/features/architecture/validate";
import { PERSISTENCE_KEYS } from "@/features/architecture/persistence";
import { saasAwsSpec } from "@/examples/specs/library";
import { safeJsonParse } from "@/lib/utils";
import type {
  ArchitectureIssue,
  ArchitectureSpec,
  DiagramDirection,
  NodeType,
} from "@/types/architecture";

export type SelectionKind = "node" | "edge" | "group" | "zone" | null;

export interface ArchitectureSnapshot {
  prompt: string;
  spec: ArchitectureSpec;
  source: "fixture" | "openai" | "manual";
  model: string;
  demoMode: boolean;
  updatedAt: string;
  errors: ArchitectureIssue[];
  warnings: ArchitectureIssue[];
}

export interface ArchitectureUiState {
  connectorStyle: "orthogonal" | "smooth";
  showProtocols: boolean;
  showSecurityLabels: boolean;
  showAssumptions: boolean;
  showGrid: boolean;
  showMiniMap: boolean;
}

interface GenerationResultLike {
  spec: ArchitectureSpec;
  source: "fixture" | "openai";
  model: string;
  demoMode: boolean;
  analysis: {
    spec: ArchitectureSpec;
    errors: ArchitectureIssue[];
    warnings: ArchitectureIssue[];
  };
}

interface ArchitectureWorkspaceState {
  snapshot: ArchitectureSnapshot;
  past: ArchitectureSnapshot[];
  future: ArchitectureSnapshot[];
  draftPrompt: string;
  recentPrompts: string[];
  selection: {
    kind: SelectionKind;
    id: string | null;
  };
  ui: ArchitectureUiState;
  nodePositionOverrides: Record<string, XYPosition>;
  jsonEditorValue: string;
  layoutVersion: number;
  lastLayoutDiagnostics: string[];
  isGenerating: boolean;
  error: string | null;
  setDraftPrompt: (prompt: string) => void;
  setGenerating: (value: boolean) => void;
  setError: (value: string | null) => void;
  setSelection: (kind: SelectionKind, id: string | null) => void;
  setLayoutDiagnostics: (diagnostics: string[]) => void;
  setConnectorStyle: (value: ArchitectureUiState["connectorStyle"]) => void;
  setDirection: (direction: DiagramDirection) => void;
  toggleProtocols: () => void;
  toggleSecurityLabels: () => void;
  toggleAssumptions: () => void;
  toggleGrid: () => void;
  toggleMiniMap: () => void;
  clearNodeOverrides: () => void;
  setNodePosition: (id: string, position: XYPosition) => void;
  applyGenerationResult: (result: GenerationResultLike, prompt: string) => void;
  applySpecChange: (updater: (spec: ArchitectureSpec) => ArchitectureSpec) => void;
  updateNode: (
    nodeId: string,
    patch: Partial<ArchitectureSpec["nodes"][number]>,
  ) => void;
  updateEdge: (
    edgeId: string,
    patch: Partial<ArchitectureSpec["edges"][number]>,
  ) => void;
  addNode: (nodeType: NodeType) => void;
  addBoundary: () => void;
  addEdgeFromConnection: (connection: {
    source: string | null;
    target: string | null;
    sourceHandle?: string | null;
    targetHandle?: string | null;
  }) => void;
  deleteSelection: () => void;
  setJsonEditorValue: (value: string) => void;
  applyJsonEditorValue: () => { ok: boolean; error?: string };
  resetToExample: (exampleId: string) => void;
  undo: () => void;
  redo: () => void;
}

function formatSpec(spec: ArchitectureSpec) {
  return JSON.stringify(spec, null, 2);
}

function buildSnapshot(args: {
  prompt: string;
  spec: ArchitectureSpec;
  source: ArchitectureSnapshot["source"];
  model: string;
  demoMode: boolean;
}): ArchitectureSnapshot {
  const analysis = analyzeArchitectureSpec(args.spec, {
    generatedAt: new Date().toISOString(),
    model: args.model,
  });

  return {
    prompt: args.prompt,
    spec: analysis.spec,
    source: args.source,
    model: args.model,
    demoMode: args.demoMode,
    updatedAt: new Date().toISOString(),
    errors: analysis.errors,
    warnings: analysis.warnings,
  };
}

function createInitialSnapshot() {
  return buildSnapshot({
    prompt: EXAMPLE_PROMPTS[0]?.prompt ?? "",
    spec: saasAwsSpec,
    source: "fixture",
    model: "fixture",
    demoMode: true,
  });
}

function pushHistory(
  state: ArchitectureWorkspaceState,
  nextSnapshot: ArchitectureSnapshot,
) {
  return {
    snapshot: nextSnapshot,
    past: [...state.past.slice(-19), state.snapshot],
    future: [],
    jsonEditorValue: formatSpec(nextSnapshot.spec),
    nodePositionOverrides: {},
    layoutVersion: state.layoutVersion + 1,
  };
}

function humanizeText(value: string) {
  return value
    .replace(/-/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function defaultZoneIdForType(spec: ArchitectureSpec, nodeType: NodeType) {
  const zoneType = DEFAULT_ZONE_BY_TYPE[nodeType];
  const existing = spec.zones.find((zone) => zone.type === zoneType);
  return existing?.id ?? `zone-${zoneType}`;
}

export const useArchitectureStore = create<ArchitectureWorkspaceState>()(
  persist(
    (set, get) => {
      const initialSnapshot = createInitialSnapshot();

      return {
        snapshot: initialSnapshot,
        past: [],
        future: [],
        draftPrompt: initialSnapshot.prompt,
        recentPrompts: [initialSnapshot.prompt],
        selection: { kind: null, id: null },
        ui: {
          connectorStyle: "orthogonal",
          showProtocols: true,
          showSecurityLabels: true,
          showAssumptions: true,
          showGrid: true,
          showMiniMap: false,
        },
        nodePositionOverrides: {},
        jsonEditorValue: formatSpec(initialSnapshot.spec),
        layoutVersion: 0,
        lastLayoutDiagnostics: [],
        isGenerating: false,
        error: null,

        setDraftPrompt: (prompt) => set({ draftPrompt: prompt }),
        setGenerating: (value) => set({ isGenerating: value }),
        setError: (value) => set({ error: value }),
        setSelection: (kind, id) => set({ selection: { kind, id } }),
        setLayoutDiagnostics: (diagnostics) => set({ lastLayoutDiagnostics: diagnostics }),
        setConnectorStyle: (value) =>
          set((state) => ({
            ui: { ...state.ui, connectorStyle: value },
            layoutVersion: state.layoutVersion + 1,
          })),
        setDirection: (direction) =>
          get().applySpecChange((spec) => ({
            ...spec,
            metadata: {
              ...spec.metadata,
              direction,
            },
          })),
        toggleProtocols: () =>
          set((state) => ({
            ui: { ...state.ui, showProtocols: !state.ui.showProtocols },
          })),
        toggleSecurityLabels: () =>
          set((state) => ({
            ui: { ...state.ui, showSecurityLabels: !state.ui.showSecurityLabels },
          })),
        toggleAssumptions: () =>
          set((state) => ({
            ui: { ...state.ui, showAssumptions: !state.ui.showAssumptions },
          })),
        toggleGrid: () =>
          set((state) => ({
            ui: { ...state.ui, showGrid: !state.ui.showGrid },
          })),
        toggleMiniMap: () =>
          set((state) => ({
            ui: { ...state.ui, showMiniMap: !state.ui.showMiniMap },
          })),
        clearNodeOverrides: () =>
          set((state) => ({
            nodePositionOverrides: {},
            layoutVersion: state.layoutVersion + 1,
          })),
        setNodePosition: (id, position) =>
          set((state) => ({
            nodePositionOverrides: {
              ...state.nodePositionOverrides,
              [id]: position,
            },
          })),
        applyGenerationResult: (result, prompt) =>
          set((state) => {
            const snapshot = buildSnapshot({
              prompt,
              spec: result.analysis.spec ?? result.spec,
              source: result.source,
              model: result.model,
              demoMode: result.demoMode,
            });

            return {
              ...pushHistory(state, snapshot),
              draftPrompt: prompt,
              recentPrompts: [prompt, ...state.recentPrompts.filter((item) => item !== prompt)].slice(
                0,
                10,
              ),
              isGenerating: false,
              error: null,
            };
          }),
        applySpecChange: (updater) =>
          set((state) => {
            const snapshot = buildSnapshot({
              prompt: state.snapshot.prompt,
              spec: updater(state.snapshot.spec),
              source: "manual",
              model: state.snapshot.model,
              demoMode: state.snapshot.demoMode,
            });

            return {
              ...pushHistory(state, snapshot),
              error: null,
            };
          }),
        updateNode: (nodeId, patch) =>
          get().applySpecChange((spec) => ({
            ...spec,
            nodes: spec.nodes.map((node) => (node.id === nodeId ? { ...node, ...patch } : node)),
          })),
        updateEdge: (edgeId, patch) =>
          get().applySpecChange((spec) => ({
            ...spec,
            edges: spec.edges.map((edge) => (edge.id === edgeId ? { ...edge, ...patch } : edge)),
          })),
        addNode: (nodeType) =>
          get().applySpecChange((spec) => {
            const zoneId = defaultZoneIdForType(spec, nodeType);
            const label = humanizeText(nodeType);

            const zoneExists = spec.zones.some((zone) => zone.id === zoneId);
            const nextZones = zoneExists
              ? spec.zones
              : [
                  ...spec.zones,
                  {
                    id: zoneId,
                    label: humanizeText(DEFAULT_ZONE_BY_TYPE[nodeType]),
                    type: DEFAULT_ZONE_BY_TYPE[nodeType],
                    order: spec.zones.length,
                  },
                ];

            return {
              ...spec,
              zones: nextZones,
              nodes: [
                ...spec.nodes,
                {
                  id: `${nodeType}-${nanoid(6)}`,
                  label,
                  type: nodeType,
                  zoneId,
                  tags: [],
                  ports: [],
                },
              ],
            };
          }),
        addBoundary: () =>
          get().applySpecChange((spec) => ({
            ...spec,
            groups: [
              ...spec.groups,
              {
                id: `boundary-${nanoid(6)}`,
                label: "New Boundary",
                type: "trust-boundary",
                zoneId: spec.zones.find((zone) => zone.type === "private")?.id ?? spec.zones[0]?.id,
              },
            ],
          })),
        addEdgeFromConnection: (connection) => {
          if (!connection.source || !connection.target) {
            return;
          }

          const source = connection.source;
          const target = connection.target;

          get().applySpecChange((spec) => ({
            ...spec,
            edges: [
              ...spec.edges,
              {
                id: `edge-${nanoid(6)}`,
                source,
                target,
                sourcePort: connection.sourceHandle ?? undefined,
                targetPort: connection.targetHandle ?? undefined,
                directionality: "unidirectional",
                category: "internal",
                securityNotes: [],
              },
            ],
          }));
        },
        deleteSelection: () => {
          const { selection } = get();
          if (!selection.kind || !selection.id) {
            return;
          }

          if (selection.kind === "node") {
            get().applySpecChange((spec) => ({
              ...spec,
              nodes: spec.nodes.filter((node) => node.id !== selection.id),
              edges: spec.edges.filter(
                (edge) => edge.source !== selection.id && edge.target !== selection.id,
              ),
            }));
          }

          if (selection.kind === "edge") {
            get().applySpecChange((spec) => ({
              ...spec,
              edges: spec.edges.filter((edge) => edge.id !== selection.id),
            }));
          }

          if (selection.kind === "group") {
            get().applySpecChange((spec) => ({
              ...spec,
              groups: spec.groups.filter((group) => group.id !== selection.id),
              nodes: spec.nodes.map((node) =>
                node.groupId === selection.id ? { ...node, groupId: undefined } : node,
              ),
            }));
          }

          set({ selection: { kind: null, id: null } });
        },
        setJsonEditorValue: (value) => set({ jsonEditorValue: value }),
        applyJsonEditorValue: () => {
          const { jsonEditorValue, snapshot } = get();
          const parsed = safeJsonParse<ArchitectureSpec>(jsonEditorValue);

          if (!parsed.data) {
            set({ error: parsed.error?.message ?? "Invalid JSON" });
            return {
              ok: false,
              error: parsed.error?.message ?? "Invalid JSON",
            };
          }

          const nextSnapshot = buildSnapshot({
            prompt: snapshot.prompt,
            spec: parsed.data,
            source: "manual",
            model: snapshot.model,
            demoMode: snapshot.demoMode,
          });

          set((state) => ({
            ...pushHistory(state, nextSnapshot),
            error: null,
          }));

          return { ok: true };
        },
        resetToExample: (exampleId) => {
          const example = EXAMPLE_PROMPTS.find((item) => item.id === exampleId);
          if (!example) {
            return;
          }

          set({
            draftPrompt: example.prompt,
          });
        },
        undo: () =>
          set((state) => {
            const previous = state.past[state.past.length - 1];
            if (!previous) {
              return state;
            }

            return {
              snapshot: previous,
              past: state.past.slice(0, -1),
              future: [state.snapshot, ...state.future].slice(0, 20),
              jsonEditorValue: formatSpec(previous.spec),
              nodePositionOverrides: {},
              layoutVersion: state.layoutVersion + 1,
              selection: { kind: null, id: null },
              recentPrompts: state.recentPrompts,
              draftPrompt: previous.prompt,
              ui: state.ui,
              lastLayoutDiagnostics: state.lastLayoutDiagnostics,
              isGenerating: false,
              error: null,
            };
          }),
        redo: () =>
          set((state) => {
            const next = state.future[0];
            if (!next) {
              return state;
            }

            return {
              snapshot: next,
              past: [...state.past, state.snapshot].slice(-20),
              future: state.future.slice(1),
              jsonEditorValue: formatSpec(next.spec),
              nodePositionOverrides: {},
              layoutVersion: state.layoutVersion + 1,
              selection: { kind: null, id: null },
              recentPrompts: state.recentPrompts,
              draftPrompt: next.prompt,
              ui: state.ui,
              lastLayoutDiagnostics: state.lastLayoutDiagnostics,
              isGenerating: false,
              error: null,
            };
          }),
      };
    },
    {
      name: PERSISTENCE_KEYS.workspace,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        snapshot: state.snapshot,
        past: state.past,
        future: state.future,
        draftPrompt: state.draftPrompt,
        recentPrompts: state.recentPrompts,
        ui: state.ui,
        jsonEditorValue: state.jsonEditorValue,
      }),
    },
  ),
);
