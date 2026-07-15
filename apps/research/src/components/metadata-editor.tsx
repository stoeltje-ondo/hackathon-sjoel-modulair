import { Button, Input, Label, cn } from "@pinio/ui";
import { formatMetadataEntries } from "@pinio/shared";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";

type MetadataEditorProps = {
  value: Record<string, string>;
  onChange: (metadata: Record<string, string>) => void;
  className?: string;
};

const suggestedFields = ["email", "naam", "afdeling", "bron"] as const;

type MetadataFieldsEditorProps = {
  value: string[];
  onChange: (fields: string[]) => void;
  className?: string;
};

export function MetadataFieldsEditor({ value, onChange, className }: MetadataFieldsEditorProps) {
  const [newField, setNewField] = useState("");

  const updateField = (index: number, nextName: string) => {
    const trimmed = nextName.trim();
    if (!trimmed) {
      onChange(value.filter((_, i) => i !== index));
      return;
    }
    const next = [...value];
    next[index] = trimmed;
    onChange(next);
  };

  const removeField = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  const addField = (field: string) => {
    const trimmed = field.trim();
    if (!trimmed || value.includes(trimmed)) {
      return;
    }
    onChange([...value, trimmed]);
    setNewField("");
  };

  const unusedSuggestions = suggestedFields.filter((field) => !value.includes(field));

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex flex-col gap-1">
        <Label>Metadatavelden</Label>
        <p className="text-[11px] leading-relaxed text-muted-foreground">
          Definieer welke gegevens je per deelnemer nodig hebt. Bij het toevoegen vul je de
          waarden in; ze worden niet vooraf op het beginpunt gezet.
        </p>
      </div>

      {value.length === 0 ? (
        <p className="rounded-lg border border-dashed px-3 py-4 text-center text-xs text-muted-foreground">
          Nog geen velden gedefinieerd. Voeg velden toe die je per deelnemer wilt vastleggen.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {value.map((field, index) => (
            <div key={`${field}-${index}`} className="flex gap-2">
              <Input
                value={field}
                onChange={(e) => updateField(index, e.target.value)}
                className="h-9 flex-1 text-[13px]"
                placeholder="Veldnaam"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-9 w-9 shrink-0"
                onClick={() => removeField(index)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <Input
          value={newField}
          onChange={(e) => setNewField(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addField(newField);
            }
          }}
          className="h-9 flex-1 text-[13px]"
          placeholder="Nieuw veld, bijv. afdeling"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-9 shrink-0 gap-1.5"
          onClick={() => addField(newField)}
        >
          <Plus className="h-3.5 w-3.5" />
          Toevoegen
        </Button>
      </div>

      {unusedSuggestions.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {unusedSuggestions.map((field) => (
            <button
              key={field}
              type="button"
              onClick={() => addField(field)}
              className="rounded-full border px-2.5 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              + {field}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function MetadataFieldBadges({
  fields,
  max = 3,
  className,
}: {
  fields: string[];
  max?: number;
  className?: string;
}) {
  if (fields.length === 0) {
    return null;
  }

  const visible = fields.slice(0, max);
  const remaining = fields.length - visible.length;

  return (
    <div className={cn("flex flex-wrap gap-1", className)}>
      {visible.map((field) => (
        <span
          key={field}
          className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground"
        >
          {field}
        </span>
      ))}
      {remaining > 0 && (
        <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
          +{remaining}
        </span>
      )}
    </div>
  );
}

export function MetadataEditor({ value, onChange, className }: MetadataEditorProps) {
  const entries = formatMetadataEntries(value);
  const [newKey, setNewKey] = useState("");

  const updateEntry = (oldKey: string, nextKey: string, nextValue: string) => {
    const next = { ...value };
    if (oldKey !== nextKey) {
      delete next[oldKey];
    }
    if (nextKey.trim()) {
      next[nextKey.trim()] = nextValue;
    }
    onChange(next);
  };

  const removeEntry = (key: string) => {
    const next = { ...value };
    delete next[key];
    onChange(next);
  };

  const addEntry = (key: string) => {
    const trimmed = key.trim();
    if (!trimmed || trimmed in value) {
      return;
    }
    onChange({ ...value, [trimmed]: "" });
    setNewKey("");
  };

  const unusedSuggestions = suggestedFields.filter((field) => !(field in value));

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex flex-col gap-1">
        <Label>Metadata</Label>
        <p className="text-[11px] leading-relaxed text-muted-foreground">
          Gedeelde gegevens voor elke deelnemer via dit beginpunt. Gebruik voor voorwaarden in
          vragenlijsten, contactgegevens en later in dashboards of analyses.
        </p>
      </div>

      {entries.length === 0 ? (
        <p className="rounded-lg border border-dashed px-3 py-4 text-center text-xs text-muted-foreground">
          Nog geen metadata. Voeg velden toe die op elke deelnemer van toepassing zijn.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {entries.map(([key, fieldValue]) => (
            <div key={key} className="grid grid-cols-[1fr_1fr_auto] gap-2">
              <Input
                value={key}
                onChange={(e) => updateEntry(key, e.target.value, fieldValue)}
                className="h-9 text-[13px]"
                placeholder="Veld"
              />
              <Input
                value={fieldValue}
                onChange={(e) => updateEntry(key, key, e.target.value)}
                className="h-9 text-[13px]"
                placeholder="Waarde"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-9 w-9 shrink-0"
                onClick={() => removeEntry(key)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <Input
          value={newKey}
          onChange={(e) => setNewKey(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addEntry(newKey);
            }
          }}
          className="h-9 flex-1 text-[13px]"
          placeholder="Nieuw veld, bijv. afdeling"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-9 shrink-0 gap-1.5"
          onClick={() => addEntry(newKey)}
        >
          <Plus className="h-3.5 w-3.5" />
          Toevoegen
        </Button>
      </div>

      {unusedSuggestions.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {unusedSuggestions.map((field) => (
            <button
              key={field}
              type="button"
              onClick={() => addEntry(field)}
              className="rounded-full border px-2.5 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              + {field}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function MetadataBadges({
  metadata,
  max = 3,
  className,
}: {
  metadata: Record<string, string>;
  max?: number;
  className?: string;
}) {
  const entries = formatMetadataEntries(metadata);
  if (entries.length === 0) {
    return null;
  }

  const visible = entries.slice(0, max);
  const remaining = entries.length - visible.length;

  return (
    <div className={cn("flex flex-wrap gap-1", className)}>
      {visible.map(([key, fieldValue]) => (
        <span
          key={key}
          className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground"
        >
          {key}
          {fieldValue ? `: ${fieldValue}` : ""}
        </span>
      ))}
      {remaining > 0 && (
        <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
          +{remaining}
        </span>
      )}
    </div>
  );
}
