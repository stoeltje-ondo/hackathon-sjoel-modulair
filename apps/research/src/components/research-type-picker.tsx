import { RESEARCH_TYPE_DESCRIPTIONS, RESEARCH_TYPE_LABELS, type ResearchType } from "@pinio/shared";
import { cn } from "@pinio/ui";
import { Link2, Workflow } from "lucide-react";
import { Link } from "react-router-dom";

const typeOptions: {
  type: ResearchType;
  icon: typeof Link2;
}[] = [
  { type: "simpel", icon: Link2 },
  { type: "traject", icon: Workflow },
];

type ResearchTypePickerProps = {
  value: ResearchType;
  trajectAvailable: boolean;
  onChange: (type: ResearchType) => void;
};

export function ResearchTypePicker({
  value,
  trajectAvailable,
  onChange,
}: ResearchTypePickerProps) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-medium">Type</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {typeOptions.map((option) => {
          const isSelected = value === option.type;
          const isDisabled = option.type === "traject" && !trajectAvailable;
          const Icon = option.icon;

          return (
            <button
              key={option.type}
              type="button"
              disabled={isDisabled}
              onClick={() => onChange(option.type)}
              className={cn(
                "rounded-lg border px-4 py-3 text-left transition-colors",
                isSelected ? "border-primary bg-primary/5" : "hover:bg-accent/50",
                isDisabled && "cursor-not-allowed opacity-50",
              )}
            >
              <div className="flex items-center gap-2">
                <Icon className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">{RESEARCH_TYPE_LABELS[option.type]}</span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {RESEARCH_TYPE_DESCRIPTIONS[option.type]}
              </p>
            </button>
          );
        })}
      </div>

      {!trajectAvailable && (
        <p className="text-xs text-muted-foreground">
          Trajecten vereisen de module{" "}
          <Link
            to="/organisatie/modules?highlight=automations"
            className="text-primary underline-offset-4 hover:underline"
          >
            Automatiseringen
          </Link>
          .
        </p>
      )}
    </div>
  );
}
