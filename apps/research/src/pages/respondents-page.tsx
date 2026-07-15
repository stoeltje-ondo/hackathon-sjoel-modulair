import {
  formatMetadataEntries,
  getStartPointById,
  MOCK_ANSWERS,
  MOCK_RESPONDENTS,
  MOCK_START_POINTS,
} from "@pinio/shared";
import { Badge, Card, CardContent } from "@pinio/ui";
import { ResponseExportActions } from "@pinio/exports";
import { Link, useParams } from "react-router-dom";
import { useResearch } from "../hooks/use-research";

export function RespondentsPage() {
  const { researchId } = useResearch();
  const respondents = MOCK_RESPONDENTS.filter((respondent) => respondent.researchId === researchId);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <ResponseExportActions />
      </div>

      <Card>
        <CardContent className="divide-y p-0">
          {respondents.map((respondent) => {
            const startPoint = respondent.startPointId
              ? getStartPointById(respondent.startPointId, MOCK_START_POINTS)
              : undefined;

            return (
              <Link
                key={respondent.id}
                to={`/onderzoek/${researchId}/respondenten/${respondent.id}`}
                className="block px-4 py-3 transition-colors hover:bg-accent"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm font-medium">{respondent.email}</span>
                  <Badge variant={respondent.status === "voltooid" ? "success" : "warning"}>
                    {respondent.status}
                  </Badge>
                </div>
                {startPoint && (
                  <p className="mt-1 text-xs text-muted-foreground">Via {startPoint.name}</p>
                )}
                {respondent.metadata && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {formatMetadataEntries(respondent.metadata).map(([key, value]) => (
                      <Badge key={key} variant="outline" className="font-normal">
                        {key}: {value}
                      </Badge>
                    ))}
                  </div>
                )}
              </Link>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}

export function RespondentDetailPage() {
  const { researchId } = useResearch();
  const { respondentId } = useParams();
  const respondent =
    MOCK_RESPONDENTS.find((item) => item.id === respondentId && item.researchId === researchId) ??
    MOCK_RESPONDENTS[0];
  const answers = MOCK_ANSWERS[respondentId ?? "1"] ?? MOCK_ANSWERS["1"];
  const startPoint = respondent.startPointId
    ? getStartPointById(respondent.startPointId, MOCK_START_POINTS)
    : undefined;

  return (
    <div className="max-w-2xl flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">{respondent.email}</p>
        {startPoint && (
          <p className="text-xs text-muted-foreground">Binnengekomen via {startPoint.name}</p>
        )}
        {respondent.metadata && (
          <div className="flex flex-wrap gap-1.5">
            {formatMetadataEntries(respondent.metadata).map(([key, value]) => (
              <Badge key={key} variant="outline" className="font-normal">
                {key}: {value}
              </Badge>
            ))}
          </div>
        )}
      </div>

      {answers.map((answer, index) => (
        <Card key={index}>
          <CardContent className="flex flex-col gap-2 pt-6">
            <div className="text-sm font-medium">{answer.question}</div>
            <div className="text-sm text-muted-foreground">{answer.answer}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
