import { useApp } from "@pinio/app-context";
import {
  getResearchMembersForResearch,
  getResearchType,
  getTrajectSummary,
  RESEARCH_TYPE_LABELS,
  type Research,
  type ResearchType,
} from "@pinio/shared";
import { Badge, Button, Card, CardContent, cn } from "@pinio/ui";
import { ChevronRight, Plus } from "lucide-react";
import { Link } from "react-router-dom";

const statusLabels = {
  lopend: "Lopend",
  concept: "Concept",
  afgerond: "Afgerond",
} as const;

function statusVariant(status: Research["status"]) {
  if (status === "lopend") return "success";
  if (status === "concept") return "secondary";
  return "outline";
}

function typeBadgeVariant(type: ResearchType) {
  return type === "traject" ? "default" : "secondary";
}

function ResearchCard({
  research,
  participantCount,
  startPointCount,
  memberCount,
}: {
  research: Research;
  participantCount: number;
  startPointCount: number;
  memberCount: number;
}) {
  const type = getResearchType(research);
  const summary = type === "traject" ? { participantCount, startPointCount } : null;

  const subtitle =
    type === "traject"
      ? `${summary!.startPointCount} startpunten · ${summary!.participantCount} deelnemers`
      : `${research.responses} responses`;

  const sharingLabel =
    memberCount > 1 ? `Gedeeld met ${memberCount - 1} collega${memberCount - 1 === 1 ? "" : "'s"}` : null;

  return (
    <Link to={`/onderzoek/${research.id}`}>
      <Card className="group transition-all hover:border-primary/20 hover:bg-accent/40 hover:shadow-sm">
        <CardContent className="flex items-center gap-4 py-4">
          <div className="min-w-0 flex-1 flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <p className="truncate font-medium">{research.title}</p>
              <Badge variant={typeBadgeVariant(type)} className="shrink-0">
                {RESEARCH_TYPE_LABELS[type]}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">{subtitle}</p>
            {sharingLabel && <p className="text-xs text-muted-foreground">{sharingLabel}</p>}
          </div>

          <div className="flex items-center gap-3">
            <Badge variant={statusVariant(research.status)}>{statusLabels[research.status]}</Badge>
            <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function ResearchSection({
  title,
  description,
  researches,
  participants,
  startPoints,
  researchMembers,
}: {
  title: string;
  description: string;
  researches: Research[];
  participants: readonly { researchId: string }[];
  startPoints: readonly { researchId: string }[];
  researchMembers: readonly { researchId: string }[];
}) {
  if (researches.length === 0) {
    return null;
  }

  return (
    <section className="flex flex-col gap-3">
      <div>
        <h2 className="text-sm font-medium">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {researches.map((research) => {
        const summary = getTrajectSummary(research.id, participants, startPoints);

        return (
          <ResearchCard
            key={research.id}
            research={research}
            participantCount={summary.participantCount}
            startPointCount={summary.startPointCount}
            memberCount={getResearchMembersForResearch(research.id, [...researchMembers]).length}
          />
        );
      })}
    </section>
  );
}

export function ResearchListPage() {
  const { researches, participants, startPoints, researchMembers, canAccessResearch } = useApp();

  const accessibleResearches = researches.filter((research) => canAccessResearch(research.id));
  const trajectResearches = accessibleResearches.filter((research) => research.type === "traject");
  const simpleResearches = accessibleResearches.filter((research) => research.type === "simpel");

  return (
    <div className="p-8">
      <h1 className="mb-2 text-2xl font-bold">Onderzoeken</h1>
      <p className="mb-6 text-muted-foreground">
        Simpel onderzoek via link, of een traject met deelnemers en regels.
      </p>

      <div className={cn("mx-auto max-w-3xl flex flex-col gap-8")}>
        <div className="flex justify-end">
          <Button asChild>
            <Link to="/onderzoek/nieuw">
              <Plus className="h-4 w-4" />
              Nieuw
            </Link>
          </Button>
        </div>
        <ResearchSection
          title="Trajecten"
          description="Uitnodigingen, meerdere vragenlijsten en opvolgacties."
          researches={trajectResearches}
          participants={participants}
          startPoints={startPoints}
          researchMembers={researchMembers}
        />
        <ResearchSection
          title="Simpel onderzoek"
          description="Eén vragenlijst delen en responses verzamelen."
          researches={simpleResearches}
          participants={participants}
          startPoints={startPoints}
          researchMembers={researchMembers}
        />
      </div>
    </div>
  );
}
