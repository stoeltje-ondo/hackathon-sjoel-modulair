import { Button, Card, CardContent, Input, Label } from "@pinio/ui";
import { Copy, Mail } from "lucide-react";
import { EmailComposer } from "../components/email-composer";
import { useResearch } from "../hooks/use-research";

export function DistributionPage() {
  const { entrySurvey, researchId } = useResearch();
  const link = `https://pinio.nl/v/${entrySurvey?.id ?? researchId}`;

  return (
    <div className="max-w-2xl flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        Deel de vragenlijst via een deellink of stuur een uitnodiging per e-mail.
      </p>

      <Card>
        <CardContent className="flex flex-col gap-4 pt-6">
          <div className="flex flex-col gap-1">
            <p className="font-medium">Deellink</p>
            {entrySurvey && (
              <p className="text-sm text-muted-foreground">{entrySurvey.responses} responses</p>
            )}
          </div>

          <div className="flex gap-2">
            <Input readOnly value={link} className="font-mono text-sm" />
            <Button>
              <Copy className="h-4 w-4" />
              Kopieer
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-col gap-5 pt-6">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-muted-foreground" />
            <p className="font-medium">E-mailuitnodiging</p>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="distribution-recipients">Ontvangers</Label>
            <textarea
              id="distribution-recipients"
              rows={2}
              className="flex min-h-[72px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="E-mailadressen, gescheiden door komma's"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="distribution-subject">Onderwerp</Label>
            <Input
              id="distribution-subject"
              defaultValue="Uitnodiging: deel je mening"
            />
          </div>

          <EmailComposer />

          <div className="flex justify-end pt-2">
            <Button>Versturen</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
