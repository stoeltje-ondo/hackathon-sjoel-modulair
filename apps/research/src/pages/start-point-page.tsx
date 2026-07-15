import { useApp } from "@pinio/app-context";
import {
  buildStartPointLink,
  formatMetadataEntries,
  getEntryActionsForStartPoint,
  getStartPointById,
  getStartPointMetadataFields,
  getStartPointMetadataValues,
  MOCK_AUTOMATIONS,
} from "@pinio/shared";
import { Badge, Button, Card, CardContent, Input, Label } from "@pinio/ui";
import { ArrowLeft, Copy, Link2, UserPlus } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AddParticipantForm } from "../components/add-participant-form";
import { MetadataEditor, MetadataFieldsEditor } from "../components/metadata-editor";
import { useResearch } from "../hooks/use-research";

const statusLabels = {
  uitgenodigd: "Uitgenodigd",
  bezig: "Bezig",
  voltooid: "Voltooid",
} as const;

export function StartPointPage() {
  const { researchId } = useResearch();
  const { startPointId } = useParams();
  const { startPoints, participants, updateStartPoint, addParticipant } = useApp();

  const startPoint = getStartPointById(startPointId ?? "", startPoints);
  const entryActions = startPoint
    ? getEntryActionsForStartPoint(startPoint.id, MOCK_AUTOMATIONS)
    : [];
  const startPointParticipants = participants.filter(
    (participant) => participant.startPointId === startPointId,
  );

  const [showAddForm, setShowAddForm] = useState(false);

  if (!startPoint || startPoint.researchId !== researchId) {
    return null;
  }

  const Icon = startPoint.type === "link" ? Link2 : UserPlus;
  const link = buildStartPointLink(researchId, startPoint.id);
  const metadataFields = getStartPointMetadataFields(startPoint);
  const metadataValues = getStartPointMetadataValues(startPoint);

  return (
    <div className="max-w-2xl flex flex-col gap-4">
      <Link
        to={`/onderzoek/${researchId}/traject`}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Flow
      </Link>

      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold">{startPoint.name}</h2>
          <p className="text-sm text-muted-foreground">
            {startPoint.type === "link"
              ? "Via de link worden deelnemers aangemaakt met de gedeelde metadata hieronder."
              : "Definieer welke metadata je per deelnemer nodig hebt en voeg deelnemers handmatig toe."}
          </p>
        </div>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-5 pt-6">
          <div className="flex flex-col gap-2">
            <Label htmlFor="start-point-name">Naam</Label>
            <Input
              id="start-point-name"
              value={startPoint.name}
              onChange={(e) => updateStartPoint(startPoint.id, { name: e.target.value })}
              className="text-sm"
            />
          </div>

          {startPoint.type === "link" ? (
            <MetadataEditor
              value={metadataValues}
              onChange={(metadata) => updateStartPoint(startPoint.id, { metadata })}
            />
          ) : (
            <MetadataFieldsEditor
              value={metadataFields}
              onChange={(fields) => updateStartPoint(startPoint.id, { metadataFields: fields })}
            />
          )}

          {startPoint.type === "link" && (
            <div className="flex flex-col gap-2 border-t pt-5">
              <Label>Link</Label>
              <div className="flex gap-2">
                <Input readOnly value={link} className="font-mono text-sm" />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void navigator.clipboard.writeText(link)}
                >
                  <Copy className="h-4 w-4" />
                  Kopieer
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Via deze link worden deelnemers aangemaakt met de metadata hierboven.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {startPoint.type === "handmatig" && (
        <Card>
          <CardContent className="flex flex-col gap-4 pt-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">Deelnemers</p>
                <p className="text-xs text-muted-foreground">
                  {startPointParticipants.length === 0
                    ? "Nog geen deelnemers via dit beginpunt."
                    : `${startPointParticipants.length} deelnemer${startPointParticipants.length === 1 ? "" : "s"}`}
                </p>
              </div>
              {!showAddForm && (
                <Button size="sm" onClick={() => setShowAddForm(true)}>
                  <UserPlus className="h-4 w-4" />
                  Toevoegen
                </Button>
              )}
            </div>

            {showAddForm && (
              <AddParticipantForm
                metadataFields={metadataFields}
                researchId={researchId}
                startPointId={startPoint.id}
                onAdd={(participant) => {
                  addParticipant(participant);
                  setShowAddForm(false);
                }}
                onCancel={() => setShowAddForm(false)}
              />
            )}

            {startPointParticipants.length > 0 && (
              <div className="flex flex-col gap-2">
                {startPointParticipants.map((participant) => (
                  <div
                    key={participant.id}
                    className="flex flex-col gap-2 rounded-lg border px-4 py-3"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex flex-col gap-0.5">
                        <p className="text-sm font-medium">{participant.name}</p>
                        {participant.email && (
                          <p className="text-xs text-muted-foreground">{participant.email}</p>
                        )}
                      </div>
                      <Badge
                        variant={participant.status === "voltooid" ? "success" : "secondary"}
                      >
                        {statusLabels[participant.status]}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {formatMetadataEntries(participant.metadata).map(([key, value]) => (
                        <Badge key={key} variant="outline" className="font-normal">
                          {key}: {value}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {entryActions.length > 0 && (
        <Card>
          <CardContent className="flex flex-col gap-3 py-4">
            <p className="text-sm font-medium">Eerste actie</p>
            {entryActions.map((automation) => (
              <Link
                key={automation.id}
                to={`/onderzoek/${researchId}/traject/acties/${automation.id}`}
                className="flex items-center justify-between rounded-lg border px-4 py-3 text-sm transition-colors hover:bg-accent/50"
              >
                <span>{automation.name}</span>
                <Badge variant="secondary">Bewerken</Badge>
              </Link>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
