import { Button, Card, CardContent, Input, Label } from "@pinio/ui";
import { useNavigate } from "react-router-dom";

export function InviteUserPage() {
  const navigate = useNavigate();

  return (
    <Card className="max-w-md">
      <CardContent className="flex flex-col gap-4 pt-6">
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">E-mailadres</Label>
          <Input id="email" type="email" />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate("/organisatie/gebruikers")}>
            Annuleren
          </Button>
          <Button onClick={() => navigate("/organisatie/gebruikers")}>Uitnodigen</Button>
        </div>
      </CardContent>
    </Card>
  );
}
