import { useApp } from "@pinio/app-context";
import { buildStartPointLink, DEFAULT_RECIPIENT_SOURCE, getSurveysForResearch, parseRecipientSource } from "@pinio/shared";
import { Badge, Button, Input, Label, Switch, cn } from "@pinio/ui";
import {
  Copy,
  Maximize2,
  Plus,
  Save,
  Settings,
  Trash2,
  UserPlus,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import {
  buildDefaultFlowPreview,
  getLinkStartPointSubtitle,
  getUitnodigingNodeSubtitle,
} from "../components/flow/flow-defaults";
import { RecipientSourceEditor } from "../components/flow/recipient-source-editor";
import { FlowSelect, FlowTextarea } from "../components/flow/flow-fields";
import {
  getStartPointIcon,
  getStartPointKind,
  getStartPointMetadata,
  getStartPointMetadataFields,
  getMetadataKeysFromStartPoints,
  getUpstreamStartPointNodes,
  nodeTypes,
  startPointKindLabels,
  type Connection,
  type FlowNode,
  type FlowStatus,
  type NodeType,
  type StartPointKind,
} from "../components/flow/flow-types";
import { AddParticipantDialog } from "../components/add-participant-dialog";
import { ImportParticipantsCsvButton } from "../components/import-participants-csv-button";
import { MetadataEditor, MetadataFieldsEditor } from "../components/metadata-editor";
import { useResearch } from "../hooks/use-research";

function getBezierPath(from: { x: number; y: number }, to: { x: number; y: number }) {
  const dx = to.x - from.x;
  const controlX = dx * 0.5;
  return `M ${from.x} ${from.y} C ${from.x + controlX} ${from.y}, ${to.x - controlX} ${to.y}, ${to.x} ${to.y}`;
}

export function FlowBuilderPage() {
  const { researchId, research } = useResearch();
  const { participants, addParticipant } = useApp();
  const canvasRef = useRef<HTMLDivElement>(null);
  const addNodeUiRef = useRef<HTMLDivElement>(null);
  const surveys = getSurveysForResearch(researchId);
  const defaultFlow = useMemo(() => buildDefaultFlowPreview(surveys), [surveys]);

  const [flowName, setFlowName] = useState(research.title || "Traject flow");
  const [flowStatus] = useState<FlowStatus>("active");
  const [nodes, setNodes] = useState<FlowNode[]>(() => defaultFlow.nodes);
  const [connections, setConnections] = useState<Connection[]>(() => defaultFlow.connections);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [showNodePanel, setShowNodePanel] = useState(false);
  const [connectingFrom, setConnectingFrom] = useState<{
    nodeId: string;
    handle: "default" | "yes" | "no";
  } | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [participantDialogNodeId, setParticipantDialogNodeId] = useState<string | null>(null);

  const getNodeParticipantCount = useCallback(
    (nodeId: string) =>
      participants.filter(
        (participant) =>
          participant.researchId === researchId && participant.startPointId === nodeId,
      ).length,
    [participants, researchId],
  );

  const participantDialogNode = participantDialogNodeId
    ? nodes.find((node) => node.id === participantDialogNodeId)
    : null;

  useEffect(() => {
    if (!showNodePanel) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (addNodeUiRef.current?.contains(target)) {
        return;
      }
      setShowNodePanel(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [showNodePanel]);

  const getNodeCenter = (nodeId: string, side: "left" | "right" | "yes" | "no") => {
    const node = nodes.find((n) => n.id === nodeId);
    if (!node) {
      return { x: 0, y: 0 };
    }

    const nodeWidth = 220;
    const nodeHeight = node.type === "condition" ? 100 : 80;

    if (side === "left") {
      return { x: node.x, y: node.y + nodeHeight / 2 };
    }
    if (side === "right") {
      return { x: node.x + nodeWidth, y: node.y + nodeHeight / 2 };
    }
    if (side === "yes") {
      return { x: node.x + nodeWidth, y: node.y + 30 };
    }
    if (side === "no") {
      return { x: node.x + nodeWidth, y: node.y + 70 };
    }
    return { x: node.x + nodeWidth / 2, y: node.y + nodeHeight / 2 };
  };

  const handleNodeMouseDown = (e: MouseEvent, nodeId: string) => {
    e.stopPropagation();
    const node = nodes.find((n) => n.id === nodeId);
    if (!node) {
      return;
    }

    setSelectedNode(nodeId);
    setIsDragging(true);
    setDragOffset({
      x: (e.clientX - pan.x) / zoom - node.x,
      y: (e.clientY - pan.y) / zoom - node.y,
    });
  };

  const handleCanvasMouseDown = (e: MouseEvent) => {
    const onNode = (e.target as HTMLElement).closest("[data-flow-node]");
    const shouldPan =
      e.button === 1 || (e.button === 0 && e.altKey) || (e.button === 0 && !onNode);

    if (shouldPan) {
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (rect) {
        setMousePos({
          x: (e.clientX - rect.left - pan.x) / zoom,
          y: (e.clientY - rect.top - pan.y) / zoom,
        });
      }

      if (isPanning) {
        setPan({
          x: e.clientX - panStart.x,
          y: e.clientY - panStart.y,
        });
        return;
      }

      if (!isDragging || !selectedNode) {
        return;
      }

      setNodes((prev) =>
        prev.map((node) =>
          node.id === selectedNode
            ? {
                ...node,
                x: (e.clientX - pan.x) / zoom - dragOffset.x,
                y: (e.clientY - pan.y) / zoom - dragOffset.y,
              }
            : node,
        ),
      );
    },
    [isDragging, isPanning, selectedNode, zoom, dragOffset, pan, panStart],
  );

  const handleMouseUp = () => {
    setIsDragging(false);
    setIsPanning(false);
  };

  const addNode = (type: NodeType) => {
    const newNode: FlowNode = {
      id: `node-${Date.now()}`,
      type,
      x: 300 + Math.random() * 200,
      y: 200 + Math.random() * 100,
      data:
        type === "start_point"
          ? { startPointType: "handmatig", name: "Nieuw beginpunt", metadataFields: [] }
          : type === "uitnodiging"
            ? { recipientSource: DEFAULT_RECIPIENT_SOURCE, template: "uitnodiging" }
            : type === "delay"
              ? { amount: 7, unit: "days" }
              : type === "condition"
                ? { field: "sentiment", operator: "equals", value: "positive" }
                : {},
    };
    setNodes((prev) => [...prev, newNode]);
    setSelectedNode(newNode.id);
    setShowNodePanel(false);
  };

  const updateNodeData = (nodeId: string, data: Record<string, unknown>) => {
    setNodes((prev) =>
      prev.map((node) =>
        node.id === nodeId ? { ...node, data: { ...node.data, ...data } } : node,
      ),
    );
  };

  const deleteNode = (nodeId: string) => {
    setNodes((prev) => prev.filter((n) => n.id !== nodeId));
    setConnections((prev) => prev.filter((c) => c.from !== nodeId && c.to !== nodeId));
    setSelectedNode(null);
  };

  const startConnection = (nodeId: string, handle: "default" | "yes" | "no") => {
    setConnectingFrom({ nodeId, handle });
  };

  const completeConnection = (toNodeId: string) => {
    if (!connectingFrom || connectingFrom.nodeId === toNodeId) {
      setConnectingFrom(null);
      return;
    }

    const exists = connections.some(
      (c) =>
        c.from === connectingFrom.nodeId &&
        c.to === toNodeId &&
        c.fromHandle === connectingFrom.handle,
    );
    if (!exists) {
      setConnections((prev) => [
        ...prev,
        {
          id: `conn-${Date.now()}`,
          from: connectingFrom.nodeId,
          to: toNodeId,
          fromHandle: connectingFrom.handle,
        },
      ]);
    }
    setConnectingFrom(null);
  };

  const resetCanvas = () => {
    const flow = buildDefaultFlowPreview(surveys);
    setNodes(flow.nodes);
    setConnections(flow.connections);
    setSelectedNode(null);
    setConnectingFrom(null);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const selectedNodeData = nodes.find((n) => n.id === selectedNode);

  const uitnodigingMetadataKeys = useMemo(() => {
    if (!selectedNodeData || selectedNodeData.type !== "uitnodiging") {
      return ["email"];
    }
    const upstreamStartPoints = getUpstreamStartPointNodes(selectedNodeData.id, nodes, connections);
    return getMetadataKeysFromStartPoints(upstreamStartPoints);
  }, [selectedNodeData, nodes, connections]);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <style>{`@keyframes flow-dash { to { stroke-dashoffset: -12; } }`}</style>

      <div className="flex w-full flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-background px-4 py-2.5">
        <div className="flex items-center gap-3">
          <Input
            value={flowName}
            onChange={(e) => setFlowName(e.target.value)}
            className="h-8 w-64 border-transparent bg-transparent px-2 text-sm font-medium hover:bg-secondary/50 focus:bg-secondary/50"
          />
          <Badge
            variant={
              flowStatus === "active" ? "success" : flowStatus === "paused" ? "warning" : "secondary"
            }
          >
            {flowStatus === "active" ? "Actief" : flowStatus === "paused" ? "Gepauzeerd" : "Concept"}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={resetCanvas}>
            Leeg canvas
          </Button>
          <Button size="sm">
            <Save className="h-3 w-3" />
            Opslaan
          </Button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border bg-muted/30">
        <div className="flex flex-1 overflow-hidden">
          <div
            ref={canvasRef}
            className="relative flex-1 overflow-hidden"
          onMouseDown={handleCanvasMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onClick={() => {
            if (!isDragging && !isPanning) {
              setSelectedNode(null);
            }
            setConnectingFrom(null);
          }}
        >
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: "radial-gradient(circle, hsl(var(--border)) 1px, transparent 1px)",
              backgroundSize: `${24 * zoom}px ${24 * zoom}px`,
              backgroundPosition: `${pan.x}px ${pan.y}px`,
            }}
          />

          <svg className="pointer-events-none absolute inset-0" width="100%" height="100%" style={{ overflow: "visible" }}>
            <defs>
              <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                <polygon points="0 0, 8 3, 0 6" fill="rgba(120,120,130,0.6)" />
              </marker>
              <marker id="arrowhead-active" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                <polygon points="0 0, 8 3, 0 6" fill="hsl(var(--primary))" />
              </marker>
            </defs>
            <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
              {connections.map((conn) => {
                const fromNode = nodes.find((n) => n.id === conn.from);
                const toNode = nodes.find((n) => n.id === conn.to);
                if (!fromNode || !toNode) {
                  return null;
                }

                const fromPos = getNodeCenter(
                  conn.from,
                  fromNode.type === "condition" ? (conn.fromHandle as "yes" | "no") : "right",
                );
                const toPos = getNodeCenter(conn.to, "left");
                const path = getBezierPath(fromPos, toPos);
                const isSelected = selectedNode === conn.from || selectedNode === conn.to;
                const isYes = conn.fromHandle === "yes";
                const isNo = conn.fromHandle === "no";

                let strokeColor = "rgba(100,116,139,0.5)";
                let glowColor = "rgba(0,0,0,0.06)";
                if (isSelected) {
                  strokeColor = "hsl(var(--primary))";
                  glowColor = "rgba(99,102,241,0.2)";
                } else if (isYes) {
                  strokeColor = "rgb(34,197,94)";
                  glowColor = "rgba(34,197,94,0.15)";
                } else if (isNo) {
                  strokeColor = "rgb(239,68,68)";
                  glowColor = "rgba(239,68,68,0.15)";
                }

                return (
                  <g key={conn.id}>
                    <path d={path} fill="none" strokeWidth={8} stroke={glowColor} strokeLinecap="round" />
                    <path
                      d={path}
                      fill="none"
                      strokeWidth={2.5}
                      stroke={strokeColor}
                      strokeLinecap="round"
                      markerEnd={isSelected ? "url(#arrowhead-active)" : "url(#arrowhead)"}
                    />
                  </g>
                );
              })}

              {connectingFrom && (
                <g>
                  {(() => {
                    const fromNode = nodes.find((n) => n.id === connectingFrom.nodeId);
                    if (!fromNode) {
                      return null;
                    }
                    const fromPos = getNodeCenter(
                      connectingFrom.nodeId,
                      fromNode.type === "condition"
                        ? (connectingFrom.handle as "yes" | "no")
                        : "right",
                    );
                    const previewPath = getBezierPath(fromPos, mousePos);
                    const previewColor =
                      connectingFrom.handle === "yes"
                        ? "rgb(34,197,94)"
                        : connectingFrom.handle === "no"
                          ? "rgb(239,68,68)"
                          : "hsl(var(--primary))";

                    return (
                      <>
                        <path
                          d={previewPath}
                          fill="none"
                          strokeWidth={10}
                          stroke={
                            connectingFrom.handle === "yes"
                              ? "rgba(34,197,94,0.2)"
                              : connectingFrom.handle === "no"
                                ? "rgba(239,68,68,0.2)"
                                : "rgba(99,102,241,0.2)"
                          }
                          strokeLinecap="round"
                        />
                        <path
                          d={previewPath}
                          fill="none"
                          strokeWidth={2.5}
                          stroke={previewColor}
                          strokeLinecap="round"
                          strokeDasharray="8 4"
                          style={{ animation: "flow-dash 0.5s linear infinite" }}
                        />
                        <circle cx={mousePos.x} cy={mousePos.y} r={8} fill={previewColor} opacity={0.3} />
                        <circle cx={mousePos.x} cy={mousePos.y} r={4} fill={previewColor} />
                      </>
                    );
                  })()}
                </g>
              )}
            </g>
          </svg>

          <div style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, transformOrigin: "0 0" }}>
            {nodes.map((node) => {
              const nodeType = nodeTypes.find((t) => t.type === node.type);
              if (!nodeType) {
                return null;
              }
              const Icon =
                node.type === "start_point" ? getStartPointIcon(getStartPointKind(node)) : nodeType.icon;
              const isSelected = selectedNode === node.id;

              return (
                <div
                  key={node.id}
                  data-flow-node
                  className={cn(
                    "absolute w-[220px] cursor-move select-none rounded-xl border bg-card shadow-sm transition-shadow",
                    isSelected ? "border-primary shadow-lg shadow-primary/10" : "hover:border-border/80",
                  )}
                  style={{ left: node.x, top: node.y }}
                  onMouseDown={(e) => handleNodeMouseDown(e, node.id)}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedNode(node.id);
                    if (connectingFrom && connectingFrom.nodeId !== node.id) {
                      completeConnection(node.id);
                    }
                  }}
                >
                  {node.type !== "start_point" && (
                    <div
                      className={cn(
                        "absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 cursor-pointer rounded-full border-[3px] bg-card transition-all duration-150",
                        connectingFrom
                          ? "scale-125 border-primary bg-primary/20 shadow-lg shadow-primary/30"
                          : "border-border hover:scale-110 hover:border-primary hover:bg-primary/10",
                      )}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (connectingFrom) {
                          completeConnection(node.id);
                        }
                      }}
                    >
                      {connectingFrom && <div className="absolute inset-1 animate-pulse rounded-full bg-primary" />}
                    </div>
                  )}

                  {node.type !== "condition" && (
                    <div
                      className={cn(
                        "absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 cursor-pointer rounded-full border-[3px] transition-all duration-150",
                        connectingFrom?.nodeId === node.id
                          ? "scale-125 border-primary bg-primary shadow-lg shadow-primary/30"
                          : "border-border bg-card hover:scale-110 hover:border-primary hover:bg-primary/10",
                      )}
                      onClick={(e) => {
                        e.stopPropagation();
                        startConnection(node.id, "default");
                      }}
                    >
                      {connectingFrom?.nodeId === node.id && (
                        <div className="absolute inset-0 animate-ping rounded-full bg-primary/50" />
                      )}
                    </div>
                  )}

                  {node.type === "condition" && (
                    <>
                      <div
                        className="group absolute -right-3 top-[28px] flex cursor-pointer items-center gap-1"
                        onClick={(e) => {
                          e.stopPropagation();
                          startConnection(node.id, "yes");
                        }}
                      >
                        <div
                          className={cn(
                            "h-6 w-6 rounded-full border-[3px] transition-all duration-150",
                            connectingFrom?.nodeId === node.id && connectingFrom.handle === "yes"
                              ? "scale-125 border-green-500 bg-green-500 shadow-lg shadow-green-500/30"
                              : "border-green-400 bg-card group-hover:scale-110 group-hover:border-green-500 group-hover:bg-green-500/10",
                          )}
                        >
                          {connectingFrom?.nodeId === node.id && connectingFrom.handle === "yes" && (
                            <div className="absolute inset-0 animate-ping rounded-full bg-green-500/50" />
                          )}
                        </div>
                        <span className="rounded-md bg-green-500/10 px-1.5 py-0.5 text-xs font-semibold text-green-600 opacity-0 transition-opacity group-hover:opacity-100">
                          Ja
                        </span>
                      </div>
                      <div
                        className="group absolute -right-3 top-[68px] flex cursor-pointer items-center gap-1"
                        onClick={(e) => {
                          e.stopPropagation();
                          startConnection(node.id, "no");
                        }}
                      >
                        <div
                          className={cn(
                            "h-6 w-6 rounded-full border-[3px] transition-all duration-150",
                            connectingFrom?.nodeId === node.id && connectingFrom.handle === "no"
                              ? "scale-125 border-red-500 bg-red-500 shadow-lg shadow-red-500/30"
                              : "border-red-400 bg-card group-hover:scale-110 group-hover:border-red-500 group-hover:bg-red-500/10",
                          )}
                        >
                          {connectingFrom?.nodeId === node.id && connectingFrom.handle === "no" && (
                            <div className="absolute inset-0 animate-ping rounded-full bg-red-500/50" />
                          )}
                        </div>
                        <span className="rounded-md bg-red-500/10 px-1.5 py-0.5 text-xs font-semibold text-red-600 opacity-0 transition-opacity group-hover:opacity-100">
                          Nee
                        </span>
                      </div>
                    </>
                  )}

                  <div className="p-3">
                    <div className="flex items-center gap-2.5">
                      <div className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-lg", nodeType.color)}>
                        <Icon className="h-4 w-4 text-white" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-foreground">
                          {node.type === "start_point"
                            ? ((node.data.name as string) || nodeType.label)
                            : nodeType.label}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {node.type === "uitnodiging"
                            ? getUitnodigingNodeSubtitle(node, surveys)
                            : node.type === "delay"
                              ? `${node.data.amount} ${node.data.unit === "days" ? "dagen" : node.data.unit === "hours" ? "uur" : "minuten"}`
                              : node.type === "condition"
                                ? `${node.data.field} ${node.data.operator} ${node.data.value}`
                                : node.type === "start_point" &&
                                    getStartPointKind(node) === "link"
                                  ? getLinkStartPointSubtitle(node, surveys)
                                  : node.type === "start_point" &&
                                      getStartPointKind(node) === "handmatig"
                                    ? (() => {
                                        const count = getNodeParticipantCount(node.id);
                                        return count === 0
                                          ? "Handmatig · Geen deelnemers"
                                          : `Handmatig · ${count} deelnemer${count === 1 ? "" : "s"}`;
                                      })()
                                  : node.type === "start_point"
                                    ? startPointKindLabels[getStartPointKind(node)]
                                    : nodeType.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {connectingFrom && (
            <div className="absolute left-1/2 top-4 flex -translate-x-1/2 items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-4 py-2 shadow-sm backdrop-blur-sm">
              <div className="h-2 w-2 animate-pulse rounded-full bg-primary" />
              <span className="text-sm font-medium text-primary">Klik op een node om te verbinden</span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="ml-1 h-7 w-7 text-primary hover:bg-primary/20 hover:text-primary"
                onClick={() => setConnectingFrom(null)}
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}

          <div
            className="absolute bottom-6 right-6 flex items-center rounded-lg border border-border bg-card p-1 shadow-sm"
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => setZoom((z) => Math.max(0.25, z - 0.25))}
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </Button>
            <span className="min-w-[40px] text-center text-xs font-medium text-muted-foreground">
              {Math.round(zoom * 100)}%
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => setZoom((z) => Math.min(2, z + 0.25))}
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => {
                setZoom(1);
                setPan({ x: 0, y: 0 });
              }}
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div ref={addNodeUiRef} className="absolute bottom-6 left-6">
            {showNodePanel && (
              <div className="absolute bottom-[calc(100%+1.5rem)] left-0 w-64 rounded-xl border border-border bg-card p-4 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm font-semibold text-foreground">Node toevoegen</p>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => setShowNodePanel(false)}
                  >
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </div>
                <div className="flex flex-col gap-1">
                  {nodeTypes.map((type) => (
                    <button
                      key={type.type}
                      type="button"
                      onClick={() => addNode(type.type)}
                      className="flex w-full items-center gap-3 rounded-lg p-2.5 text-left transition-colors hover:bg-secondary"
                    >
                      <div className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-lg", type.color)}>
                        <type.icon className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{type.label}</p>
                        <p className="text-xs text-muted-foreground">{type.description}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <Button
              onClick={() => setShowNodePanel(true)}
              className="h-12 w-12 rounded-full shadow-lg"
              size="icon"
            >
              <Plus className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {selectedNodeData && (
          <div className="w-80 overflow-y-auto border-l border-border bg-card">
            <div className="sticky top-0 flex items-center justify-between border-b border-border bg-card px-4 py-3">
              <div className="flex items-center gap-2">
                <Settings className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-semibold text-foreground">Eigenschappen</span>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => setSelectedNode(null)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex flex-col gap-4 p-4">
              <div className="flex items-center gap-3">
                {(() => {
                  const nodeType = nodeTypes.find((t) => t.type === selectedNodeData.type);
                  if (!nodeType) {
                    return null;
                  }
                  const Icon =
                    selectedNodeData.type === "start_point"
                      ? getStartPointIcon(getStartPointKind(selectedNodeData))
                      : nodeType.icon;
                  return (
                    <>
                      <div className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-lg", nodeType.color)}>
                        <Icon className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{nodeType.label}</p>
                        <p className="text-sm text-muted-foreground">{nodeType.description}</p>
                      </div>
                    </>
                  );
                })()}
              </div>

              <div className="h-px bg-border" />

              {selectedNodeData.type === "start_point" && (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="start-point-name">Naam</Label>
                    <Input
                      id="start-point-name"
                      value={(selectedNodeData.data.name as string) || ""}
                      onChange={(e) => updateNodeData(selectedNodeData.id, { name: e.target.value })}
                      placeholder="Bijv. Algemene link"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="start-point-type">Type beginpunt</Label>
                    <FlowSelect
                      id="start-point-type"
                      value={getStartPointKind(selectedNodeData)}
                      onChange={(e) => {
                        const nextType = e.target.value as StartPointKind;
                        updateNodeData(selectedNodeData.id, {
                          startPointType: nextType,
                          ...(nextType === "handmatig"
                            ? { metadataFields: getStartPointMetadataFields(selectedNodeData), metadata: undefined }
                            : { metadata: getStartPointMetadata(selectedNodeData), metadataFields: undefined }),
                        });
                      }}
                    >
                      <option value="handmatig">Handmatig</option>
                      <option value="link">Link</option>
                    </FlowSelect>
                    <p className="text-xs text-muted-foreground">
                      {getStartPointKind(selectedNodeData) === "link"
                        ? "Elke deelnemer die via de link binnenkomt krijgt deze metadata mee."
                        : "Definieer welke metadata je per deelnemer nodig hebt bij handmatig toevoegen."}
                    </p>
                  </div>

                  <div className="h-px bg-border" />

                  {getStartPointKind(selectedNodeData) === "link" && (
                    <>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="start-point-survey">Vragenlijst</Label>
                        <FlowSelect
                          id="start-point-survey"
                          value={(selectedNodeData.data.surveyId as string) || ""}
                          onChange={(e) =>
                            updateNodeData(selectedNodeData.id, { surveyId: e.target.value })
                          }
                        >
                          <option value="">Selecteer vragenlijst</option>
                          {surveys.map((survey) => (
                            <option key={survey.id} value={survey.id}>
                              {survey.title}
                            </option>
                          ))}
                        </FlowSelect>
                        <p className="text-xs text-muted-foreground">
                          De vragenlijst die respondenten via deze link invullen.
                        </p>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="start-point-link">Link</Label>
                        <div className="flex gap-2">
                          <Input
                            id="start-point-link"
                            readOnly
                            value={buildStartPointLink(researchId, selectedNodeData.id)}
                            className="font-mono text-sm"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() =>
                              void navigator.clipboard.writeText(
                                buildStartPointLink(researchId, selectedNodeData.id),
                              )
                            }
                          >
                            <Copy className="h-4 w-4" />
                            Kopieer
                          </Button>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Via deze link worden deelnemers aangemaakt met de metadata hieronder.
                        </p>
                      </div>
                      <div className="h-px bg-border" />
                    </>
                  )}

                  {getStartPointKind(selectedNodeData) === "link" ? (
                    <MetadataEditor
                      value={getStartPointMetadata(selectedNodeData)}
                      onChange={(metadata) => updateNodeData(selectedNodeData.id, { metadata })}
                    />
                  ) : (
                    <MetadataFieldsEditor
                      value={getStartPointMetadataFields(selectedNodeData)}
                      onChange={(metadataFields) =>
                        updateNodeData(selectedNodeData.id, { metadataFields })
                      }
                    />
                  )}

                  {getStartPointKind(selectedNodeData) === "handmatig" && (
                    <>
                      <div className="h-px bg-border" />
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium">Deelnemers</p>
                          <p className="text-xs text-muted-foreground">
                            {(() => {
                              const count = getNodeParticipantCount(selectedNodeData.id);
                              return count === 0
                                ? "Nog geen deelnemers via dit beginpunt."
                                : `${count} deelnemer${count === 1 ? "" : "s"}`;
                            })()}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <ImportParticipantsCsvButton
                            metadataFields={getStartPointMetadataFields(selectedNodeData)}
                            researchId={researchId}
                            startPointId={selectedNodeData.id}
                            onImport={(importedParticipants) => {
                              importedParticipants.forEach(addParticipant);
                            }}
                          />
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => setParticipantDialogNodeId(selectedNodeData.id)}
                          >
                            <UserPlus className="h-4 w-4" />
                            Toevoegen
                          </Button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}

              {selectedNodeData.type === "condition" && (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="condition-field">Veld</Label>
                    <FlowSelect
                      id="condition-field"
                      defaultValue={(selectedNodeData.data.field as string) || "sentiment"}
                    >
                      <option value="sentiment">Sentiment</option>
                      <option value="nps_score">NPS Score</option>
                      <option value="completion_rate">Voltooiingspercentage</option>
                      <option value="response_time">Reactietijd</option>
                    </FlowSelect>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="condition-operator">Operator</Label>
                    <FlowSelect
                      id="condition-operator"
                      defaultValue={(selectedNodeData.data.operator as string) || "equals"}
                    >
                      <option value="equals">Is gelijk aan</option>
                      <option value="not_equals">Is niet gelijk aan</option>
                      <option value="greater_than">Groter dan</option>
                      <option value="less_than">Kleiner dan</option>
                      <option value="contains">Bevat</option>
                    </FlowSelect>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="condition-value">Waarde</Label>
                    <Input
                      id="condition-value"
                      defaultValue={(selectedNodeData.data.value as string) || ""}
                      placeholder="Bijv. positive, 8, ..."
                    />
                  </div>
                </div>
              )}

              {selectedNodeData.type === "delay" && (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="delay-amount">Wachttijd</Label>
                    <div className="flex gap-2">
                      <Input
                        id="delay-amount"
                        type="number"
                        defaultValue={(selectedNodeData.data.amount as number) || 7}
                        className="flex-1"
                      />
                      <FlowSelect
                        defaultValue={(selectedNodeData.data.unit as string) || "days"}
                        className="h-9 w-28"
                      >
                        <option value="minutes">Minuten</option>
                        <option value="hours">Uren</option>
                        <option value="days">Dagen</option>
                        <option value="weeks">Weken</option>
                      </FlowSelect>
                    </div>
                  </div>
                  <div className="flex items-center justify-between rounded-lg bg-secondary/50 px-3 py-2.5">
                    <div>
                      <p className="text-sm font-medium text-foreground">Alleen werkdagen</p>
                      <p className="text-xs text-muted-foreground">Sla weekenden over</p>
                    </div>
                    <Switch />
                  </div>
                </div>
              )}

              {selectedNodeData.type === "uitnodiging" && (
                <div className="flex flex-col gap-4">
                  <RecipientSourceEditor
                    source={parseRecipientSource(selectedNodeData.data)}
                    metadataKeys={uitnodigingMetadataKeys}
                    surveys={surveys}
                    onChange={(recipientSource) =>
                      updateNodeData(selectedNodeData.id, { recipientSource })
                    }
                  />
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="uitnodiging-survey">Vragenlijst</Label>
                    <FlowSelect
                      id="uitnodiging-survey"
                      value={(selectedNodeData.data.surveyId as string) || ""}
                      onChange={(e) =>
                        updateNodeData(selectedNodeData.id, { surveyId: e.target.value })
                      }
                    >
                      <option value="">Selecteer vragenlijst</option>
                      {surveys.map((survey) => (
                        <option key={survey.id} value={survey.id}>
                          {survey.title}
                        </option>
                      ))}
                    </FlowSelect>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="uitnodiging-template">Template</Label>
                    <FlowSelect
                      id="uitnodiging-template"
                      value={(selectedNodeData.data.template as string) || "uitnodiging"}
                      onChange={(e) =>
                        updateNodeData(selectedNodeData.id, { template: e.target.value })
                      }
                    >
                      <option value="uitnodiging">Uitnodiging</option>
                      <option value="follow_up">Follow-up</option>
                      <option value="reminder">Herinnering</option>
                      <option value="thank_you">Bedankt</option>
                    </FlowSelect>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="uitnodiging-subject">Onderwerp</Label>
                    <Input
                      id="uitnodiging-subject"
                      value={(selectedNodeData.data.subject as string) || ""}
                      onChange={(e) =>
                        updateNodeData(selectedNodeData.id, { subject: e.target.value })
                      }
                      placeholder="Onderwerp van de uitnodiging"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="uitnodiging-content">Inhoud</Label>
                    <FlowTextarea id="uitnodiging-content" placeholder="Inhoud van de uitnodiging..." />
                  </div>
                </div>
              )}

              <div className="h-px bg-border" />

              {selectedNodeData.type !== "start_point" && (
                <Button
                  variant="outline"
                  className="w-full gap-2 border-destructive/30 text-destructive hover:bg-destructive hover:text-destructive-foreground"
                  onClick={() => deleteNode(selectedNodeData.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Node verwijderen
                </Button>
              )}
            </div>
          </div>
        )}
        </div>
      </div>

      {participantDialogNode &&
        getStartPointKind(participantDialogNode) === "handmatig" && (
          <AddParticipantDialog
            open
            onClose={() => setParticipantDialogNodeId(null)}
            metadataFields={getStartPointMetadataFields(participantDialogNode)}
            researchId={researchId}
            startPointId={participantDialogNode.id}
            participants={participants}
            onAdd={addParticipant}
          />
        )}
    </div>
  );
}
