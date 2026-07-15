import type { Survey } from "@pinio/shared";
import { Button, Card, CardContent, CardHeader, CardTitle, cn } from "@pinio/ui";
import { useEffect, useState } from "react";

type SelectEntrySurveyDialogProps = {
  open: boolean;
  surveys: Survey[];
  defaultSurveyId?: string;
  onCancel: () => void;
  onConfirm: (surveyId: string) => void;
};

export function SelectEntrySurveyDialog({
  open,
  surveys,
  defaultSurveyId,
  onCancel,
  onConfirm,
}: SelectEntrySurveyDialogProps) {
  const [selectedSurveyId, setSelectedSurveyId] = useState("");

  useEffect(() => {
    if (open) {
      setSelectedSurveyId(defaultSurveyId ?? surveys[0]?.id ?? "");
    }
  }, [open, defaultSurveyId, surveys]);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-base">Kies je vragenlijst</CardTitle>
          <p className="text-sm text-muted-foreground">
            Dit onderzoek heeft meerdere vragenlijsten. Welke wordt je hoofdvragenlijst?
          </p>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            {surveys.map((survey) => (
              <button
                key={survey.id}
                type="button"
                onClick={() => setSelectedSurveyId(survey.id)}
                className={cn(
                  "flex w-full rounded-lg border px-4 py-3 text-left text-sm transition-colors",
                  selectedSurveyId === survey.id
                    ? "border-primary bg-primary/5"
                    : "hover:bg-accent",
                )}
              >
                {survey.title}
              </button>
            ))}
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onCancel}>
              Annuleren
            </Button>
            <Button onClick={() => onConfirm(selectedSurveyId)} disabled={!selectedSurveyId}>
              Bevestigen
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
