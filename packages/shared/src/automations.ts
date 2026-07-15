import type { Automation } from "./index";

export function getAutomationsForResearch(researchId: string, automations: Automation[]) {
  return automations.filter((automation) => automation.researchId === researchId);
}

export function getAutomationById(id: string, automations: Automation[]) {
  return automations.find((automation) => automation.id === id);
}

export function formatAutomationRule(automation: Automation): string {
  if (automation.trigger === "start_point") {
    if (automation.action === "send_message") {
      const channel = automation.channel ?? "e-mail";
      return `Bij binnenkomst via startpunt, verstuur uitnodiging via ${channel}.`;
    }

    return `Bij binnenkomst via startpunt, start "${automation.actionSurveyTitle}".`;
  }

  const condition = automation.condition ? ` en ${automation.condition}` : "";
  const delay = automation.delay ? `, na ${automation.delay}` : "";

  if (automation.action === "send_message") {
    const channel = automation.channel ?? "e-mail";
    return `Wanneer "${automation.triggerSurveyTitle}" is afgerond${condition}${delay}, verstuur bericht via ${channel}.`;
  }

  return `Wanneer "${automation.triggerSurveyTitle}" is afgerond${condition}${delay}, verstuur "${automation.actionSurveyTitle}".`;
}

export function formatAutomationAction(automation: Automation): string {
  if (automation.action === "send_message") {
    return `Uitnodiging via ${automation.channel ?? "e-mail"}`;
  }

  return `Start "${automation.actionSurveyTitle}"`;
}
