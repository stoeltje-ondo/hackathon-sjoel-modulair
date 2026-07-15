import { RESEARCH_TYPE_LABELS } from "@pinio/shared";
import { useApp } from "@pinio/app-context";
import { Badge, Button, cn } from "@pinio/ui";
import { ClipboardList, Link, Share2, Users, Workflow } from "lucide-react";
import { useState } from "react";
import { NavLink, Navigate, Outlet } from "react-router-dom";
import { ShareResearchDialog } from "../components/share-research-dialog";
import { useResearch } from "../hooks/use-research";

function ResearchDefaultRedirect() {
  const researchState = useResearch();
  if (researchState.unauthorized) {
    return <Navigate to="/onderzoek" replace />;
  }

  const { researchType } = researchState;
  return <Navigate to={researchType === "traject" ? "traject" : "vragenlijst"} replace />;
}

export function ResearchLayout() {
  const researchState = useResearch();
  if (researchState.unauthorized) {
    return <Navigate to="/onderzoek" replace />;
  }

  const { research, researchType } = researchState;
  const { activeModules, canShareResearch } = useApp();
  const [shareOpen, setShareOpen] = useState(false);
  const isTraject = researchType === "traject";

  const primaryTab = isTraject
    ? { to: "traject", label: "Traject", icon: Workflow, end: false }
    : { to: "vragenlijst", label: "Vragenlijst", icon: ClipboardList, moduleId: "surveys" as const };

  const tabs = [
    primaryTab,
    ...(isTraject
      ? []
      : [{ to: "distributie", label: "Distributie", icon: Link }]),
    { to: "respondenten", label: "Respondenten", icon: Users, moduleId: "respondents" as const },
  ].filter((tab) => !("moduleId" in tab) || activeModules.includes(tab.moduleId));

  return (
    <div className="flex min-h-0 flex-1 flex-col px-8 pt-8">
      <div className="mb-6 flex shrink-0 items-center justify-between gap-4">
        <div className="flex w-fit items-center gap-3">
          <h1 className="text-2xl font-bold">{research.title}</h1>
          <Badge variant={isTraject ? "default" : "secondary"}>
            {RESEARCH_TYPE_LABELS[researchType]}
          </Badge>
        </div>

        <Button type="button" variant="outline" onClick={() => setShareOpen(true)}>
          <Share2 className="h-4 w-4" />
          Delen
        </Button>
      </div>

      <ShareResearchDialog
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        researchId={research.id}
        canManage={canShareResearch(research.id)}
      />

      <nav className="mb-8 inline-flex w-fit shrink-0 rounded-lg bg-muted p-1">
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={"end" in tab ? tab.end : true}
            className={({ isActive }) =>
              cn(
                "inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-background text-foreground shadow"
                  : "text-muted-foreground hover:text-foreground",
              )
            }
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </NavLink>
        ))}
      </nav>

      <div className="flex min-h-0 flex-1 flex-col pb-8">
        <Outlet />
      </div>
    </div>
  );
}

export { ResearchDefaultRedirect };
