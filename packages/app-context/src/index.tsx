import {
  canUserAccessResearch,
  canUserShareResearch,
  DEFAULT_ACTIVE_MODULES,
  MOCK_ORG,
  MOCK_ORG_USERS,
  MOCK_PARTICIPANTS,
  MOCK_RESEARCH_MEMBERS,
  MOCK_RESEARCHES,
  MOCK_START_POINTS,
  MOCK_SURVEYS,
  MOCK_USER,
  MODULE_DISABLES,
  MODULE_ENABLES,
  type ModuleId,
  type OrgUser,
  type Participant,
  type Research,
  type ResearchAccessRole,
  type ResearchMember,
  type ResearchType,
  type StartPoint,
} from "@pinio/shared";
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

type ResearchSettings = {
  entrySurveyId: string;
};

function buildInitialResearchSettings(researches: Research[]) {
  return Object.fromEntries(
    researches.map((research) => {
      const entrySurvey = MOCK_SURVEYS.find(
        (survey) => survey.researchId === research.id && survey.isEntry,
      );

      return [research.id, { entrySurveyId: entrySurvey?.id ?? "" }];
    }),
  ) as Record<string, ResearchSettings>;
}

type StartPointUpdate = Partial<Pick<StartPoint, "name" | "metadata" | "metadataFields">>;

type AppContextValue = {
  isAuthenticated: boolean;
  login: () => void;
  logout: () => void;
  user: typeof MOCK_USER;
  organization: typeof MOCK_ORG;
  orgUsers: OrgUser[];
  activeModules: ModuleId[];
  setActiveModules: (modules: ModuleId[]) => void;
  toggleModule: (id: ModuleId) => void;
  researches: Research[];
  researchMembers: ResearchMember[];
  createResearch: (title: string, type: ResearchType) => string;
  getResearchEntrySurveyId: (researchId: string) => string;
  setResearchEntrySurvey: (researchId: string, surveyId: string) => void;
  shareResearch: (researchId: string, userId: string, role: Exclude<ResearchAccessRole, "eigenaar">) => void;
  removeResearchMember: (researchId: string, userId: string) => void;
  updateResearchMemberRole: (
    researchId: string,
    userId: string,
    role: Exclude<ResearchAccessRole, "eigenaar">,
  ) => void;
  canAccessResearch: (researchId: string) => boolean;
  canShareResearch: (researchId: string) => boolean;
  startPoints: StartPoint[];
  participants: Participant[];
  updateStartPoint: (id: string, updates: StartPointUpdate) => void;
  addParticipant: (participant: Omit<Participant, "id">) => string;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeModules, setActiveModules] = useState<ModuleId[]>(DEFAULT_ACTIVE_MODULES);
  const [researches, setResearches] = useState<Research[]>(MOCK_RESEARCHES);
  const [researchMembers, setResearchMembers] = useState<ResearchMember[]>(MOCK_RESEARCH_MEMBERS);
  const [orgUsers] = useState<OrgUser[]>(MOCK_ORG_USERS);
  const [startPoints, setStartPoints] = useState<StartPoint[]>(MOCK_START_POINTS);
  const [participants, setParticipants] = useState<Participant[]>(MOCK_PARTICIPANTS);
  const [researchSettings, setResearchSettings] = useState(() =>
    buildInitialResearchSettings(MOCK_RESEARCHES),
  );

  const value = useMemo<AppContextValue>(
    () => ({
      isAuthenticated,
      login: () => setIsAuthenticated(true),
      logout: () => setIsAuthenticated(false),
      user: MOCK_USER,
      organization: MOCK_ORG,
      orgUsers,
      activeModules,
      setActiveModules,
      toggleModule: (id) => {
        setActiveModules((current) => {
          const isEnabling = !current.includes(id);

          if (isEnabling) {
            const alsoEnable = MODULE_ENABLES[id] ?? [];
            return [...new Set([...current, id, ...alsoEnable])];
          }

          const alsoDisable = MODULE_DISABLES[id] ?? [];
          const toRemove = new Set([id, ...alsoDisable]);
          return current.filter((moduleId) => !toRemove.has(moduleId));
        });
      },
      researches,
      researchMembers,
      createResearch: (title, type) => {
        const id = crypto.randomUUID();
        const research: Research = {
          id,
          title,
          status: "concept",
          responses: 0,
          type,
        };

        setResearches((current) => [...current, research]);
        setResearchSettings((current) => ({
          ...current,
          [id]: { entrySurveyId: "" },
        }));
        setResearchMembers((current) => [
          ...current,
          { researchId: id, userId: MOCK_USER.id, role: "eigenaar" },
        ]);

        return id;
      },
      getResearchEntrySurveyId: (researchId) => researchSettings[researchId]?.entrySurveyId ?? "",
      setResearchEntrySurvey: (researchId, surveyId) => {
        setResearchSettings((current) => ({
          ...current,
          [researchId]: {
            ...current[researchId],
            entrySurveyId: surveyId,
          },
        }));
      },
      shareResearch: (researchId, userId, role) => {
        setResearchMembers((current) => {
          const existing = current.find(
            (member) => member.researchId === researchId && member.userId === userId,
          );

          if (existing) {
            return current.map((member) =>
              member.researchId === researchId && member.userId === userId
                ? { ...member, role }
                : member,
            );
          }

          return [...current, { researchId, userId, role }];
        });
      },
      removeResearchMember: (researchId, userId) => {
        setResearchMembers((current) =>
          current.filter(
            (member) =>
              !(member.researchId === researchId && member.userId === userId && member.role !== "eigenaar"),
          ),
        );
      },
      updateResearchMemberRole: (researchId, userId, role) => {
        setResearchMembers((current) =>
          current.map((member) =>
            member.researchId === researchId && member.userId === userId && member.role !== "eigenaar"
              ? { ...member, role }
              : member,
          ),
        );
      },
      canAccessResearch: (researchId) =>
        canUserAccessResearch(MOCK_USER.id, researchId, researchMembers),
      canShareResearch: (researchId) =>
        canUserShareResearch(MOCK_USER.id, researchId, researchMembers),
      startPoints,
      participants,
      updateStartPoint: (id, updates) => {
        setStartPoints((current) =>
          current.map((startPoint) =>
            startPoint.id === id ? { ...startPoint, ...updates } : startPoint,
          ),
        );
      },
      addParticipant: (participant) => {
        const id = crypto.randomUUID();
        setParticipants((current) => [...current, { ...participant, id }]);
        return id;
      },
    }),
    [isAuthenticated, activeModules, researches, researchMembers, researchSettings, startPoints, participants, orgUsers],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
