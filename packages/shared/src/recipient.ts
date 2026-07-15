import type { Participant, SurveyAnswer } from "./index";

export type EmailRecipientSource =
  | { type: "metadata"; key: string }
  | { type: "fixed"; email: string }
  | { type: "survey_answer"; surveyId: string; questionId: string };

export const DEFAULT_RECIPIENT_SOURCE: EmailRecipientSource = {
  type: "metadata",
  key: "email",
};

export function formatRecipientSourceLabel(
  source: EmailRecipientSource,
  surveys: { id: string; title: string }[],
  questions: { id: string; surveyId: string; label: string }[],
): string {
  switch (source.type) {
    case "metadata":
      return `Metadata: ${source.key}`;
    case "fixed":
      return source.email || "Vast e-mailadres";
    case "survey_answer": {
      const survey = surveys.find((item) => item.id === source.surveyId);
      const question = questions.find((item) => item.id === source.questionId);
      return `${survey?.title ?? "Vragenlijst"}: ${question?.label ?? "Vraag"}`;
    }
  }
}

export function resolveRecipientEmail(
  source: EmailRecipientSource,
  context: {
    participant?: Participant;
    surveyAnswers?: SurveyAnswer[];
  },
): string | undefined {
  switch (source.type) {
    case "metadata": {
      const fromMetadata = context.participant?.metadata[source.key];
      if (fromMetadata) {
        return fromMetadata;
      }
      if (source.key === "email") {
        return context.participant?.email;
      }
      return undefined;
    }
    case "fixed":
      return source.email || undefined;
    case "survey_answer": {
      const answer = context.surveyAnswers?.find((item) => item.questionId === source.questionId);
      return answer?.answer || undefined;
    }
  }
}

/** Parse recipient source from uitnodiging node data, migrating legacy `recipientMetadataKey`. */
export function parseRecipientSource(data: Record<string, unknown>): EmailRecipientSource {
  const stored = data.recipientSource as EmailRecipientSource | undefined;
  if (stored && typeof stored === "object" && "type" in stored) {
    return stored;
  }

  const legacyKey = data.recipientMetadataKey as string | undefined;
  if (legacyKey !== undefined) {
    if (legacyKey === "") {
      return { type: "fixed", email: (data.recipientEmail as string) ?? "" };
    }
    return { type: "metadata", key: legacyKey };
  }

  return DEFAULT_RECIPIENT_SOURCE;
}
