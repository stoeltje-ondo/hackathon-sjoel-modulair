import type { Participant } from "@pinio/shared";
import { Button, Input, Label } from "@pinio/ui";
import { useState } from "react";
import { buildParticipantFromMetadata } from "../lib/participant-from-metadata";

type AddParticipantFormProps = {
  metadataFields: string[];
  onAdd: (participant: Omit<Participant, "id">) => void;
  onCancel?: () => void;
  researchId: string;
  startPointId: string;
};

export function AddParticipantForm({
  metadataFields,
  onAdd,
  onCancel,
  researchId,
  startPointId,
}: AddParticipantFormProps) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(metadataFields.map((field) => [field, ""])),
  );

  const updateValue = (field: string, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = () => {
    const participant = buildParticipantFromMetadata(
      metadataFields,
      values,
      researchId,
      startPointId,
    );

    if (!participant.email && metadataFields.includes("email")) {
      return;
    }

    onAdd(participant);
    setValues(Object.fromEntries(metadataFields.map((field) => [field, ""])));
  };

  const canSubmit = metadataFields.every((field) => values[field]?.trim());

  if (metadataFields.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Definieer eerst metadatavelden voordat je deelnemers kunt toevoegen.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4 rounded-lg border bg-muted/30 p-4">
      <p className="text-sm font-medium">Nieuwe deelnemer</p>

      <div className="flex flex-col gap-3">
        {metadataFields.map((field) => (
          <div key={field} className="flex flex-col gap-2">
            <Label htmlFor={`participant-${field}`}>{field}</Label>
            <Input
              id={`participant-${field}`}
              type={field === "email" ? "email" : "text"}
              value={values[field] ?? ""}
              onChange={(e) => updateValue(field, e.target.value)}
              placeholder={field === "email" ? "naam@voorbeeld.nl" : undefined}
              className="text-sm"
            />
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Annuleren
          </Button>
        )}
        <Button type="button" onClick={handleSubmit} disabled={!canSubmit}>
          Toevoegen
        </Button>
      </div>
    </div>
  );
}
