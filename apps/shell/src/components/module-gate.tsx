import { MODULE_DEFINITIONS, type ModuleId } from "@pinio/shared";
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@pinio/ui";
import { Link } from "react-router-dom";
import { useApp } from "@pinio/app-context";

type ModuleGateProps = {
  moduleId: ModuleId;
  children: React.ReactNode;
};

export function ModuleGate({ moduleId, children }: ModuleGateProps) {
  const { activeModules } = useApp();
  const module = MODULE_DEFINITIONS.find((m) => m.id === moduleId);

  if (!activeModules.includes(moduleId)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Module niet actief</CardTitle>
            <CardDescription>
              De module <strong>{module?.name}</strong> is niet ingeschakeld voor uw organisatie.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link to="/organisatie/modules">Ga naar organisatie beheer</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return children;
}
