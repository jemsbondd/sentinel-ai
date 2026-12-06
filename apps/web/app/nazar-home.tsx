import { isOk, loadAlerts } from "./api";
import { HomeCard, loadIncidents, loadScope } from "./directions";
import { homeCopy, sectionIds, sections, type Column } from "./home-copy";
import type { Locale } from "./messages";

const count = (template: string, n: number) => template.replace("{n}", String(n));

/** Nazar home after sign-in: two columns (Monitoring, Practical work), three cards each. */
export async function NazarHome({ locale }: { locale: Locale }) {
  const h = homeCopy[locale];
  const [alerts, incidents, scope] = await Promise.all([loadAlerts(), loadIncidents(), loadScope()]);
  const open = isOk(alerts) ? alerts.data.filter((a) => !a.resolved_at).length : null;
  const active = incidents.state === "ok" ? incidents.data.stats.active : null;
  const authorized = scope.state === "ok" ? scope.data.authorizations.filter((a) => a.status === "active").length : null;
  const badges: Partial<Record<(typeof sectionIds)[number], string | null>> = {
    alerts: open === null ? null : count(h.badges.open, open),
    security: active === null ? null : count(h.badges.active, active),
    blue: active === null ? null : count(h.badges.active, active),
    red: authorized === null ? null : count(h.badges.authorized, authorized),
  };
  return (
    <div className="nazar-home">
      <header className="home-head">
        <h1>{h.title}</h1>
        <p className="muted">{h.tagline}</p>
      </header>
      <div className="home-columns">
        {(["monitoring", "practice"] as Column[]).map((column) => (
          <section key={column} className={`home-column column-${column}`} aria-labelledby={`col-${column}`}>
            <h2 id={`col-${column}`}>{h.columns[column]}</h2>
            <ul role="list" className="home-cards">
              {sectionIds.filter((id) => sections[id].column === column).map((id) => (
                <li key={id}><HomeCard locale={locale} id={id} badge={badges[id]} /></li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
