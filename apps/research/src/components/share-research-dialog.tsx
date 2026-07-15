import {
  getOrgUsersAvailableToShare,
  getResearchMembersForResearch,
  RESEARCH_ACCESS_ROLE_LABELS,
  type OrgUser,
  type ResearchAccessRole,
  type ResearchMember,
} from "@pinio/shared";
import { useApp } from "@pinio/app-context";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Label } from "@pinio/ui";
import { Trash2, UserPlus, X } from "lucide-react";
import { useState } from "react";

type ShareResearchDialogProps = {
  open: boolean;
  onClose: () => void;
  researchId: string;
  canManage: boolean;
};

const assignableRoles = ["bewerker", "kijker"] as const satisfies readonly Exclude<
  ResearchAccessRole,
  "eigenaar"
>[];

function getOrgUser(orgUsers: OrgUser[], userId: string) {
  return orgUsers.find((user) => user.id === userId);
}

function MemberRow({
  member,
  orgUser,
  canManage,
  onRemove,
  onRoleChange,
}: {
  member: ResearchMember;
  orgUser?: OrgUser;
  canManage: boolean;
  onRemove: () => void;
  onRoleChange: (role: Exclude<ResearchAccessRole, "eigenaar">) => void;
}) {
  const isOwner = member.role === "eigenaar";

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">{orgUser?.name ?? "Onbekende gebruiker"}</p>
        <p className="truncate text-xs text-muted-foreground">{orgUser?.email}</p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {isOwner || !canManage ? (
          <Badge variant="secondary">{RESEARCH_ACCESS_ROLE_LABELS[member.role]}</Badge>
        ) : (
          <select
            value={member.role}
            onChange={(event) =>
              onRoleChange(event.target.value as Exclude<ResearchAccessRole, "eigenaar">)
            }
            className="h-8 rounded-md border border-input bg-transparent px-2 text-sm"
          >
            {assignableRoles.map((role) => (
              <option key={role} value={role}>
                {RESEARCH_ACCESS_ROLE_LABELS[role]}
              </option>
            ))}
          </select>
        )}

        {canManage && !isOwner && (
          <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={onRemove}>
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}

export function ShareResearchDialog({
  open,
  onClose,
  researchId,
  canManage,
}: ShareResearchDialogProps) {
  const {
    user,
    orgUsers,
    researchMembers,
    shareResearch,
    removeResearchMember,
    updateResearchMemberRole,
  } = useApp();
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedRole, setSelectedRole] =
    useState<Exclude<ResearchAccessRole, "eigenaar">>("bewerker");

  if (!open) {
    return null;
  }

  const members = getResearchMembersForResearch(researchId, researchMembers);
  const availableUsers = getOrgUsersAvailableToShare(
    researchId,
    researchMembers,
    orgUsers,
    user.id,
  );

  function handleAdd() {
    if (!selectedUserId) {
      return;
    }

    shareResearch(researchId, selectedUserId, selectedRole);
    setSelectedUserId("");
    setSelectedRole("bewerker");
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <Card className="flex max-h-[90vh] w-full max-w-lg flex-col">
        <CardHeader className="flex shrink-0 flex-row items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <CardTitle className="text-base">Onderzoek delen</CardTitle>
            <p className="text-sm text-muted-foreground">
              Geef collega&apos;s toegang tot dit onderzoek. Eigenaars kunnen delen en rollen beheren.
            </p>
          </div>
          <Button type="button" variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>

        <CardContent className="flex flex-col gap-5 overflow-y-auto">
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">
              {members.length} {members.length === 1 ? "persoon" : "personen"} met toegang
            </p>
            <div className="flex flex-col gap-2">
              {members.map((member) => (
                <MemberRow
                  key={member.userId}
                  member={member}
                  orgUser={getOrgUser(orgUsers, member.userId)}
                  canManage={canManage}
                  onRemove={() => removeResearchMember(researchId, member.userId)}
                  onRoleChange={(role) => updateResearchMemberRole(researchId, member.userId, role)}
                />
              ))}
            </div>
          </div>

          {canManage && (
            <div className="flex flex-col gap-3 border-t pt-4">
              <div className="flex items-center gap-2">
                <UserPlus className="h-4 w-4 text-muted-foreground" />
                <p className="text-sm font-medium">Gebruiker toevoegen</p>
              </div>

              {availableUsers.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Alle actieve collega&apos;s hebben al toegang tot dit onderzoek.
                </p>
              ) : (
                <>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="share-user">Collega</Label>
                    <select
                      id="share-user"
                      value={selectedUserId}
                      onChange={(event) => setSelectedUserId(event.target.value)}
                      className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
                    >
                      <option value="">Selecteer een collega</option>
                      {availableUsers.map((orgUser) => (
                        <option key={orgUser.id} value={orgUser.id}>
                          {orgUser.name} ({orgUser.email})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label htmlFor="share-role">Rol</Label>
                    <select
                      id="share-role"
                      value={selectedRole}
                      onChange={(event) =>
                        setSelectedRole(
                          event.target.value as Exclude<ResearchAccessRole, "eigenaar">,
                        )
                      }
                      className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
                    >
                      {assignableRoles.map((role) => (
                        <option key={role} value={role}>
                          {RESEARCH_ACCESS_ROLE_LABELS[role]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={onClose}>
                      Sluiten
                    </Button>
                    <Button type="button" onClick={handleAdd} disabled={!selectedUserId}>
                      Toevoegen
                    </Button>
                  </div>
                </>
              )}
            </div>
          )}

          {!canManage && (
            <div className="flex justify-end border-t pt-4">
              <Button type="button" variant="outline" onClick={onClose}>
                Sluiten
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
