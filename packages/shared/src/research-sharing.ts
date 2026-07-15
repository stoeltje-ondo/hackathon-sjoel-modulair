import type { OrgUser } from "./index";

export type ResearchAccessRole = "eigenaar" | "bewerker" | "kijker";

export const RESEARCH_ACCESS_ROLE_LABELS: Record<ResearchAccessRole, string> = {
  eigenaar: "Eigenaar",
  bewerker: "Bewerker",
  kijker: "Kijker",
};

export type ResearchMember = {
  researchId: string;
  userId: string;
  role: ResearchAccessRole;
};

export const MOCK_RESEARCH_MEMBERS: ResearchMember[] = [
  { researchId: "1", userId: "1", role: "eigenaar" },
  { researchId: "1", userId: "2", role: "bewerker" },
  { researchId: "2", userId: "1", role: "eigenaar" },
  { researchId: "3", userId: "1", role: "eigenaar" },
];

export function getResearchMembersForResearch(researchId: string, members: ResearchMember[]) {
  return members.filter((member) => member.researchId === researchId);
}

export function getResearchMember(
  researchId: string,
  userId: string,
  members: ResearchMember[],
) {
  return members.find((member) => member.researchId === researchId && member.userId === userId);
}

export function canUserAccessResearch(
  userId: string,
  researchId: string,
  members: ResearchMember[],
) {
  return getResearchMember(researchId, userId, members) !== undefined;
}

export function canUserEditResearch(
  userId: string,
  researchId: string,
  members: ResearchMember[],
) {
  const member = getResearchMember(researchId, userId, members);
  return member?.role === "eigenaar" || member?.role === "bewerker";
}

export function canUserShareResearch(
  userId: string,
  researchId: string,
  members: ResearchMember[],
) {
  return getResearchMember(researchId, userId, members)?.role === "eigenaar";
}

export function getAccessibleResearchIds(userId: string, members: ResearchMember[]) {
  return [...new Set(members.filter((member) => member.userId === userId).map((m) => m.researchId))];
}

export function getOrgUsersAvailableToShare(
  researchId: string,
  members: ResearchMember[],
  orgUsers: OrgUser[],
  currentUserId: string,
) {
  const sharedUserIds = new Set(
    members.filter((member) => member.researchId === researchId).map((member) => member.userId),
  );

  return orgUsers.filter(
    (user) => user.status === "actief" && user.id !== currentUserId && !sharedUserIds.has(user.id),
  );
}
