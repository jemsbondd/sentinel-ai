import type { Mode } from "../preferences";
import type { IconName } from "./Icon";

export type NavId =
  | "overview" | "alerts" | "monitoring" | "assets" | "topology"
  | "siem" | "incidents" | "hunting" | "mitre" | "logs" | "vulns" | "playbooks"
  | "dashboards" | "syslog" | "configs";

export type NavEntry = { id: NavId; icon: IconName; path?: string; planned?: boolean };
export type NavGroup = { id: "operate" | "infrastructure" | "security" | "planned"; items: NavEntry[] };

const operate: NavEntry[] = [
  { id: "overview", icon: "home", path: "" },
  { id: "alerts", icon: "alert", path: "#alerts" },
  { id: "monitoring", icon: "activity", path: "/monitoring" },
];
const infrastructure: NavEntry[] = [
  { id: "assets", icon: "server", path: "/assets" },
  { id: "topology", icon: "network", path: "/topology" },
];

/** Only entries with a `path` are real routes. `planned` entries are rendered as inert, labelled placeholders. */
export const navigation: Record<Mode, NavGroup[]> = {
  easy: [
    { id: "operate", items: [operate[0], operate[1], infrastructure[0]] },
  ],
  professional: [
    { id: "operate", items: operate },
    { id: "infrastructure", items: infrastructure },
    { id: "planned", items: [
      { id: "dashboards", icon: "grid", planned: true },
      { id: "syslog", icon: "terminal", planned: true },
      { id: "configs", icon: "file", planned: true },
    ] },
  ],
  expert: [
    { id: "operate", items: operate },
    { id: "infrastructure", items: infrastructure },
    { id: "planned", items: [
      { id: "siem", icon: "shield", planned: true },
      { id: "incidents", icon: "alert", planned: true },
      { id: "hunting", icon: "search", planned: true },
      { id: "mitre", icon: "target", planned: true },
      { id: "logs", icon: "terminal", planned: true },
      { id: "vulns", icon: "bug", planned: true },
      { id: "playbooks", icon: "book", planned: true },
    ] },
  ],
};
