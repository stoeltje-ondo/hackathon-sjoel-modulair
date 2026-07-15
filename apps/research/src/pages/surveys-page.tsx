import { Button, Card, CardContent, CardHeader, CardTitle, Input, Label } from "@pinio/ui";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useResearch } from "../hooks/use-research";

const QUESTIONS = [
  "Hoe tevreden bent u over uw werk?",
  "Wat gaat goed in de organisatie?",
  "Wat kan beter?",
];

export function VragenlijstPage() {
  const { entrySurvey } = useResearch();
  const [isCreating, setIsCreating] = useState(false);

  if (!entrySurvey && !isCreating) {
    return (
      <Button onClick={() => setIsCreating(true)}>
        <Plus className="h-4 w-4" />
        Vragenlijst aanmaken
      </Button>
    );
  }

  if (isCreating) {
    return (
      <Card className="max-w-md">
        <CardContent className="flex flex-col gap-4 pt-6">
          <div className="flex flex-col gap-2">
            <Label htmlFor="title">Titel</Label>
            <Input id="title" />
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsCreating(false)}>
              Annuleren
            </Button>
            <Button onClick={() => setIsCreating(false)}>Aanmaken</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="max-w-2xl flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        Bouw je vragenlijst. Deel hem via Distributie met een link of e-mailuitnodiging.
      </p>

      <div className="flex justify-end">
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
