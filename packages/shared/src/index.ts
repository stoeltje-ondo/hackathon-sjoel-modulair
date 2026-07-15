import type { LucideIcon } from "lucide-react";
import type { ResearchType } from "./research";

export type ModuleId =
  | "research"
  | "surveys"
  | "respondents"
  | "organization"
  | "distribution"
  | "messaging"
  | "dashboards"
  | "publications"
  | "exports"
  | "automations";

export type ModuleTier = "base" | "extra";

export type ModuleDefinition = {
  id: ModuleId;
  name: string;
  description: string;
  tier: ModuleTier;
  path: string;
  pricePerMonth: number;
  icon: string;
  showInSidebar?: boolean;
};

export const MODULE_DEFINITIONS: ModuleDefinition[] = [
  {
    id: "research",
    name: "Onderzoeken",
    description: "Lopende onderzoeken beheren",
    tier: "base",
    path: "/onderzoek",
    pricePerMonth: 0,
    icon: "FlaskConical",
    showInSidebar: true,
  },
  {
    id: "surveys",
    name: "Vragenlijst",
    description: "Vragenlijst van een onderzoek beheren",
    tier: "base",
    path: "/onderzoek",
    pricePerMonth: 0,
    icon: "ClipboardList",
    showInSidebar: false,
  },
  {
    id: "respondents",
    name: "Respondenten",
    description: "Respondenten en antwoorden inzien",
    tier: "base",
    path: "/onderzoek",
    pricePerMonth: 0,
    icon: "Users",
    showInSidebar: false,
  },
  {
    id: "organization",
    name: "Organisatie",
    description: "Modules en gebruikers beheren",
    tier: "base",
    path: "/organisatie",
    pricePerMonth: 0,
    icon: "Building2",
    showInSidebar: false,
  },
  {
    id: "distribution",
    name: "Distributie",
    description: "Vragenlijst delen via anonieme deellink",
    tier: "base",
    path: "/onderzoek",
    pricePerMonth: 0,
    icon: "Link",
    showInSidebar: false,
  },
  {
    id: "messaging",
    name: "SMS & WhatsApp",
    description: "Berichten versturen via SMS en WhatsApp in automatisering-regels",
    tier: "extra",
    path: "/onderzoek",
    pricePerMonth: 49,
    icon: "MessageSquare",
    showInSidebar: false,
  },
  {
    id: "dashboards",
    name: "Dashboards",
    description: "Dashboards samenstellen uit onderzoeksdata",
    tier: "extra",
    path: "/dashboards",
    pricePerMonth: 79,
    icon: "LayoutDashboard",
  },
  {
    id: "publications",
    name: "Publiceren",
    description: "Onderzoeksresultaten publiek delen via link, embed of dashboard",
    tier: "extra",
    path: "/publiceren",
    pricePerMonth: 39,
    icon: "Globe",
  },
  {
    id: "exports",
    name: "Exports",
    description: "Responses exporteren als CSV of Excel, dashboards als PDF",
    tier: "extra",
    path: "",
    pricePerMonth: 29,
    icon: "Download",
    showInSidebar: false,
  },
  {
    id: "automations",
    name: "Automatiseringen",
    description: "Per onderzoek: deelnemers, vragenlijsten en regels voor geautomatiseerde trajecten",
    tier: "extra",
    path: "/onderzoek",
    pricePerMonth: 59,
    icon: "Workflow",
    showInSidebar: false,
  },
];

/** Modules die automatisch mee ingeschakeld worden bij het aanzetten van een andere module. */
export const MODULE_ENABLES: Partial<Record<ModuleId, ModuleId[]>> = {};

/** Modules die automatisch mee uitgeschakeld worden bij het uitzetten van een andere module. */
export const MODULE_DISABLES: Partial<Record<ModuleId, ModuleId[]>> = {};

export type MessageChannel = "e-mail" | "sms" | "whatsapp";

export const MESSAGING_CHANNELS: MessageChannel[] = ["sms", "whatsapp"];

export function isMessagingChannel(channel: MessageChannel): boolean {
  return MESSAGING_CHANNELS.includes(channel);
}

export type AutomationTrigger = "start_point" | "survey_completed";

export type AutomationAction = "send_message" | "send_survey";

export type StartPointType = "link" | "handmatig";

export type StartPoint = {
  id: string;
  researchId: string;
  name: string;
  type: StartPointType;
  /** Gedeelde metadatawaarden voor elke deelnemer via link. */
  metadata?: Record<string, string>;
  /** Verwachte metadatavelden per deelnemer bij handmatig beginpunt. */
  metadataFields?: string[];
  responses: number;
};

export type Automation = {
  id: string;
  researchId: string;
  name: string;
  status: "actief" | "gepauzeerd";
  trigger: AutomationTrigger;
  startPointId?: string;
  triggerSurveyTitle?: string;
  condition?: string;
  delay?: string;
  action: AutomationAction;
  actionSurveyTitle?: string;
  channel?: MessageChannel;
  messageSubject?: string;
};

export type Participant = {
  id: string;
  researchId: string;
  name: string;
  email: string;
  status: "uitgenodigd" | "bezig" | "voltooid";
  startPointId: string;
  metadata: Record<string, string>;
};

export type Respondent = {
  id: string;
  researchId: string;
  surveyTitle: string;
  completedAt: string;
  email: string;
  status: "voltooid" | "deels" | "afgebroken";
  startPointId?: string;
  metadata?: Record<string, string>;
};

export type Research = {
  id: string;
  title: string;
  status: "lopend" | "concept" | "afgerond";
  responses: number;
  type: ResearchType;
};

export type Survey = {
  id: string;
  researchId: string;
  title: string;
  status: "concept" | "actief" | "gesloten";
  responses: number;
  updatedAt: string;
  isEntry: boolean;
};

export type SurveyAnswer = {
  questionId: string;
  question: string;
  answer: string;
};

export type Campaign = {
  id: string;
  researchId: string;
  surveyTitle: string;
  channel: "e-mail" | "sms" | "whatsapp";
  sent: number;
  opened: number;
  completed: number;
  status: "concept" | "verzonden" | "actief";
};

export type Dashboard = {
  id: string;
  title: string;
  widgets: number;
  lastViewed: string;
};

export type Publication = {
  id: string;
  title: string;
  surveyTitle: string;
  embedViews: number;
  status: "actief" | "gepauzeerd";
};

export const MOCK_RESEARCHES: Research[] = [
  { id: "1", title: "Medewerkerstevredenheid 2026", status: "lopend", responses: 142, type: "traject" },
  { id: "2", title: "Klanttevredenheid Q2", status: "lopend", responses: 89, type: "simpel" },
  { id: "3", title: "Onboarding feedback", status: "concept", responses: 0, type: "simpel" },
];

export const MOCK_SURVEYS: Survey[] = [
  { id: "1", researchId: "1", title: "Intake", status: "actief", responses: 142, updatedAt: "2026-07-05", isEntry: true },
  { id: "1b", researchId: "1", title: "Follow-up na 7 dagen", status: "actief", responses: 38, updatedAt: "2026-07-04", isEntry: false },
  { id: "2", researchId: "2", title: "Klanttevredenheid Q2", status: "actief", responses: 89, updatedAt: "2026-07-03", isEntry: true },
  { id: "3", researchId: "3", title: "Onboarding feedback", status: "concept", responses: 0, updatedAt: "2026-07-01", isEntry: true },
];

export const MOCK_START_POINTS: StartPoint[] = [
  {
    id: "sp1",
    researchId: "1",
    name: "Algemene link",
    type: "link",
    metadata: {},
    responses: 58,
  },
  {
    id: "sp2",
    researchId: "1",
    name: "LinkedIn campagne",
    type: "link",
    metadata: { bron: "LinkedIn", campagne: "Q2" },
    responses: 41,
  },
  {
    id: "sp3",
    researchId: "1",
    name: "Newsletter juni",
    type: "link",
    metadata: { bron: "Newsletter", campagne: "Juni" },
    responses: 27,
  },
  {
    id: "sp4",
    researchId: "1",
    name: "E-mail — Intake",
    type: "handmatig",
    metadataFields: ["email", "naam", "afdeling"],
    responses: 0,
  },
  {
    id: "sp5",
    researchId: "1",
    name: "E-mail — Follow-up na 7 dagen",
    type: "handmatig",
    metadataFields: ["email", "naam"],
    responses: 0,
  },
];

export const MOCK_AUTOMATIONS: Automation[] = [
  {
    id: "entry-sp1",
    researchId: "1",
    name: "Start Intake",
    status: "actief",
    trigger: "start_point",
    startPointId: "sp1",
    action: "send_survey",
    actionSurveyTitle: "Intake",
  },
  {
    id: "entry-sp2",
    researchId: "1",
    name: "Start Intake",
    status: "actief",
    trigger: "start_point",
    startPointId: "sp2",
    action: "send_survey",
    actionSurveyTitle: "Intake",
  },
  {
    id: "entry-sp3",
    researchId: "1",
    name: "Start Intake",
    status: "actief",
    trigger: "start_point",
    startPointId: "sp3",
    action: "send_survey",
    actionSurveyTitle: "Intake",
  },
  {
    id: "entry-sp4",
    researchId: "1",
    name: "Uitnodiging Intake",
    status: "actief",
    trigger: "start_point",
    startPointId: "sp4",
    action: "send_message",
    channel: "e-mail",
    messageSubject: "Uitnodiging: Intake",
  },
  {
    id: "entry-sp5",
    researchId: "1",
    name: "Uitnodiging Follow-up",
    status: "actief",
    trigger: "start_point",
    startPointId: "sp5",
    action: "send_message",
    channel: "e-mail",
    messageSubject: "Uitnodiging: Follow-up na 7 dagen",
  },
  {
    id: "follow-up-1",
    researchId: "1",
    name: "Follow-up bij lage tevredenheid",
    status: "actief",
    trigger: "survey_completed",
    triggerSurveyTitle: "Intake",
    condition: "Tevredenheid < 6",
    delay: "7 dagen",
    action: "send_survey",
    actionSurveyTitle: "Follow-up na 7 dagen",
    channel: "e-mail",
    messageSubject: "Vervolgvragenlijst",
  },
];

export const MOCK_PARTICIPANTS: Participant[] = [
  {
    id: "1",
    researchId: "1",
    name: "Anna de Vries",
    email: "anna@example.com",
    status: "bezig",
    startPointId: "sp4",
    metadata: { email: "anna@example.com", naam: "Anna de Vries", afdeling: "HR" },
  },
  {
    id: "2",
    researchId: "1",
    name: "Mark Jansen",
    email: "mark@example.com",
    status: "uitgenodigd",
    startPointId: "sp4",
    metadata: { email: "mark@example.com", naam: "Mark Jansen", afdeling: "Financiën" },
  },
];

export const MOCK_RESPONDENTS: Respondent[] = [
  {
    id: "1",
    researchId: "1",
    surveyTitle: "Intake",
    completedAt: "2026-07-06",
    email: "anna@example.com",
    status: "voltooid",
    startPointId: "sp4",
    metadata: { email: "anna@example.com", naam: "Anna de Vries", afdeling: "HR" },
  },
  {
    id: "2",
    researchId: "1",
    surveyTitle: "Intake",
    completedAt: "2026-07-05",
    email: "sara@example.com",
    status: "deels",
    startPointId: "sp2",
    metadata: { bron: "LinkedIn", campagne: "Q2" },
  },
];

export const MOCK_ANSWERS: Record<string, SurveyAnswer[]> = {
  "1": [
    { questionId: "q1-1", question: "Hoe tevreden bent u over uw werk?", answer: "8/10" },
    { questionId: "q1-3", question: "Wat kan beter?", answer: "Communicatie tussen afdelingen" },
    { questionId: "q1-5", question: "Uw e-mailadres voor follow-up", answer: "anna@example.com" },
  ],
  "2": [
    { questionId: "q1-1", question: "Hoe tevreden bent u over uw werk?", answer: "6/10" },
  ],
};

export const MOCK_CAMPAIGNS: Campaign[] = [
  { id: "2", researchId: "2", surveyTitle: "Klanttevredenheid Q2", channel: "sms", sent: 150, opened: 112, completed: 89, status: "actief" },
  { id: "3", researchId: "1", surveyTitle: "Follow-up na 7 dagen", channel: "whatsapp", sent: 85, opened: 72, completed: 38, status: "actief" },
];

export const MOCK_DASHBOARDS: Dashboard[] = [
  { id: "1", title: "Medewerkerstevredenheid", widgets: 4, lastViewed: "2026-07-06" },
];

export const MOCK_PUBLICATIONS: Publication[] = [
  { id: "1", title: "NPS score website", surveyTitle: "Klanttevredenheid Q2", embedViews: 1240, status: "actief" },
];

export type User = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export type OrgUser = {
  id: string;
  name: string;
  email: string;
  role: "Beheerder" | "Onderzoeker" | "Kijker";
  status: "actief" | "uitgenodigd" | "inactief";
  lastLogin?: string;
};

export type Organization = {
  name: string;
};

export const MOCK_ORG_USERS: OrgUser[] = [
  { id: "1", name: "Sjoel", email: "sjoel@pinio.nl", role: "Beheerder", status: "actief" },
  { id: "2", name: "Mark Jansen", email: "mark@onderzoekbv.nl", role: "Onderzoeker", status: "actief" },
];

export const MOCK_USER: User = {
  id: "1",
  name: "Sjoel",
  email: "sjoel@pinio.nl",
  role: "Beheerder",
};

export const MOCK_ORG: Organization = {
  name: "Onderzoek BV",
};

export const DEFAULT_ACTIVE_MODULES: ModuleId[] = [
  "research",
  "surveys",
  "respondents",
  "organization",
  "distribution",
  "dashboards",
  "automations",
];

export type ModuleNavItem = {
  id: ModuleId;
  name: string;
  path: string;
  icon: string;
};

export { PageHeader } from "./page-header";
export {
  getSurveyById,
  getSurveyForResearch,
  getEntrySurveyForResearch,
  getSurveysForResearch,
} from "./surveys";
export {
  formatAutomationAction,
  formatAutomationRule,
  getAutomationById,
  getAutomationsForResearch,
} from "./automations";
export {
  buildStartPointLink,
  formatMetadataEntries,
  getEntryActionsForStartPoint,
  getFollowUpActions,
  getStartPointById,
  getStartPointMetadataFields,
  getStartPointMetadataValues,
  getStartPointsForResearch,
} from "./flow";
export {
  getResearchType,
  getTrajectSummary,
  RESEARCH_TYPE_DESCRIPTIONS,
  RESEARCH_TYPE_LABELS,
  type ResearchType,
} from "./research";
export {
  canUserAccessResearch,
  canUserEditResearch,
  canUserShareResearch,
  getAccessibleResearchIds,
  getOrgUsersAvailableToShare,
  getResearchMember,
  getResearchMembersForResearch,
  MOCK_RESEARCH_MEMBERS,
  RESEARCH_ACCESS_ROLE_LABELS,
  type ResearchAccessRole,
  type ResearchMember,
} from "./research-sharing";
export {
  DEFAULT_RECIPIENT_SOURCE,
  formatRecipientSourceLabel,
  parseRecipientSource,
  resolveRecipientEmail,
  type EmailRecipientSource,
} from "./recipient";
export {
  getEmailQuestionsForSurvey,
  getQuestionsForSurvey,
  MOCK_SURVEY_QUESTIONS,
  type SurveyQuestion,
  type SurveyQuestionType,
} from "./survey-questions";
