import { inventoryCopy } from "../inventory";
import { messages, type Locale } from "../messages";
import { monitoringCopy } from "../monitoring-copy";
import type { Mode } from "../preferences";
import { copy } from "../ui-copy";
import type { NavId } from "./nav";

/** Navigation labels for one locale and mode; shared by the shell and by pages that link to other modules. */
export function navLabels(locale: Locale, mode: Mode): Record<NavId, string> {
  const t = copy[locale];
  return {
    overview: t.nav.overview[mode], alerts: mode === "easy" ? t.nav.problems : messages[locale].alerts,
    monitoring: monitoringCopy[locale].title,
    assets: mode === "easy" ? t.nav.devices : inventoryCopy[locale].title,
    topology: inventoryCopy[locale].topology,
    siem: t.nav.siem, incidents: t.nav.incidents, hunting: t.nav.hunting, mitre: t.nav.mitre, logs: t.nav.logs,
    vulns: t.nav.vulns, playbooks: t.nav.playbooks, dashboards: t.nav.dashboards, syslog: t.nav.syslog, configs: t.nav.configs,
    knowledge: t.nav.knowledge, aiModels: t.nav.aiModels, pentest: t.nav.pentest, aiShield: t.nav.aiShield,
    learning: t.nav.learning, lab: t.nav.lab, agents: t.nav.agents, scope: t.nav.scope,
    systems: t.nav.systems, platform: t.nav.platform,
  };
}
