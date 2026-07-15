import { cn } from "@pinio/ui";
import { ClipboardList, GitBranch } from "lucide-react";
import { NavLink, Navigate, Outlet } from "react-router-dom";

const subTabs = [
  { to: ".", label: "Flow", icon: GitBranch, end: true },
  { to: "vragenlijsten", label: "Vragenlijsten", icon: ClipboardList, end: true },
] as const;

export function AutomatiseringLayout() {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6">
      <nav className="inline-flex w-fit shrink-0 rounded-lg border p-1">
        {subTabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) =>
              cn(
                "inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )
            }
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </NavLink>
        ))}
      </nav>

      <div className="flex min-h-0 flex-1 flex-col">
        <Outlet />
      </div>
    </div>
  );
}

export function AutomatiseringDefaultRedirect() {
  return <Navigate to="." replace />;
}
