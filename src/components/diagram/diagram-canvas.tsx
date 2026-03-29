"use client";

import {
  addEdge,
  Background,
  ConnectionMode,
  Controls,
  MiniMap,
  Panel,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Connection,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useEffect, useMemo, useState } from "react";

import {
  ActorNode,
  CacheNode,
  DatabaseNode,
  ExternalApiNode,
  GatewayNode,
  GenericVendorNode,
  ObservabilityNode,
  QueueNode,
  SecurityNode,
  ServiceNode,
  StorageNode,
} from "@/components/diagram/nodes/base-architecture-node";
import { BoundaryNode } from "@/components/diagram/nodes/boundary-node";
import { ArchitectureEdge } from "@/components/diagram/edges/architecture-edge";
import { computeArchitectureLayout } from "@/features/architecture/layout";
import {
  buildFlowEdges,
  buildFlowNodes,
  type ArchitectureFlowEdge,
  type ArchitectureFlowNode,
} from "@/features/architecture/render";
import { useArchitectureStore } from "@/features/architecture/store";
import type { ArchitectureSpec } from "@/types/architecture";

const nodeTypes = {
  actor: ActorNode,
  gateway: GatewayNode,
  service: ServiceNode,
  database: DatabaseNode,
  cache: CacheNode,
  queue: QueueNode,
  storage: StorageNode,
  security: SecurityNode,
  observability: ObservabilityNode,
  externalApi: ExternalApiNode,
  genericVendor: GenericVendorNode,
  boundary: BoundaryNode,
};

const edgeTypes = {
  architectureEdge: ArchitectureEdge,
};

function CanvasScene({
  spec,
  canvasRef,
}: {
  spec: ArchitectureSpec;
  canvasRef: React.RefObject<HTMLDivElement | null>;
}) {
  const ui = useArchitectureStore((state) => state.ui);
  const layoutVersion = useArchitectureStore((state) => state.layoutVersion);
  const overrides = useArchitectureStore((state) => state.nodePositionOverrides);
  const setSelection = useArchitectureStore((state) => state.setSelection);
  const setNodePosition = useArchitectureStore((state) => state.setNodePosition);
  const addEdgeFromConnection = useArchitectureStore((state) => state.addEdgeFromConnection);
  const setLayoutDiagnostics = useArchitectureStore((state) => state.setLayoutDiagnostics);
  const [layoutReady, setLayoutReady] = useState(false);
  const [flowNodes, setFlowNodes, onNodesChange] = useNodesState<ArchitectureFlowNode>([]);
  const [flowEdges, setFlowEdges, onEdgesChange] = useEdgesState<ArchitectureFlowEdge>([]);
  const reactFlow = useReactFlow();

  const toggles = useMemo(
    () => ({
      connectorStyle: ui.connectorStyle,
      showProtocols: ui.showProtocols,
      showSecurityLabels: ui.showSecurityLabels,
      showAssumptions: ui.showAssumptions,
    }),
    [ui.connectorStyle, ui.showAssumptions, ui.showProtocols, ui.showSecurityLabels],
  );

  useEffect(() => {
    let disposed = false;

    async function runLayout() {
      setLayoutReady(false);
      const layout = await computeArchitectureLayout(spec, {
        direction: spec.metadata.direction,
        connectorStyle: ui.connectorStyle,
        snapToGrid: true,
      });
      if (disposed) {
        return;
      }

      setLayoutDiagnostics(layout.diagnostics);
      setFlowNodes(buildFlowNodes(spec, layout, toggles, overrides));
      setFlowEdges(buildFlowEdges(spec, toggles));
      setLayoutReady(true);
    }

    void runLayout();

    return () => {
      disposed = true;
    };
  }, [
    overrides,
    setFlowEdges,
    setFlowNodes,
    setLayoutDiagnostics,
    spec,
    toggles,
    ui.connectorStyle,
    layoutVersion,
  ]);

  useEffect(() => {
    if (!layoutReady || flowNodes.length === 0) {
      return;
    }

    const timeout = window.setTimeout(() => {
      reactFlow.fitView({
        duration: 400,
        padding: 0.16,
      });
    }, 80);

    return () => window.clearTimeout(timeout);
  }, [flowNodes.length, layoutReady, layoutVersion, reactFlow]);

  return (
    <div ref={canvasRef} className="h-full w-full">
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={(connection: Connection) => {
          addEdgeFromConnection(connection);
          setFlowEdges((edges) => addEdge(connection, edges));
        }}
        onSelectionChange={({ nodes, edges }) => {
          const selectedNode = nodes[0];
          const selectedEdge = edges[0];

          if (selectedNode) {
            if (selectedNode.id.startsWith("boundary-zone-")) {
              setSelection("zone", selectedNode.id.replace("boundary-zone-", ""));
              return;
            }
            if (selectedNode.id.startsWith("boundary-group-")) {
              setSelection("group", selectedNode.id.replace("boundary-group-", ""));
              return;
            }
            setSelection("node", selectedNode.id);
            return;
          }

          if (selectedEdge) {
            setSelection("edge", selectedEdge.id);
            return;
          }

          setSelection(null, null);
        }}
        onNodeDragStop={(_, node) => {
          if (node.id.startsWith("boundary-")) {
            return;
          }
          setNodePosition(node.id, node.position);
        }}
        nodeOrigin={[0, 0]}
        connectionMode={ConnectionMode.Loose}
        fitView
        minZoom={0.3}
        maxZoom={1.8}
        proOptions={{ hideAttribution: true }}
        defaultEdgeOptions={{
          type: "architectureEdge",
        }}
      >
        {ui.showGrid ? <Background gap={24} size={1} color="var(--grid-color)" /> : null}
        {ui.showMiniMap ? (
          <MiniMap
            pannable
            zoomable
            className="!rounded-[24px] !border !border-[var(--panel-border)] !bg-[var(--panel-bg)] !shadow-[0_18px_42px_rgba(15,23,42,0.12)]"
            nodeColor="rgba(37,99,235,0.38)"
            maskColor="rgba(15,23,42,0.06)"
          />
        ) : null}
        <Controls className="rf-controls" showInteractive={false} />
        {!layoutReady ? (
          <Panel position="top-right" className="pointer-events-none pr-4 pt-4">
            <div className="rounded-full border border-[var(--panel-border)] bg-[var(--panel-bg)]/88 px-3 py-2 text-xs text-[var(--text-soft)] shadow-[0_14px_32px_rgba(15,23,42,0.12)] backdrop-blur">
              Laying out graph...
            </div>
          </Panel>
        ) : null}
      </ReactFlow>
    </div>
  );
}

export function DiagramCanvas({
  spec,
  canvasRef,
}: {
  spec: ArchitectureSpec;
  canvasRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <ReactFlowProvider>
      <CanvasScene spec={spec} canvasRef={canvasRef} />
    </ReactFlowProvider>
  );
}
