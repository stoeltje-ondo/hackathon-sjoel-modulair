import { MOCK_ANSWERS, MOCK_RESPONDENTS, PageHeader } from "@pinio/shared";
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@pinio/ui";
import { Link, Route, Routes, useParams } from "react-router-dom";

function RespondentListPage() {
  return (
    <div className="p-8">
      <PageHeader title="Respondenten" description="Bekijk respondenten en hun antwoorden" />

      <Card>
        <CardContent className="p-0">
          <table className="w-full">
            <thead>
              <tr className="border-b text-left text-sm text-muted-foreground">
                <th className="p-4 font-medium">E-mail</th>
                <th className="p-4 font-medium">Vragenlijst</th>
                <th className="p-4 font-medium">Datum</th>
                <th className="p-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_RESPONDENTS.map((r) => (
                <tr key={r.id} className="border-b last:border-0">
                  <td className="p-4">
                    <Link to={`/respondenten/${r.id}`} className="font-medium text-primary hover:underline">
                      {r.email}
                    </Link>
                  </td>
                  <td className="p-4 text-sm">{r.surveyTitle}</td>
                  <td className="p-4 text-sm text-muted-foreground">{r.completedAt}</td>
                  <td className="p-4">
                    <Badge variant={r.status === "voltooid" ? "success" : r.status === "deels" ? "warning" : "secondary"}>
                      {r.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}

function RespondentDetailPage() {
  const { id } = useParams();
  const respondent = MOCK_RESPONDENTS.find((r) => r.id === id) ?? MOCK_RESPONDENTS[0];
  const answers = MOCK_ANSWERS[id ?? "1"] ?? MOCK_ANSWERS["1"];

  return (
    <div className="p-8">
      <PageHeader
        title={respondent.email}
        description={`${respondent.surveyTitle} · ${respondent.completedAt}`}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Antwoorden</CardTitle>
            <CardDescription>Alle gegeven antwoorden van deze respondent</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {answers.map((a, i) => (
              <div key={i} className="rounded-lg border p-4">
                <div className="mb-1 text-sm font-medium text-muted-foreground">Vraag {i + 1}</div>
                <div className="mb-2 font-medium">{a.question}</div>
                <div className="rounded-md bg-muted p-3 text-sm">{a.answer}</div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Metadata</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            <div>
              <div className="text-muted-foreground">Status</div>
              <Badge variant={respondent.status === "voltooid" ? "success" : "warning"}>{respondent.status}</Badge>
            </div>
            <div>
              <div className="text-muted-foreground">Invultijd</div>
              <div>3 min 42 sec</div>
            </div>
            <div>
              <div className="text-muted-foreground">Apparaat</div>
              <div>Desktop · Chrome</div>
            </div>
            <div>
              <div className="text-muted-foreground">IP-regio</div>
              <div>Nederland</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function RespondentsRoutes() {
  return (
    <Routes>
      <Route index element={<RespondentListPage />} />
      <Route path=":id" element={<RespondentDetailPage />} />
    </Routes>
  );
}
