import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { isOk, loadAccess, loadAlerts, platformHealth } from "../api";
import { formatDuration } from "../metrics";
import type { Locale } from "../messages";
import { modeCookie, parseMode, parseTheme, themeCookie } from "../preferences";
import { currentSession, signOut } from "../session";
import { copy } from "../ui-copy";
import { roadmapModules } from "../modules-copy";
import { navLabels } from "./labels";
import { navigation, operatorOnly, type NavId } from "./nav";
import { ShellClient, type ShellNavGroup } from "./ShellClient";

/** Server half of the application shell: resolves identity, preferences and live status, then hands plain data to the client shell. */
export async function AppShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const t = copy[locale];
  const store = await cookies();
  const mode = parseMode(store.get(modeCookie)?.value);
  const theme = parseTheme(store.get(themeCookie)?.value);
  const [account, health, access, alerts] = await Promise.all([currentSession(), platformHealth(), loadAccess(), loadAlerts()]);

  const labels = navLabels(locale, mode);
  const operator = Boolean(account && "platform_operator" in account && account.platform_operator);
  const groups: ShellNavGroup[] = navigation[mode].filter((group) => operator || !operatorOnly.includes(group.id)).map((group) => ({
    id: group.id,
    label: t.navGroups[group.id],
    items: group.items.map((item) => ({
      id: item.id, icon: item.icon, label: labels[item.id], planned: item.planned,
      // A planned entry links to its roadmap page once one exists; until then it stays an inert placeholder.
      href: item.planned && !(roadmapModules as readonly NavId[]).includes(item.id) ? undefined : `/${locale}${item.path}`,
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
