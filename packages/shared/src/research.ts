export type ResearchType = "simpel" | "traject";

export const RESEARCH_TYPE_LABELS: Record<ResearchType, string> = {
  simpel: "Simpel",
  traject: "Traject",
};

export const RESEARCH_TYPE_DESCRIPTIONS: Record<ResearchType, string> = {
  simpel: "Eén vragenlijst delen via link of e-mail",
  traject: "Deelnemers uitnodigen en door stappen leiden",
};

export function getResearchType(research: { type: ResearchType }): ResearchType {
  return research.type;
}

export function getTrajectSummary(
  researchId: string,
  participants: readonly { researchId: string }[],
  startPoints: readonly { researchId: string }[],
) {
  return {
    participantCount: participants.filter((participant) => participant.researchId === researchId)
      .length,
    startPointCount: startPoints.filter((startPoint) => startPoint.researchId === researchId)
      .length,
  };
}
