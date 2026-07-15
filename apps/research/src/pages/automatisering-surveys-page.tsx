import { useApp } from "@pinio/app-context";
import { getSurveyById, getSurveysForResearch } from "@pinio/shared";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from "@pinio/ui";
import { ArrowLeft, Plus } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useResearch } from "../hooks/use-research";

const QUESTIONS = [
  "Hoe tevreden bent u over uw werk?",
  "Wat gaat goed in de organisatie?",
  "Wat kan beter?",
];

export function AutomatiseringSurveysPage() {
  const { researchId } = useResearch();
  const { getResearchEntrySurveyId } = useApp();
  const entrySurveyId = getResearchEntrySurveyId(researchId);
  const surveys = getSurveysForResearch(researchId);

  return (
    <div className="max-w-2xl flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium">Vragenlijsten</h2>
        <Button variant="outline" size="sm">
          <Plus className="h-4 w-4" />
          Nieuw
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        {surveys.map((survey) => (
          <Link
            key={survey.id}
            to={`/onderzoek/${researchId}/traject/vragenlijsten/${survey.id}`}
          >
            <Card className="transition-colors hover:bg-accent/50">
              <CardHeader className="flex flex-row items-center justify-between py-4">
                <CardTitle className="text-base">{survey.title}</CardTitle>
                {survey.id === entrySurveyId && <Badge variant="secondary">Start</Badge>}
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function AutomatiseringSurveyPage() {
  const { researchId } = useResearch();
  const { getResearchEntrySurveyId } = useApp();
  const { surveyId } = useParams();
  const survey = getSurveyById(surveyId ?? "");
  const entrySurveyId = getResearchEntrySurveyId(researchId);

  if (!survey || survey.researchId !== researchId) {
    return null;
  }

  return (
    <div className="max-w-2xl flex flex-col gap-4">
      <Link
        to={`/onderzoek/${researchId}/traject/vragenlijsten`}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Vragenlijsten
      </Link>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold">{survey.title}</h2>
          {survey.id === entrySurveyId && <Badge variant="secondary">Start</Badge>}
        </div>
        <Button variant="outline">Bewerken</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Vragen</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {QUESTIONS.map((question, index) => (
            <div key={index} className="rounded-lg border px-4 py-3 text-sm">
              {index + 1}. {question}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
