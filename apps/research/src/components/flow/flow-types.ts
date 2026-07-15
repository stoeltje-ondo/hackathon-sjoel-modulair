import type { LucideIcon } from "lucide-react";
import {
  Clock,
  Filter,
  Link2,
  Mail,
  UserPlus,
} from "lucide-react";

export type StartPointKind = "handmatig" | "link";

export type NodeType =
  | "start_point"
  | "condition"
  | "delay"
  | "uitnodiging";

export type FlowNode = {
  id: string;
  type: NodeType;
  x: number;
  y: number;
  data: Record<string, unknown>;
};

export type Connection = {
  id: string;
  from: string;
  to: string;
  fromHandle: "default" | "yes" | "no";
};

export type FlowStatus = "active" | "paused" | "draft";

export type NodeTypeConfig = {
  type: NodeType;
  label: string;
  icon: LucideIcon;
  color: string;
  description: string;
};

export const startPointKindLabels: Record<StartPointKind, string> = {
  handmatig: "Handmatig",
  link: "Link",
};

export function getStartPointKind(node: FlowNode): StartPointKind {
  return node.data.startPointType === "handmatig" ? "handmatig" : "link";
}

export function getStartPointMetadata(node: FlowNode): Record<string, string> {
  return (node.data.metadata as Record<string, string> | undefined) ?? {};
}

export function getStartPointMetadataFields(node: FlowNode): string[] {
  return (node.data.metadataFields as string[] | undefined) ?? [];
}

export function getStartPointIcon(kind: StartPointKind) {
  return kind === "link" ? Link2 : UserPlus;
}

export function getUpstreamStartPointNodes(
  nodeId: string,
  nodes: FlowNode[],
  connections: Connection[],
): FlowNode[] {
  const visited = new Set<string>();
  const result: FlowNode[] = [];

  function walk(targetId: string) {
    for (const connection of connections.filter((item) => item.to === targetId)) {
      if (visited.has(connection.from)) {
        continue;
      }
      visited.add(connection.from);

      const node = nodes.find((item) => item.id === connection.from);
      if (node?.type === "start_point") {
        result.push(node);
      }
      walk(connection.from);
    }
  }

  walk(nodeId);
  return result;
}

export function getMetadataKeysFromStartPoints(startPoints: FlowNode[]): string[] {
  const keys = new Set<string>(["email"]);

  for (const node of startPoints) {
    if (getStartPointKind(node) === "link") {
      for (const key of Object.keys(getStartPointMetadata(node))) {
        keys.add(key);
      }
    } else {
      for (const key of getStartPointMetadataFields(node)) {
        keys.add(key);
      }
    }
  }

  return Array.from(keys).sort();
}

export const nodeTypes: NodeTypeConfig[] = [
  {
    type: "start_point",
    label: "Beginpunt",
    icon: Link2,
    color: "bg-green-500",
    description: "Deelnemers aanmaken met gedeelde metadata",
  },
  { type: "condition", label: "Conditie", icon: Filter, color: "bg-amber-500", description: "Voeg logica toe" },
  { type: "delay", label: "Wachttijd", icon: Clock, color: "bg-blue-500", description: "Wacht X tijd" },
  {
    type: "uitnodiging",
    label: "Uitnodiging",
    icon: Mail,
    color: "bg-purple-500",
    description: "Verstuur een uitnodiging per e-mail",
  },
];

export const newFlowNodes: FlowNode[] = [
  {
    id: "node-1",
    type: "start_point",
    x: 200,
    y: 250,
    data: { startPointType: "link", name: "Nieuw beginpunt", metadata: {} },
  },
];
