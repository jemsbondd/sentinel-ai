import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { isOk, loadAccess, loadAlerts, platformHealth } from "../api";
import { formatDuration } from "../metrics";
import { inventoryCopy } from "../inventory";
import { messages, type Locale } from "../messages";
import { monitoringCopy } from "../monitoring-copy";
import { modeCookie, parseMode, parseTheme, themeCookie } from "../preferences";
import { currentSession, signOut } from "../session";
import { copy } from "../ui-copy";
import { navigation, type NavId } from "./nav";
import { ShellClient, type ShellNavGroup } from "./ShellClient";

/** Server half of the application shell: resolves identity, preferences and live status, then hands plain data to the client shell. */
export async function AppShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const t = copy[locale];
  const store = await cookies();
  const mode = parseMode(store.get(modeCookie)?.value);
  const theme = parseTheme(store.get(themeCookie)?.value);
  const [account, health, access, alerts] = await Promise.all([currentSession(), platformHealth(), loadAccess(), loadAlerts()]);

  const labels: Record<NavId, string> = {
    overview: t.nav.overview[mode], alerts: mode === "easy" ? t.nav.problems : messages[locale].alerts,
    monitoring: monitoringCopy[locale].title,
    assets: mode === "easy" ? t.nav.devices : inventoryCopy[locale].title,
    topology: inventoryCopy[locale].topology,
    siem: t.nav.siem, incidents: t.nav.incidents, hunting: t.nav.hunting, mitre: t.nav.mitre, logs: t.nav.logs,
    vulns: t.nav.vulns, playbooks: t.nav.playbooks, dashboards: t.nav.dashboards, syslog: t.nav.syslog, configs: t.nav.configs,
    knowledge: t.nav.knowledge, aiModels: t.nav.aiModels, pentest: t.nav.pentest, aiShield: t.nav.aiShield,
    learning: t.nav.learning, lab: t.nav.lab, agents: t.nav.agents, scope: t.nav.scope,
  };
  const groups: ShellNavGroup[] = navigation[mode].map((group) => ({
    id: group.id,
    label: t.navGroups[group.id],
    items: group.items.map((item) => ({
      id: item.id, icon: item.icon, label: labels[item.id], planned: item.planned,
      href: item.planned ? undefined : `/${locale}${item.path ?? ""}`,
    })),
  }));

  const now = isOk(alerts) ? alerts.at : health.at;
  const open = isOk(alerts) ? alerts.data.filter((alert) => !alert.resolved_at) : null;
  const detail = health.api === "up" ? t.shell.healthDetailUp
    : Object.entries(health.checks).filter(([, value]) => value === "down").map(([name]) => name).join(", ") || t.shell.healthDetailDown;

  return (
    <ShellClient
      locale={locale} mode={mode} theme={theme} groups={groups}
      account={account} role={isOk(access) ? access.data.role : null}
      health={{ api: health.api, detail }}
      notifications={open === null ? null : open.slice(0, 8).map((alert) => ({
        id: alert.id, name: alert.device_name, acknowledged: Boolean(alert.acknowledged_at),
        age: t.dash.ago.replace("{age}", formatDuration(now - Date.parse(alert.opened_at), t.units)),
      }))}
      notificationCount={open?.length ?? 0}
      signOut={signOut.bind(null, locale)}
    >
      {children}
    </ShellClient>
  );
}
