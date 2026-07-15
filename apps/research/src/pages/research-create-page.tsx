import { useApp } from "@pinio/app-context";
import { type ResearchType } from "@pinio/shared";
import { Button, Card, CardContent, Input, Label } from "@pinio/ui";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ResearchTypePicker } from "../components/research-type-picker";

export function ResearchCreatePage() {
  const { createResearch, activeModules } = useApp();
  const navigate = useNavigate();
  const trajectAvailable = activeModules.includes("automations");
  const [title, setTitle] = useState("");
  const [type, setType] = useState<ResearchType>("simpel");

  const handleCreate = () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      return;
    }

    const researchType = type === "traject" && trajectAvailable ? "traject" : "simpel";
    const id = createResearch(trimmedTitle, researchType);
    navigate(`/onderzoek/${id}/${researchType === "traject" ? "traject" : "vragenlijst"}`);
  };

  return (
    <div className="p-8">
      <div className="mx-auto max-w-md flex flex-col gap-6">
        <Link
          to="/onderzoek"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Onderzoeken
        </Link>

        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold">Nieuw onderzoek</h1>
          <p className="text-sm text-muted-foreground">
            Kies het type. Dit kun je later niet meer wijzigen.
          </p>
        </div>

        <Card>
          <CardContent className="flex flex-col gap-5 pt-6">
            <ResearchTypePicker
              value={type}
              trajectAvailable={trajectAvailable}
              onChange={setType}
            />

            <div className="flex flex-col gap-2">
              <Label htmlFor="title">Titel</Label>
              <Input
                id="title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Medewerkerstevredenheid 2026"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <Button variant="outline" asChild>
                <Link to="/onderzoek">Annuleren</Link>
              </Button>
              <Button onClick={handleCreate} disabled={!title.trim()}>
                Aanmaken
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
