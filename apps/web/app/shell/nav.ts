import type { Mode } from "../preferences";
import type { IconName } from "./Icon";

export type NavId =
  | "overview" | "alerts" | "monitoring" | "assets" | "topology"
  | "siem" | "incidents" | "hunting" | "mitre" | "logs" | "vulns" | "playbooks"
  | "dashboards" | "syslog" | "configs"
  | "scope"
  | "knowledge" | "aiModels" | "pentest" | "aiShield" | "learning" | "lab" | "agents";

export type NavEntry = { id: NavId; icon: IconName; path?: string; planned?: boolean };
export type NavGroup = { id: "operate" | "infrastructure" | "security" | "ai" | "planned"; items: NavEntry[] };

const operate: NavEntry[] = [
  { id: "overview", icon: "home", path: "" },
  { id: "alerts", icon: "alert", path: "#alerts" },
  { id: "monitoring", icon: "activity", path: "/monitoring" },
  { id: "logs", icon: "terminal", path: "/logs" },
];
const infrastructure: NavEntry[] = [
  { id: "assets", icon: "server", path: "/assets" },
  { id: "topology", icon: "network", path: "/topology" },
];
const security: NavEntry[] = [
  { id: "scope", icon: "target", path: "/scope" },
];
const ai: NavEntry[] = [
  { id: "knowledge", icon: "book", path: "/knowledge" },
  { id: "aiModels", icon: "bot", path: "/ai-models" },
];
const plannedAi: NavEntry[] = [
  { id: "pentest", icon: "target", planned: true },
  { id: "aiShield", icon: "shield", planned: true },
  { id: "learning", icon: "layers", planned: true },
  { id: "lab", icon: "grid", planned: true },
  { id: "agents", icon: "bot", planned: true },
];

/** Only entries with a `path` are real routes. `planned` entries are rendered as inert, labelled placeholders. */
export const navigation: Record<Mode, NavGroup[]> = {
  easy: [
    { id: "operate", items: [operate[0], operate[1], infrastructure[0], operate[3], ai[0]] },
  ],
  professional: [
    { id: "operate", items: operate },
    { id: "infrastructure", items: infrastructure },
    { id: "security", items: security },
    { id: "ai", items: ai },
    { id: "planned", items: [
      { id: "dashboards", icon: "grid", planned: true },
      { id: "syslog", icon: "terminal", planned: true },
      { id: "configs", icon: "file", planned: true },
    ] },
  ],
  expert: [
    { id: "operate", items: operate },
    { id: "infrastructure", items: infrastructure },
    { id: "security", items: security },
    { id: "ai", items: ai },
    { id: "planned", items: [
      ...plannedAi,
      { id: "siem", icon: "shield", planned: true },
      { id: "incidents", icon: "alert", planned: true },
      { id: "hunting", icon: "search", planned: true },
      { id: "mitre", icon: "target", planned: true },
      { id: "vulns", icon: "bug", planned: true },
      { id: "playbooks", icon: "book", planned: true },
    ] },
  ],
};
