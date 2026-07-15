import { Navigate, Route, Routes, useParams } from "react-router-dom";
import {
  AutomatiseringLayout,
} from "./layout/automatisering-layout";
import { ResearchDefaultRedirect, ResearchLayout } from "./layout/research-layout";
import {
  AutomatiseringSurveyPage,
  AutomatiseringSurveysPage,
} from "./pages/automatisering-surveys-page";
import { AutomationRulePage } from "./pages/automation-rules-page";
import { FlowBuilderPage } from "./pages/flow-builder-page";
import { DistributionPage } from "./pages/distribution-page";
import { ResearchCreatePage } from "./pages/research-create-page";
import { ResearchListPage } from "./pages/research-list-page";
import { RespondentDetailPage, RespondentsPage } from "./pages/respondents-page";
import { StartPointPage } from "./pages/start-point-page";
import { VragenlijstPage } from "./pages/surveys-page";

function LegacyAutomatiseringRedirect() {
  const { researchId, "*": rest } = useParams();
  const suffix = rest?.trim();

  if (!suffix) {
    return <Navigate to={`/onderzoek/${researchId}/traject`} replace />;
  }

  const knownPrefixes = ["regels", "acties", "startpunten", "vragenlijsten", "flow"];
  const firstSegment = suffix.split("/")[0];

  if (suffix === "deelnemers" || firstSegment === "deelnemers") {
    return <Navigate to={`/onderzoek/${researchId}/traject`} replace />;
  }

  if (suffix === "regels" || firstSegment === "regels") {
    const ruleId = suffix.includes("/") ? suffix.split("/")[1] : undefined;
    return (
      <Navigate
        to={
          ruleId
            ? `/onderzoek/${researchId}/traject/acties/${ruleId}`
            : `/onderzoek/${researchId}/traject`
        }
        replace
      />
    );
  }

  if (!knownPrefixes.includes(firstSegment) && !suffix.includes("/")) {
    return (
      <Navigate to={`/onderzoek/${researchId}/traject/vragenlijsten/${suffix}`} replace />
    );
  }

  return <Navigate to={`/onderzoek/${researchId}/traject/${suffix}`} replace />;
}

export function ResearchRoutes() {
  return (
    <Routes>
      <Route index element={<ResearchListPage />} />
      <Route path="nieuw" element={<ResearchCreatePage />} />
      <Route path=":researchId" element={<ResearchLayout />}>
        <Route index element={<ResearchDefaultRedirect />} />
        <Route path="vragenlijst" element={<VragenlijstPage />} />
        <Route path="traject" element={<AutomatiseringLayout />}>
          <Route index element={<FlowBuilderPage />} />
          <Route path="startpunten/:startPointId" element={<StartPointPage />} />
          <Route path="acties/:ruleId" element={<AutomationRulePage />} />
          <Route path="vragenlijsten" element={<AutomatiseringSurveysPage />} />
          <Route path="vragenlijsten/:surveyId" element={<AutomatiseringSurveyPage />} />
        </Route>
        <Route path="respondenten" element={<RespondentsPage />} />
        <Route path="respondenten/:respondentId" element={<RespondentDetailPage />} />
        <Route path="distributie" element={<DistributionPage />} />
        <Route path="vragenlijsten/*" element={<ResearchDefaultRedirect />} />
        <Route path="automatiseringen/*" element={<ResearchDefaultRedirect />} />
        <Route path="automatisering/*" element={<LegacyAutomatiseringRedirect />} />
        <Route path="distributie/nieuw" element={<Navigate to="../distributie" replace />} />
      </Route>
    </Routes>
  );
}
