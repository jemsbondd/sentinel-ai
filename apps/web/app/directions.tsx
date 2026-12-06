import Link from "next/link";
import type { ReactNode } from "react";
import { homeCopy, sectionModules, sections, type SectionId } from "./home-copy";
import type { Locale } from "./messages";
import type { ScopeAuthorization } from "./scope-copy";
import type { IncidentStats, VulnStats } from "./secops-copy";
import { inventoryRequest } from "./session";
import { Icon } from "./shell/Icon";

type Got<T> = { state: "ok"; data: T } | { state: "forbidden" | "error" };
async function get<T>(path: string): Promise<Got<T>> {
  const response = await inventoryRequest(path);
  if (response?.ok) return { state: "ok", data: await response.json() };
  return { state: response?.status === 403 ? "forbidden" : "error" };
}

export const loadIncidents = () => get<{ stats: IncidentStats }>("/incidents?limit=1");
export const loadVulns = () => get<{ stats: VulnStats }>("/vulnerabilities?limit=1");
export const loadScope = () => get<{ authorizations: ScopeAuthorization[] }>("/scope/authorizations");
export const loadSyslog = () => get<{ last_24h: number[] }>("/syslog/messages?limit=1");
export const loadSiem = () => get<{ counts: { attack: Record<string, number> }; attackers: unknown[]; open_problems: unknown[] }>("/siem/summary?hours=24");
export const loadSystems = () => get<{ systems: unknown[] }>("/systems");

/** A number, or an honest word when it is not available: never a made-up zero. */
export function Value({ locale, got, pick }: { locale: Locale; got: Got<unknown>; pick: () => ReactNode }) {
  const h = homeCopy[locale];
  if (got.state === "ok") return <>{pick()}</>;
  return <span className="muted small" title={got.state === "forbidden" ? h.forbidden : h.unavailable}>{h.noData}</span>;
}

/** Shared frame of the six direction pages: title, intro, live summary, working modules and what is planned. */
export function Direction({ locale, id, children }: { locale: Locale; id: SectionId; children?: ReactNode }) {
  const h = homeCopy[locale];
  const s = h.sections[id];
  return (
    <div className={`direction direction-${id}`}>
      <header className="page-head">
        <div><p className="eyebrow">{h.columns[sections[id].column]}</p><h1>{s.title}</h1><p className="muted">{s.intro}</p></div>
      </header>
      {children}
      <section className="panel" aria-labelledby={`${id}-modules`}>
        <h2 id={`${id}-modules`}>{h.modules}</h2>
        <ul className="module-links" role="list">
          {Object.entries(sectionModules[id]).map(([key, link]) => (
            <li key={key}>
              <Link href={`/${locale}${link.href}`} className={`module-link kind-${link.kind}`}>
                <span>{h.moduleNames[key] ?? key}</span>
                <span className={`chip kind-chip kind-${link.kind}`}>{h.kinds[link.kind]}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="panel planned-panel" aria-labelledby={`${id}-planned`}>
        <h2 id={`${id}-planned`}>{h.planned} <span className="chip kind-chip kind-planned">{h.kinds.planned}</span></h2>
        <ul>{s.planned.map((line) => <li key={line}>{line}</li>)}</ul>
      </section>
    </div>
  );
}

export function HomeCard({ locale, id, badge }: { locale: Locale; id: SectionId; badge?: string | null }) {
  const h = homeCopy[locale];
  return (
    <Link href={`/${locale}${sections[id].path}`} className={`home-card card-${id}`}>
      <span className="home-card-icon" aria-hidden="true"><Icon name={sections[id].icon} /></span>
      <span className="home-card-body">
        <span className="home-card-title">{h.sections[id].title}</span>
        <span className="home-card-text">{h.sections[id].card}</span>
        {badge && <span className="chip home-card-badge">{badge}</span>}
      </span>
      <span className="home-card-go" aria-hidden="true"><Icon name="right" /></span>
    </Link>
  );
}
