import type { Automation, StartPoint } from "./index";

export function getStartPointsForResearch(researchId: string, startPoints: StartPoint[]) {
  return startPoints.filter((startPoint) => startPoint.researchId === researchId);
}

export function getStartPointById(id: string, startPoints: StartPoint[]) {
  return startPoints.find((startPoint) => startPoint.id === id);
}

export function getEntryActionsForStartPoint(startPointId: string, automations: Automation[]) {
  return automations.filter(
    (automation) => automation.trigger === "start_point" && automation.startPointId === startPointId,
  );
}

export function getFollowUpActions(automations: Automation[]) {
  return automations.filter((automation) => automation.trigger === "survey_completed");
}

export function buildStartPointLink(researchId: string, startPointId: string) {
  return `https://pinio.nl/v/${researchId}/${startPointId}`;
}

export function formatMetadataEntries(metadata: Record<string, string>) {
  return Object.entries(metadata);
}

export function getStartPointMetadataFields(startPoint: StartPoint): string[] {
  return startPoint.metadataFields ?? [];
}

export function getStartPointMetadataValues(startPoint: StartPoint): Record<string, string> {
  return startPoint.metadata ?? {};
}
