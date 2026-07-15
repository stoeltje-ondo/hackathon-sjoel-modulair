import { MODULE_DEFINITIONS } from "@pinio/shared";
import {
  Blocks,
  ClipboardList,
  Download,
  FlaskConical,
  Globe,
  LayoutDashboard,
  Link,
  MessageSquare,
  Send,
  Users,
  type LucideIcon,
} from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { useApp } from "@pinio/app-context";
import { cn } from "@pinio/ui";
import { ProfileMenu } from "../components/profile-menu";

const iconMap: Record<string, LucideIcon> = {
  ClipboardList,
  Users,
  FlaskConical,
  Send,
  Link,
  MessageSquare,
  LayoutDashboard,
  Globe,
  Download,
  Blocks,
};

function NavItem({ to, icon, label }: { to: string; icon: LucideIcon; label: string }) {
  const Icon = icon;

  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
          isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-accent hover:text-foreground",
        )
      }
    >
      <Icon className="h-4 w-4" />
      {label}
    </NavLink>
  );
}

export function AppLayout() {
  const { organization, activeModules } = useApp();

  const sidebarModules = MODULE_DEFINITIONS.filter(
    (module) => activeModules.includes(module.id) && module.showInSidebar !== false && module.id !== "organization",
  );

  return (
    <div className="flex h-screen">
      <aside className="flex w-64 flex-col border-r bg-card">
        <div className="flex h-16 items-center gap-2 border-b px-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
            P
          </div>
          <div>
            <div className="font-semibold">Pinio</div>
            <div className="text-xs text-muted-foreground">{organization.name}</div>
          </div>
        </div>

        <nav className="flex-1 flex flex-col gap-1 p-4">
          {sidebarModules.map((module) => (
            <NavItem
              key={module.id}
              to={module.path}
              icon={iconMap[module.icon] ?? Blocks}
              label={module.name}
            />
          ))}
        </nav>

        <div className="border-t p-4">
          <ProfileMenu />
        </div>
      </aside>

      <main className="flex min-h-0 flex-1 flex-col overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
