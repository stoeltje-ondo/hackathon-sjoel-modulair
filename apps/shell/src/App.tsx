import { Navigate, Route, Routes } from "react-router-dom";
import { useApp } from "@pinio/app-context";
import { AppLayout } from "./layout/app-layout";
import { LoginPage } from "./pages/login-page";
import { ResearchRoutes } from "@pinio/research";
import { OrganizationRoutes } from "@pinio/organization";
import { DashboardsRoutes } from "@pinio/dashboards";
import { PublicationsRoutes } from "@pinio/publications";
import { ModuleGate } from "./components/module-gate";

export function App() {
  const { isAuthenticated } = useApp();

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/onderzoek" replace />} />
        <Route path="onderzoek/*" element={<ModuleGate moduleId="research"><ResearchRoutes /></ModuleGate>} />
        <Route path="organisatie/*" element={<ModuleGate moduleId="organization"><OrganizationRoutes /></ModuleGate>} />
        <Route path="dashboards/*" element={<ModuleGate moduleId="dashboards"><DashboardsRoutes /></ModuleGate>} />
        <Route path="publiceren/*" element={<ModuleGate moduleId="publications"><PublicationsRoutes /></ModuleGate>} />
        <Route path="*" element={<Navigate to="/onderzoek" replace />} />
      </Route>
    </Routes>
  );
}
