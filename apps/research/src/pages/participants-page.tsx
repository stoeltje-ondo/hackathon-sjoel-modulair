import { useApp } from "@pinio/app-context";
import {
  formatMetadataEntries,
  getStartPointById,
} from "@pinio/shared";
import { Badge, Button, Card, CardContent } from "@pinio/ui";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { useResearch } from "../hooks/use-research";

const statusLabels = {
  uitgenodigd: "Uitgenodigd",
  bezig: "Bezig",
  voltooid: "Voltooid",
} as const;

export function ParticipantsPage() {
  const { researchId } = useResearch();
  const { participants, startPoints } = useApp();
  const researchParticipants = participants.filter(
    (participant) => participant.researchId === researchId,
  );
  const manualStartPoints = startPoints.filter(
    (startPoint) => startPoint.researchId === researchId && startPoint.type === "handmatig",
  );

  return (
    <div className="max-w-2xl flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        Deelnemers worden aangemaakt via een beginpunt. Bij handmatige beginpunten vul je per
        deelnemer de metadata in die op het beginpunt is gedefinieerd.
      </p>

      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium">Deelnemers</h2>
        {manualStartPoints.length > 0 && (
          <Button asChild size="sm" variant="outline">
            <Link to={`/onderzoek/${researchId}/traject/startpunten/${manualStartPoints[0].id}`}>
              <Plus className="h-4 w-4" />
              Toevoegen via beginpunt
            </Link>
          </Button>
        )}
      </div>

      {researchParticipants.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            Nog geen deelnemers. Voeg ze toe via een handmatig beginpunt in de flow.
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-2">
          {researchParticipants.map((participant) => {
            const startPoint = getStartPointById(participant.startPointId, startPoints);

            return (
              <Card key={participant.id}>
                <CardContent className="flex flex-col gap-2 py-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex flex-col gap-1">
                      <p className="font-medium">{participant.name}</p>
                      <p className="text-sm text-muted-foreground">{participant.email}</p>
                    </div>
                    <Badge variant={participant.status === "voltooid" ? "success" : "secondary"}>
                      {statusLabels[participant.status]}
                    </Badge>
                  </div>
                  {startPoint && (
                    <p className="text-xs text-muted-foreground">Via {startPoint.name}</p>
                  )}
                  <div className="flex flex-wrap gap-1.5">
                    {formatMetadataEntries(participant.metadata).map(([key, value]) => (
                      <Badge key={key} variant="outline" className="font-normal">
                        {key}: {value}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function ParticipantCreatePage() {
  const { researchId } = useResearch();
  const { startPoints } = useApp();
  const manualStartPoints = startPoints.filter(
    (startPoint) => startPoint.researchId === researchId && startPoint.type === "handmatig",
  );

  return (
    <div className="max-w-md flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        Deelnemers voeg je toe via een handmatig beginpunt. Kies een beginpunt om metadata per
        deelnemer in te vullen.
      </p>

      <div className="flex flex-col gap-2">
        {manualStartPoints.map((startPoint) => (
          <Link
            key={startPoint.id}
            to={`/onderzoek/${researchId}/traject/startpunten/${startPoint.id}`}
            className="rounded-lg border px-4 py-3 text-sm transition-colors hover:bg-accent/50"
          >
            {startPoint.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
