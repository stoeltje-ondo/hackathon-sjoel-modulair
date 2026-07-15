import type { Participant } from "@pinio/shared";
import { formatMetadataEntries } from "@pinio/shared";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from "@pinio/ui";
import { X } from "lucide-react";
import { AddParticipantForm } from "./add-participant-form";
import { ImportParticipantsCsvButton } from "./import-participants-csv-button";

type AddParticipantDialogProps = {
  open: boolean;
  onClose: () => void;
  metadataFields: string[];
  researchId: string;
  startPointId: string;
  participants: Participant[];
  onAdd: (participant: Omit<Participant, "id">) => void;
};

const statusLabels = {
  uitgenodigd: "Uitgenodigd",
  bezig: "Bezig",
  voltooid: "Voltooid",
} as const;

export function AddParticipantDialog({
  open,
  onClose,
  metadataFields,
  researchId,
  startPointId,
  participants,
  onAdd,
}: AddParticipantDialogProps) {
  if (!open) {
    return null;
  }

  const startPointParticipants = participants.filter(
    (participant) =>
      participant.researchId === researchId && participant.startPointId === startPointId,
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <Card className="flex max-h-[90vh] w-full max-w-lg flex-col">
        <CardHeader className="flex shrink-0 flex-row items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <CardTitle className="text-base">Deelnemers toevoegen</CardTitle>
            <p className="text-sm text-muted-foreground">
              Vul de metadata per deelnemer in. Ze worden via dit beginpunt in het traject gezet.
            </p>
          </div>
          <Button type="button" variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent className="flex flex-col gap-5 overflow-y-auto">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              Importeer een CSV met kolomnamen die overeenkomen met de metadatavelden.
            </p>
            <ImportParticipantsCsvButton
              metadataFields={metadataFields}
              researchId={researchId}
              startPointId={startPointId}
              onImport={(importedParticipants) => {
                importedParticipants.forEach(onAdd);
              }}
            />
          </div>

          <AddParticipantForm
            metadataFields={metadataFields}
            researchId={researchId}
            startPointId={startPointId}
            onAdd={onAdd}
            onCancel={onClose}
          />

          {startPointParticipants.length > 0 && (
            <div className="flex flex-col gap-2 border-t pt-4">
              <p className="text-sm font-medium">
                {startPointParticipants.length} deelnemer
                {startPointParticipants.length === 1 ? "" : "s"}
              </p>
              <div className="flex flex-col gap-2">
                {startPointParticipants.map((participant) => (
                  <div
                    key={participant.id}
                    className="flex flex-col gap-2 rounded-lg border px-3 py-2.5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{participant.name}</p>
                        {participant.email && (
                          <p className="truncate text-xs text-muted-foreground">{participant.email}</p>
                        )}
                      </div>
                      <Badge
                        variant={participant.status === "voltooid" ? "success" : "secondary"}
                        className="shrink-0"
                      >
                        {statusLabels[participant.status]}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {formatMetadataEntries(participant.metadata).map(([key, value]) => (
                        <Badge key={key} variant="outline" className="font-normal">
                          {key}: {value}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
