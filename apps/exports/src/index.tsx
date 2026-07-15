import { useApp } from "@pinio/app-context";
import { Button } from "@pinio/ui";
import { Download } from "lucide-react";

type ExportActionsProps = {
  formats: string[];
};

function ExportActions({ formats }: ExportActionsProps) {
  const { activeModules } = useApp();

  if (!activeModules.includes("exports")) {
    return null;
  }

  return (
    <div className="flex gap-2">
      {formats.map((format) => (
        <Button key={format} variant="outline" size="sm">
          <Download className="h-4 w-4" />
          {format}
        </Button>
      ))}
    </div>
  );
}

export function ResponseExportActions() {
  return <ExportActions formats={["CSV", "Excel"]} />;
}

export function DashboardExportActions() {
  return <ExportActions formats={["PDF"]} />;
}
