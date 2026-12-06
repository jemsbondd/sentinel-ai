import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isLocale } from "../../messages";
import { secopsCopy, type Technique } from "../../secops-copy";
import { Kpis } from "../../secops-ui";
import { currentSession, inventoryRequest } from "../../session";
import { AppShell } from "../../shell/AppShell";

type Catalog = { tactics: { id: keyof (typeof secopsCopy)["en"]["mitre"]["tactics"]; name: string }[]; techniques: Technique[] };

export default async function Mitre({ params, searchParams }: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  if (!(await currentSession())) redirect(`/${locale}/sign-in`);
  const t = secopsCopy[locale];
  const m = t.mitre;
  const raw = (await searchParams).q;
  const needle = typeof raw === "string" ? raw.trim().toLowerCase().slice(0, 60) : "";
  const response = await inventoryRequest("/mitre");
  const data: Catalog | null = response?.ok ? await response.json() : null;
  const matches = (tech: Technique) => !needle || tech.id.toLowerCase().includes(needle) || tech.name.toLowerCase().includes(needle);
  const seen = data?.techniques.filter((tech) => (tech.incidents ?? 0) > 0).length ?? 0;
  const covered = data?.techniques.filter((tech) => tech.playbooks?.length).length ?? 0;

  return (
    <AppShell locale={locale}>
      <div className="inventory secops">
        <header className="page-head">
          <div><h1>{m.title}</h1><p className="muted">{m.intro}</p></div>
          <form method="get" className="inventory-form"><label>{m.search}<input type="search" name="q" defaultValue={needle} maxLength={60} placeholder="T1566 / Phishing" /></label></form>
        </header>
        {!data && <p className="error" role="alert">{t.results.error}</p>}
        {data && <Kpis items={[
          { label: m.tagged, value: `${seen} / ${data.techniques.length}`, tone: seen ? "high" : "muted" },
          { label: m.coverage, value: `${covered} / ${data.techniques.length}`, tone: "ok" },
        ]} />}
        <p className="mitre-legend">
          <span className="cell-demo hit" /> {m.legendIncident}
          <span className="cell-demo active" /> {m.legendActive}
          <span className="cell-demo pb">◆</span> {m.legendPlaybook}
        </p>
        {data && needle && <ul className="mitre-matches" aria-label={m.search}>
          {data.techniques.filter(matches).slice(0, 20).map((tech) => (
            <li key={tech.id}><a href={`#${tech.id}`}><code>{tech.id}</code>{tech.name}</a></li>
          ))}
        </ul>}
        {data && <div className="mitre-matrix" role="list">
          {data.tactics.map((tactic) => {
            const techniques = data.techniques.filter((tech) => tech.tactics.includes(tactic.id));
            return (
              <section key={tactic.id} className="mitre-col" role="listitem" aria-labelledby={`tac-${tactic.id}`}>
                <h2 id={`tac-${tactic.id}`}><span>{m.tactics[tactic.id] ?? tactic.name}</span><small>{tactic.id}</small></h2>
                <ul>
                  {techniques.map((tech) => (
                    <li key={tech.id} id={tech.tactics[0] === tactic.id ? tech.id : undefined}
                      className={`mitre-cell${(tech.incidents ?? 0) > 0 ? " hit" : ""}${(tech.active ?? 0) > 0 ? " active" : ""}${matches(tech) ? "" : " dim"}`}>
                      <code>{tech.id}</code>
                      <span>{tech.name}</span>
                      {!!tech.incidents && <Link href={`/${locale}/incidents`} className="count">{tech.incidents} {m.incidents}</Link>}
                      {!!tech.playbooks?.length && <span className="pb" title={tech.playbooks.join(", ")}>◆</span>}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>}
        <p className="muted"><small>{m.attribution}</small></p>
      </div>
    </AppShell>
  );
}
