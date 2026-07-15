import { getSurveyById, getResearchType } from "@pinio/shared";
import { useApp } from "@pinio/app-context";
import { useParams } from "react-router-dom";

export function useResearch() {
  const { researchId } = useParams();
  const { researches, getResearchEntrySurveyId, canAccessResearch } = useApp();
  const research = researches.find((item) => item.id === researchId);

  if (researchId && !canAccessResearch(researchId)) {
    return { unauthorized: true as const };
  }

  const resolvedResearch = research ?? researches[0] ?? {
      id: "",
      title: "",
      status: "concept" as const,
      responses: 0,
      type: "simpel" as const,
  };
  const entrySurveyId = getResearchEntrySurveyId(resolvedResearch.id);
  const entrySurvey = entrySurveyId ? getSurveyById(entrySurveyId) : undefined;
  const researchType = getResearchType(resolvedResearch);

  return {
    unauthorized: false as const,
    researchId: resolvedResearch.id,
    research: resolvedResearch,
    isTraject: researchType === "traject",
    researchType,
    entrySurvey,
  };
}
