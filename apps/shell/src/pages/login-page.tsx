import { Button, Card, CardContent, CardHeader, CardTitle } from "@pinio/ui";
import { useApp } from "@pinio/app-context";

export function LoginPage() {
  const { login } = useApp();

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Pinio</CardTitle>
        </CardHeader>
        <CardContent>
          <Button className="w-full" onClick={login}>
            Inloggen
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
