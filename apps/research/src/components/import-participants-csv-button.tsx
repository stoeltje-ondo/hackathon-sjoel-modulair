import type { Participant } from "@pinio/shared";
import { Button } from "@pinio/ui";
import { FileUp } from "lucide-react";
import { useRef, useState, type ChangeEvent } from "react";
import { parseParticipantsCsv } from "../lib/parse-participants-csv";

type ImportParticipantsCsvButtonProps = {
  metadataFields: string[];
  researchId: string;
  startPointId: string;
  onImport: (participants: Omit<Participant, "id">[]) => void;
  disabled?: boolean;
  size?: "default" | "sm" | "lg" | "icon";
  variant?: "default" | "outline" | "ghost" | "secondary";
};

export function ImportParticipantsCsvButton({
  metadataFields,
  researchId,
  startPointId,
  onImport,
  disabled = false,
  size = "sm",
  variant = "outline",
}: ImportParticipantsCsvButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    const { participants, errors } = parseParticipantsCsv(
      await file.text(),
      metadataFields,
      researchId,
      startPointId,
    );

    if (participants.length > 0) {
      onImport(participants);
      setFeedback(
        `${participants.length} deelnemer${participants.length === 1 ? "" : "s"} geïmporteerd.`,
      );
    } else {
      setFeedback(null);
    }

    if (errors.length > 0) {
      setFeedback(errors.slice(0, 3).join(" "));
    }
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <input
        ref={inputRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={(event) => void handleFileChange(event)}
      />
      <Button
        type="button"
        size={size}
        variant={variant}
        disabled={disabled || metadataFields.length === 0}
        onClick={() => inputRef.current?.click()}
      >
        <FileUp className="h-4 w-4" />
        CSV importeren
      </Button>
      {feedback && <p className="max-w-56 text-right text-xs text-muted-foreground">{feedback}</p>}
    </div>
  );
}
