import { MOCK_SURVEYS, PageHeader } from "@pinio/shared";
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Label } from "@pinio/ui";
import { Plus } from "lucide-react";
import { Link, Route, Routes, useNavigate, useParams } from "react-router-dom";

function SurveyListPage() {
  return (
    <div className="p-8">
      <PageHeader
        title="Vragenlijsten"
        description="Beheer uw onderzoeksformulieren"
        actions={
          <Button asChild>
            <Link to="/vragenlijsten/nieuw">
              <Plus className="h-4 w-4" />
              Nieuwe vragenlijst
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4">
        {MOCK_SURVEYS.map((survey) => (
          <Link key={survey.id} to={`/vragenlijsten/${survey.id}`}>
            <Card className="transition-colors hover:bg-accent/50">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>{survey.title}</CardTitle>
                  <CardDescription>
                    {survey.responses} responses · bijgewerkt {survey.updatedAt}
                  </CardDescription>
                </div>
                <Badge variant={survey.status === "actief" ? "success" : survey.status === "concept" ? "warning" : "secondary"}>
                  {survey.status}
                </Badge>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

function SurveyDetailPage() {
  const { id } = useParams();
  const survey = MOCK_SURVEYS.find((s) => s.id === id) ?? MOCK_SURVEYS[0];

  return (
    <div className="p-8">
      <PageHeader
        title={survey.title}
        description={`Status: ${survey.status} · ${survey.responses} responses`}
        actions={
          <div className="flex gap-2">
            <Button variant="outline">Bewerken</Button>
            <Button>Publiceren</Button>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Vragen</CardTitle>
            <CardDescription>Overzicht van vragen in deze vragenlijst</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {[
              "Hoe tevreden bent u over uw werk?",
              "Wat gaat goed in de organisatie?",
              "Wat kan beter?",
              "Hoe waarschijnlijk beveelt u ons aan als werkgever?",
            ].map((q, i) => (
              <div key={i} className="flex items-start gap-3 rounded-lg border p-4">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-muted text-xs font-medium">
                  {i + 1}
                </span>
                <div>
                  <div className="font-medium">{q}</div>
                  <div className="text-sm text-muted-foreground">
                    {i === 0 || i === 3 ? "Schaal 1-10" : i === 1 ? "Meerkeuze" : "Open tekst"}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Statistieken</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div>
              <div className="text-2xl font-bold">{survey.responses}</div>
              <div className="text-sm text-muted-foreground">Totaal responses</div>
            </div>
            <div>
              <div className="text-2xl font-bold">78%</div>
              <div className="text-sm text-muted-foreground">Voltooiingspercentage</div>
            </div>
            <div>
              <div className="text-2xl font-bold">4:32</div>
              <div className="text-sm text-muted-foreground">Gem. invultijd</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function SurveyCreatePage() {
  const navigate = useNavigate();

  return (
    <div className="p-8">
      <PageHeader title="Nieuwe vragenlijst" description="Maak een nieuw onderzoeksformulier aan" />

      <Card className="max-w-2xl">
        <CardContent className="flex flex-col gap-4 pt-6">
          <div className="flex flex-col gap-2">
            <Label htmlFor="title">Titel</Label>
            <Input id="title" placeholder="Bijv. Medewerkerstevredenheid 2026" />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="description">Beschrijving</Label>
            <Input id="description" placeholder="Korte omschrijving van het onderzoek" />
          </div>
          <div className="flex gap-2 pt-4">
            <Button variant="outline" onClick={() => navigate("/vragenlijsten")}>
              Annuleren
            </Button>
            <Button onClick={() => navigate("/vragenlijsten/1")}>Aanmaken</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function SurveyDetailRoute() {
  return <SurveyDetailPage />;
}

export function SurveysRoutes() {
  return (
    <Routes>
      <Route index element={<SurveyListPage />} />
      <Route path="nieuw" element={<SurveyCreatePage />} />
      <Route path=":id" element={<SurveyDetailRoute />} />
    </Routes>
  );
}
