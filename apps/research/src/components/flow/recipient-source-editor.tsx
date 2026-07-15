import {
  getEmailQuestionsForSurvey,
  type EmailRecipientSource,
} from "@pinio/shared";
import { Input, Label } from "@pinio/ui";
import { FlowSelect } from "./flow-fields";

type SurveyOption = { id: string; title: string };

type RecipientSourceEditorProps = {
  source: EmailRecipientSource;
  metadataKeys: string[];
  surveys: SurveyOption[];
  onChange: (source: EmailRecipientSource) => void;
};

export function RecipientSourceEditor({
  source,
  metadataKeys,
  surveys,
  onChange,
}: RecipientSourceEditorProps) {
  const sourceType = source.type;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        <Label htmlFor="recipient-source-type">E-mailadres van</Label>
        <FlowSelect
          id="recipient-source-type"
          value={sourceType}
          onChange={(e) => {
            const type = e.target.value as EmailRecipientSource["type"];
            if (type === "metadata") {
              onChange({ type: "metadata", key: metadataKeys[0] ?? "email" });
            } else if (type === "fixed") {
              onChange({ type: "fixed", email: "" });
            } else {
              const firstSurvey = surveys[0];
              const firstQuestion = firstSurvey
                ? getEmailQuestionsForSurvey(firstSurvey.id)[0]
                : undefined;
              onChange({
                type: "survey_answer",
                surveyId: firstSurvey?.id ?? "",
                questionId: firstQuestion?.id ?? "",
              });
            }
          }}
        >
          <option value="metadata">Metadata van deelnemer</option>
          <option value="survey_answer">Antwoord uit eerdere vragenlijst</option>
          <option value="fixed">Vast e-mailadres</option>
        </FlowSelect>
      </div>

      {sourceType === "metadata" && (
        <div className="flex flex-col gap-2">
          <Label htmlFor="recipient-metadata-key">Metadataveld</Label>
          <FlowSelect
            id="recipient-metadata-key"
            value={source.key}
            onChange={(e) => onChange({ type: "metadata", key: e.target.value })}
          >
            {metadataKeys.length === 0 ? (
              <option value="email">email</option>
            ) : (
              metadataKeys.map((key) => (
                <option key={key} value={key}>
                  {key}
                </option>
              ))
            )}
          </FlowSelect>
          <p className="text-xs text-muted-foreground">
            Het e-mailadres wordt opgehaald uit de metadata van de deelnemer.
          </p>
        </div>
      )}

      {sourceType === "survey_answer" && (
        <>
          <div className="flex flex-col gap-2">
            <Label htmlFor="recipient-answer-survey">Vragenlijst</Label>
            <FlowSelect
              id="recipient-answer-survey"
              value={source.surveyId}
              onChange={(e) => {
                const surveyId = e.target.value;
                const firstQuestion = getEmailQuestionsForSurvey(surveyId)[0];
                onChange({
                  type: "survey_answer",
                  surveyId,
                  questionId: firstQuestion?.id ?? "",
                });
              }}
            >
              <option value="">Selecteer vragenlijst</option>
              {surveys.map((survey) => (
                <option key={survey.id} value={survey.id}>
                  {survey.title}
                </option>
              ))}
            </FlowSelect>
          </div>
          {source.surveyId && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="recipient-answer-question">Vraag</Label>
              <FlowSelect
                id="recipient-answer-question"
                value={source.questionId}
                onChange={(e) =>
                  onChange({
                    type: "survey_answer",
                    surveyId: source.surveyId,
                    questionId: e.target.value,
                  })
                }
              >
                <option value="">Selecteer vraag</option>
                {getEmailQuestionsForSurvey(source.surveyId).map((question) => (
                  <option key={question.id} value={question.id}>
                    {question.label}
                  </option>
                ))}
              </FlowSelect>
              <p className="text-xs text-muted-foreground">
                Alleen e-mailvragen worden getoond. Het antwoord van de deelnemer op deze vraag
                wordt gebruikt als ontvanger.
              </p>
            </div>
          )}
        </>
      )}

      {sourceType === "fixed" && (
        <div className="flex flex-col gap-2">
          <Label htmlFor="recipient-fixed-email">E-mailadres</Label>
          <Input
            id="recipient-fixed-email"
            type="email"
            value={source.email}
            onChange={(e) => onChange({ type: "fixed", email: e.target.value })}
            placeholder="bijv. hr@bedrijf.nl"
          />
          <p className="text-xs text-muted-foreground">
            Alle uitnodigingen vanuit deze node gaan naar dit vaste adres.
          </p>
        </div>
      )}
    </div>
  );
}
