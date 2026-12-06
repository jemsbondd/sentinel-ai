import { notFound, redirect } from "next/navigation";
import { isLocale } from "../../messages";
import { currentSession } from "../../session";
import { AppShell } from "../../shell/AppShell";
import { Direction, Value, loadIncidents, loadSyslog, loadVulns } from "../../directions";
import { homeCopy } from "../../home-copy";

export default async function Security({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  if (!(await currentSession())?.username) redirect(`/${locale}/sign-in`);
  const k = homeCopy[locale].securityKpi;
  const [incidents, vulns, syslog] = await Promise.all([loadIncidents(), loadVulns(), loadSyslog()]);
  const errors = (s: typeof syslog) => s.state === "ok" ? s.data.last_24h.slice(0, 4).reduce((a, b) => a + b, 0) : 0;
  return (
    <AppShell locale={locale}>
      <Direction locale={locale} id="security">
        <dl className="sec-kpis">
          <div className="sec-kpi tone-high"><dt>{k.incidents}</dt><dd><Value locale={locale} got={incidents} pick={() => incidents.state === "ok" && incidents.data.stats.active} /></dd></div>
          <div className="sec-kpi tone-critical"><dt>{k.critical}</dt><dd><Value locale={locale} got={incidents} pick={() => incidents.state === "ok" && incidents.data.stats.critical} /></dd></div>
          <div className="sec-kpi tone-medium"><dt>{k.vulns}</dt><dd><Value locale={locale} got={vulns} pick={() => vulns.state === "ok" && vulns.data.stats.active} /></dd></div>
          <div className="sec-kpi tone-medium"><dt>{k.overdue}</dt><dd><Value locale={locale} got={vulns} pick={() => vulns.state === "ok" && vulns.data.stats.overdue} /></dd></div>
          <div className="sec-kpi tone-low"><dt>{k.syslog}</dt><dd><Value locale={locale} got={syslog} pick={() => errors(syslog)} /></dd></div>
        </dl>
        <p className="banner stale" role="status"><strong>{k.telemetry}:</strong> {k.siemMissing}</p>
      </Direction>
    </AppShell>
  );
}
