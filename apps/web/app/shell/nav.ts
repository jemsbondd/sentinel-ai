import type { Mode } from "../preferences";
import type { IconName } from "./Icon";

export type NavId =
  | "overview" | "alerts" | "status" | "security" | "operations" | "blue" | "red" | "monitoring" | "assets" | "topology"
  | "siem" | "incidents" | "hunting" | "mitre" | "logs" | "vulns" | "playbooks"
  | "dashboards" | "syslog" | "configs"
  | "scope" | "webscan" | "systems" | "platform"
  | "knowledge" | "aiModels" | "pentest" | "aiShield" | "learning" | "lab" | "agents";

/** `planned` entries have a page that describes the module honestly but no implementation yet. */
export type NavEntry = { id: NavId; icon: IconName; path: string; planned?: boolean };
export type NavGroup = { id: "monitoring" | "practice" | "operate" | "infrastructure" | "security" | "ai" | "planned" | "admin"; items: NavEntry[] };

const entries = {
  overview: { id: "overview", icon: "home", path: "" },
  alerts: { id: "alerts", icon: "bell", path: "/alerts" },
  status: { id: "status", icon: "server", path: "/status" },
  security: { id: "security", icon: "shield", path: "/security" },
  operations: { id: "operations", icon: "terminal", path: "/operations" },
  blue: { id: "blue", icon: "shield", path: "/blue" },
  red: { id: "red", icon: "target", path: "/red" },
  monitoring: { id: "monitoring", icon: "activity", path: "/monitoring" },
  logs: { id: "logs", icon: "terminal", path: "/logs" },
  assets: { id: "assets", icon: "server", path: "/assets" },
  topology: { id: "topology", icon: "network", path: "/topology" },
  scope: { id: "scope", icon: "target", path: "/scope" },
  webscan: { id: "webscan", icon: "search", path: "/webscan" },
  systems: { id: "systems", icon: "layers", path: "/systems" },
  platform: { id: "platform", icon: "user", path: "/platform" },
  knowledge: { id: "knowledge", icon: "book", path: "/knowledge" },
  aiModels: { id: "aiModels", icon: "bot", path: "/ai-models" },
  incidents: { id: "incidents", icon: "alert", path: "/incidents" },
  vulns: { id: "vulns", icon: "bug", path: "/vulnerabilities" },
  playbooks: { id: "playbooks", icon: "book", path: "/playbooks" },
  mitre: { id: "mitre", icon: "target", path: "/mitre" },
  dashboards: { id: "dashboards", icon: "grid", path: "/dashboards", planned: true },
  syslog: { id: "syslog", icon: "terminal", path: "/syslog" },
  configs: { id: "configs", icon: "file", path: "/configs", planned: true },
  siem: { id: "siem", icon: "shield", path: "/siem", planned: true },
  hunting: { id: "hunting", icon: "search", path: "/hunting", planned: true },
  pentest: { id: "pentest", icon: "target", path: "/pentest", planned: true },
  aiShield: { id: "aiShield", icon: "shield", path: "/ai-shield", planned: true },
  learning: { id: "learning", icon: "layers", path: "/learning", planned: true },
  lab: { id: "lab", icon: "grid", path: "/lab", planned: true },
  agents: { id: "agents", icon: "bot", path: "/agents", planned: true },
} satisfies Record<NavId, NavEntry>;

export const navEntries: Record<NavId, NavEntry> = entries;
const pick = (...ids: NavId[]) => ids.map((id) => navEntries[id]);

// Nazar's six directions come first in every mode; the working modules they gather follow.
const directions: NavGroup[] = [
  { id: "monitoring", items: pick("overview", "alerts", "status", "security") },
  { id: "practice", items: pick("operations", "blue", "red") },
];

export const navigation: Record<Mode, NavGroup[]> = {
  easy: [
    ...directions,
    { id: "operate", items: pick("assets", "logs", "knowledge") },
    { id: "admin", items: pick("platform") },
  ],
  professional: [
    ...directions,
    { id: "infrastructure", items: pick("assets", "topology", "systems", "monitoring") },
    { id: "security", items: pick("incidents", "vulns", "playbooks", "scope", "webscan", "syslog", "logs") },
    { id: "ai", items: pick("knowledge", "aiModels") },
    { id: "planned", items: pick("dashboards", "configs") },
    { id: "admin", items: pick("platform") },
  ],
  expert: [
    ...directions,
    { id: "infrastructure", items: pick("assets", "topology", "systems", "monitoring") },
    { id: "security", items: pick("incidents", "vulns", "playbooks", "mitre", "scope", "webscan", "syslog", "logs") },
    { id: "ai", items: pick("knowledge", "aiModels") },
    { id: "planned", items: pick("siem", "hunting", "configs", "dashboards", "pentest", "aiShield", "learning", "lab", "agents") },
    { id: "admin", items: pick("platform") },
  ],
};

/** Groups only some accounts may see; the API enforces the same rule independently. */
export const operatorOnly: NavGroup["id"][] = ["admin"];
