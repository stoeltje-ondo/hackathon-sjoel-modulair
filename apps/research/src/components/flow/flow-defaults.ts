import { DEFAULT_RECIPIENT_SOURCE, formatRecipientSourceLabel, MOCK_SURVEY_QUESTIONS, parseRecipientSource, type Survey } from "@pinio/shared";
import type { Connection, FlowNode } from "./flow-types";
import { newFlowNodes } from "./flow-types";

const COL = {
  start: 60,
  action: 360,
} as const;

const ROW_HEIGHT = 130;
const SURVEY_BLOCK_HEIGHT = ROW_HEIGHT * 2;

export function buildDefaultFlowPreview(surveys: Survey[]): {
  nodes: FlowNode[];
  connections: Connection[];
} {
  if (surveys.length === 0) {
    return { nodes: [...newFlowNodes], connections: [] };
  }

  const nodes: FlowNode[] = [];
  const connections: Connection[] = [];

  surveys.forEach((survey, index) => {
    const blockY = 60 + index * SURVEY_BLOCK_HEIGHT;
    const linkY = blockY;
    const manualY = blockY + ROW_HEIGHT;
    const linkStartId = `sp-link-${survey.id}`;
    const manualStartId = `sp-handmatig-${survey.id}`;
    const uitnodigingId = `uitnodiging-${survey.id}`;

    nodes.push({
      id: linkStartId,
      type: "start_point",
      x: COL.start,
      y: linkY,
      data: {
        startPointType: "link",
        name: `Link — ${survey.title}`,
        metadata: {},
        surveyId: survey.id,
      },
    });

    nodes.push(
      {
        id: manualStartId,
        type: "start_point",
        x: COL.start,
        y: manualY,
        data: {
          startPointType: "handmatig",
          name: `E-mail — ${survey.title}`,
          metadataFields: ["email", "naam"],
          surveyId: survey.id,
        },
      },
      {
        id: uitnodigingId,
        type: "uitnodiging",
        x: COL.action,
        y: manualY,
        data: {
          recipientSource: DEFAULT_RECIPIENT_SOURCE,
          surveyId: survey.id,
          subject: `Uitnodiging: ${survey.title}`,
          template: "uitnodiging",
        },
      },
    );

    connections.push({
      id: `conn-${manualStartId}-${uitnodigingId}`,
      from: manualStartId,
      to: uitnodigingId,
      fromHandle: "default",
    });
  });

  return { nodes, connections };
}

export function getLinkStartPointSubtitle(node: FlowNode, surveys: Survey[]) {
  const survey = surveys.find((item) => item.id === node.data.surveyId);
  return survey?.title ?? "Selecteer vragenlijst";
}

export function getUitnodigingNodeSubtitle(node: FlowNode, surveys: Survey[]) {
  const recipientSource = parseRecipientSource(node.data);
  const recipientLabel = formatRecipientSourceLabel(recipientSource, surveys, MOCK_SURVEY_QUESTIONS);
  const survey = surveys.find((item) => item.id === node.data.surveyId);
  const subject = (node.data.subject as string) || "Uitnodiging versturen";

  if (survey) {
    return `Naar ${recipientLabel} · ${survey.title}`;
  }

  return `Naar ${recipientLabel} · ${subject}`;
}
