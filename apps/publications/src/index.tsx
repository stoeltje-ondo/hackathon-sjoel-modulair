import { MOCK_PUBLICATIONS } from "@pinio/shared";
import { Button, Card, CardContent, CardHeader, CardTitle } from "@pinio/ui";
import { Copy, Plus } from "lucide-react";
import { Link, Route, Routes } from "react-router-dom";

function PublicationListPage() {
  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Publiceren</h1>
        <Button>
          <Plus className="h-4 w-4" />
          Nieuw
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        {MOCK_PUBLICATIONS.map((publication) => (
          <Link key={publication.id} to={`/publiceren/${publication.id}`}>
            <Card className="transition-colors hover:bg-accent/50">
              <CardHeader className="py-4">
                <CardTitle className="text-base">{publication.title}</CardTitle>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

function PublicationDetailPage() {
  const embedCode = `<iframe src="https://pinio.nl/embed/nps" width="100%" height="400"></iframe>`;

  return (
    <div className="max-w-2xl flex flex-col gap-4 p-8">
      <h1 className="text-2xl font-bold">NPS score website</h1>
      <Card>
        <CardContent className="flex flex-col gap-4 pt-6">
          <pre className="overflow-x-auto rounded-lg bg-muted p-4 text-xs">{embedCode}</pre>
          <Button variant="outline" className="w-full">
            <Copy className="h-4 w-4" />
            Kopieer embed code
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export function PublicationsRoutes() {
  return (
    <Routes>
      <Route index element={<PublicationListPage />} />
      <Route path=":id" element={<PublicationDetailPage />} />
      <Route path="nieuw" element={<PublicationDetailPage />} />
    </Routes>
  );
}
