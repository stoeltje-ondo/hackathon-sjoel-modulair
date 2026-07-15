import { MOCK_DASHBOARDS } from "@pinio/shared";
import { Button, Card, CardContent, CardHeader, CardTitle } from "@pinio/ui";
import { DashboardExportActions } from "@pinio/exports";
import { Plus } from "lucide-react";
import { Link, Route, Routes } from "react-router-dom";

function DashboardListPage() {
  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dashboards</h1>
        <Button>
          <Plus className="h-4 w-4" />
          Nieuw
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        {MOCK_DASHBOARDS.map((dashboard) => (
          <Link key={dashboard.id} to={`/dashboards/${dashboard.id}`}>
            <Card className="transition-colors hover:bg-accent/50">
              <CardHeader className="py-4">
                <CardTitle className="text-base">{dashboard.title}</CardTitle>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

function DashboardDetailPage() {
  return (
    <div className="p-8">
      <div className="mb-6 flex justify-end">
        <DashboardExportActions />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-3xl">7.8</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">Gemiddelde tevredenheid</CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-3xl">142</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">Responses</CardContent>
      </Card>
      </div>
    </div>
  );
}

export function DashboardsRoutes() {
  return (
    <Routes>
      <Route index element={<DashboardListPage />} />
      <Route path=":id" element={<DashboardDetailPage />} />
    </Routes>
  );
}
