import { MOCK_ORG_USERS } from "@pinio/shared";
import { Button, Card, CardContent } from "@pinio/ui";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";

export function UsersPage() {
  return (
    <div className="max-w-2xl flex flex-col gap-4">
      <div className="flex justify-end">
        <Button asChild>
          <Link to="/organisatie/gebruikers/uitnodigen">
            <Plus className="h-4 w-4" />
            Uitnodigen
          </Link>
        </Button>
      </div>

      <Card>
        <CardContent className="divide-y p-0">
          {MOCK_ORG_USERS.map((user) => (
            <div key={user.id} className="flex items-center justify-between px-4 py-3 text-sm">
              <div>
                <div className="font-medium">{user.name}</div>
                <div className="text-muted-foreground">{user.email}</div>
              </div>
              <span className="text-muted-foreground">{user.role}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
