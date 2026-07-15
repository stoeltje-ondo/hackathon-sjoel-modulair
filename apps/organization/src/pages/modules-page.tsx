import { MODULE_DEFINITIONS, type ModuleDefinition, type ModuleId } from "@pinio/shared";
import { Card, CardHeader, CardTitle, Switch, cn } from "@pinio/ui";
import { useApp } from "@pinio/app-context";
import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";

const MODULE_GROUPS: { label: string; ids: ModuleId[] }[] = [
  { label: "Verzamelen", ids: ["messaging", "automations"] },
  { label: "Inzicht", ids: ["dashboards"] },
  { label: "Delen & exporteren", ids: ["publications", "exports"] },
];

function ModuleCard({
  module,
  isActive,
  isHighlighted,
  onToggle,
}: {
  module: ModuleDefinition;
  isActive: boolean;
  isHighlighted: boolean;
  onToggle: () => void;
}) {
  return (
    <Card
      id={`module-${module.id}`}
      className={cn(
        "transition-all duration-500",
        isHighlighted && "bg-primary/5 shadow-[0_0_0_1px_oklch(0.45_0.18_265_/_0.35),0_8px_24px_oklch(0.45_0.18_265_/_0.25)]",
      )}
    >
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base">{module.name}</CardTitle>
          <p className="text-sm text-muted-foreground">{module.description}</p>
          <p className="text-sm text-muted-foreground">€{module.pricePerMonth}/maand</p>
        </div>
        <Switch checked={isActive} onCheckedChange={onToggle} />
      </CardHeader>
    </Card>
  );
}

export function ModulesPage() {
  const { activeModules, toggleModule } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const highlight = searchParams.get("highlight") as ModuleId | null;

  useEffect(() => {
    if (!highlight) {
      return;
    }

    const element = document.getElementById(`module-${highlight}`);
    element?.scrollIntoView({ behavior: "smooth", block: "center" });

    const timeout = window.setTimeout(() => {
      setSearchParams({}, { replace: true });
    }, 4000);

    return () => window.clearTimeout(timeout);
  }, [highlight, setSearchParams]);

  return (
    <div className="flex flex-col gap-8">
      {MODULE_GROUPS.map((group) => {
        const modules = group.ids
          .map((id) => MODULE_DEFINITIONS.find((module) => module.id === id))
          .filter((module): module is ModuleDefinition => module !== undefined);

        return (
          <section key={group.label}>
            <h2 className="mb-4 text-sm font-medium text-muted-foreground">{group.label}</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {modules.map((module) => (
                <ModuleCard
                  key={module.id}
                  module={module}
                  isActive={activeModules.includes(module.id)}
                  isHighlighted={module.id === highlight}
                  onToggle={() => toggleModule(module.id)}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
