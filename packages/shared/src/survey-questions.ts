export type SurveyQuestionType = "text" | "email" | "scale" | "choice" | "open";

export type SurveyQuestion = {
  id: string;
  surveyId: string;
  label: string;
  type: SurveyQuestionType;
};

export const MOCK_SURVEY_QUESTIONS: SurveyQuestion[] = [
  { id: "q1-1", surveyId: "1", label: "Hoe tevreden bent u over uw werk?", type: "scale" },
  { id: "q1-2", surveyId: "1", label: "Wat gaat goed in de organisatie?", type: "choice" },
  { id: "q1-3", surveyId: "1", label: "Wat kan beter?", type: "open" },
  { id: "q1-4", surveyId: "1", label: "Hoe waarschijnlijk beveelt u ons aan als werkgever?", type: "scale" },
  { id: "q1-5", surveyId: "1", label: "Uw e-mailadres voor follow-up", type: "email" },
  { id: "q1b-1", surveyId: "1b", label: "Hoe tevreden bent u nu?", type: "scale" },
  { id: "q1b-2", surveyId: "1b", label: "Contact e-mail", type: "email" },
  { id: "q2-1", surveyId: "2", label: "Hoe tevreden bent u over onze dienstverlening?", type: "scale" },
  { id: "q2-2", surveyId: "2", label: "E-mailadres", type: "email" },
  { id: "q3-1", surveyId: "3", label: "Hoe was uw eerste week?", type: "scale" },
  { id: "q3-2", surveyId: "3", label: "Uw e-mailadres", type: "email" },
];

export function getQuestionsForSurvey(surveyId: string, questions = MOCK_SURVEY_QUESTIONS) {
  return questions.filter((question) => question.surveyId === surveyId);
}

export function getEmailQuestionsForSurvey(surveyId: string, questions = MOCK_SURVEY_QUESTIONS) {
  return getQuestionsForSurvey(surveyId, questions).filter((question) => question.type === "email");
}
