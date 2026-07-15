import { MOCK_CAMPAIGNS, MOCK_SURVEYS, PageHeader } from "@pinio/shared";
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Label, Tabs, TabsContent, TabsList, TabsTrigger } from "@pinio/ui";
import { MessageSquare, Plus, Smartphone } from "lucide-react";
import { Link, Route, Routes, useNavigate } from "react-router-dom";

function MessagingListPage() {
  return (
    <div className="p-8">
      <PageHeader
        title="SMS & WhatsApp"
        description="Verstuur berichten via SMS en WhatsApp"
        actions={
          <Button asChild>
            <Link to="/berichten/nieuw">
              <Plus className="h-4 w-4" />
              Nieuw bericht
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4">
        {MOCK_CAMPAIGNS.map((campaign) => (
          <Card key={campaign.id}>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>{campaign.surveyTitle}</CardTitle>
                <CardDescription>
                  {campaign.channel} · {campaign.sent} verzonden · {campaign.completed} voltooid
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={campaign.status === "actief" ? "success" : "warning"}>{campaign.status}</Badge>
                <ChannelIcon channel={campaign.channel} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex gap-6 text-sm">
                <div>
                  <span className="text-muted-foreground">Open rate: </span>
                  <span className="font-medium">{campaign.sent > 0 ? Math.round((campaign.opened / campaign.sent) * 100) : 0}%</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Conversie: </span>
                  <span className="font-medium">{campaign.sent > 0 ? Math.round((campaign.completed / campaign.sent) * 100) : 0}%</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function ChannelIcon({ channel }: { channel: string }) {
  if (channel === "sms") return <Smartphone className="h-5 w-5 text-muted-foreground" />;
  return <MessageSquare className="h-5 w-5 text-muted-foreground" />;
}

function MessagingCreatePage() {
  const navigate = useNavigate();

  return (
    <div className="p-8">
      <PageHeader title="Nieuw bericht" description="Kies SMS of WhatsApp en stel uw verzending in" />

      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <Tabs defaultValue="sms">
            <TabsList>
              <TabsTrigger value="sms">SMS</TabsTrigger>
              <TabsTrigger value="whatsapp">WhatsApp</TabsTrigger>
            </TabsList>

            <TabsContent value="sms" className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label>Vragenlijst</Label>
                <Input defaultValue={MOCK_SURVEYS[1].title} />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Bericht</Label>
                <Input defaultValue="Hallo! Vul onze korte vragenlijst in: pinio.nl/s/abc123" />
              </div>
            </TabsContent>

            <TabsContent value="whatsapp" className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label>Vragenlijst</Label>
                <Input defaultValue={MOCK_SURVEYS[2].title} />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Template</Label>
                <Input defaultValue="survey_invitation_nl" />
              </div>
            </TabsContent>
          </Tabs>

          <div className="mt-6 flex gap-2">
            <Button variant="outline" onClick={() => navigate("/berichten")}>Annuleren</Button>
            <Button onClick={() => navigate("/berichten")}>Bericht versturen</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function DistributionRoutes() {
  return (
    <Routes>
      <Route index element={<MessagingListPage />} />
      <Route path="nieuw" element={<MessagingCreatePage />} />
    </Routes>
  );
}
