import { formatAutomationRule, getAutomationById, MOCK_AUTOMATIONS } from "@pinio/shared";
import { Badge, Button, Card, CardContent, Input, Label } from "@pinio/ui";
import { ArrowLeft } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { EmailComposer } from "../components/email-composer";
import { useResearch } from "../hooks/use-research";

export function AutomationRulePage() {
  const { researchId } = useResearch();
  const { ruleId } = useParams();
  const navigate = useNavigate();
  const automation = getAutomationById(ruleId ?? "", MOCK_AUTOMATIONS);

  if (!automation || automation.researchId !== researchId) {
    return null;
  }

  const hasMessage =
    automation.action === "send_message" ||
    (automation.action === "send_survey" && automation.channel === "e-mail");

  return (
    <div className="max-w-2xl flex flex-col gap-4">
      <Link
        to={`/onderzoek/${researchId}/traject`}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Flow
      </Link>

      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold">{automation.name}</h2>
          <p className="text-sm text-muted-foreground">{formatAutomationRule(automation)}</p>
        </div>
        <Badge variant={automation.status === "actief" ? "success" : "secondary"}>
          {automation.status}
        </Badge>
      </div>

      {hasMessage && (
        <Card>
          <CardContent className="flex flex-col gap-5 pt-6">
            {automation.channel === "e-mail" && (
              <div className="flex flex-col gap-2">
                <Label htmlFor="subject">Onderwerp</Label>
                <Input
                  id="subject"
                  defaultValue={automation.messageSubject ?? "Uitnodiging: deel je mening"}
                />
              </div>
            )}

            {automation.channel === "e-mail" ? (
              <EmailComposer />
            ) : (
              <div className="flex flex-col gap-2">
                <Label htmlFor="message">Bericht</Label>
                <textarea
                  id="message"
                  rows={4}
                  className="flex min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  defaultValue="Hoi {naam}, wil jij onze vragenlijst invullen? {link}"
                />
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <Button variant="outline" onClick={() => navigate(`/onderzoek/${researchId}/traject`)}>
                Annuleren
              </Button>
              <Button onClick={() => navigate(`/onderzoek/${researchId}/traject`)}>Opslaan</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {!hasMessage && (
        <Card>
          <CardContent className="flex items-center justify-between gap-4 py-6">
            <p className="text-sm text-muted-foreground">
              Deze actie start direct een vragenlijst zonder apart bericht.
            </p>
            <Button variant="outline" onClick={() => navigate(`/onderzoek/${researchId}/traject`)}>
              Terug
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
