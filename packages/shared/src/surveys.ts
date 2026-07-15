import { MOCK_SURVEYS } from "@pinio/shared";

export function getSurveysForResearch(researchId: string) {
  return MOCK_SURVEYS.filter((survey) => survey.researchId === researchId);
}

export function getEntrySurveyForResearch(researchId: string) {
  return MOCK_SURVEYS.find((survey) => survey.researchId === researchId && survey.isEntry);
}

export function getSurveyById(surveyId: string) {
  return MOCK_SURVEYS.find((survey) => survey.id === surveyId);
}

/** @deprecated Use getEntrySurveyForResearch */
export function getSurveyForResearch(researchId: string) {
  return getEntrySurveyForResearch(researchId);
}
