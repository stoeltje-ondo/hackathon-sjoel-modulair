import { cn } from "@pinio/ui";
import { Blocks, UserCog } from "lucide-react";
import { NavLink, Outlet, Route, Routes, Navigate } from "react-router-dom";
import { ModulesPage } from "./pages/modules-page";
import { UsersPage } from "./pages/users-page";
import { InviteUserPage } from "./pages/invite-user-page";

const subNav = [
  { to: "/organisatie/gebruikers", label: "Gebruikers", icon: UserCog },
  { to: "/organisatie/modules", label: "Modules", icon: Blocks },
];

function OrganizationLayout() {
  return (
    <div className="p-8">
      <h1 className="mb-6 text-2xl font-bold">Organisatie</h1>

      <nav className="mb-8 inline-flex rounded-lg bg-muted p-1">
        {subNav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                "inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-background text-foreground shadow"
                  : "text-muted-foreground hover:text-foreground",
              )
            }
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <Outlet />
    </div>
  );
}

export function OrganizationRoutes() {
  return (
    <Routes>
      <Route element={<OrganizationLayout />}>
        <Route index element={<Navigate to="gebruikers" replace />} />
        <Route path="modules" element={<ModulesPage />} />
        <Route path="gebruikers" element={<UsersPage />} />
        <Route path="gebruikers/uitnodigen" element={<InviteUserPage />} />
      </Route>
    </Routes>
  );
}
