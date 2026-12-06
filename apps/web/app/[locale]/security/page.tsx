import { notFound, redirect } from "next/navigation";
import { isLocale } from "../../messages";
import { currentSession } from "../../session";
import { AppShell } from "../../shell/AppShell";
import Link from "next/link";
import { Direction, Value, loadIncidents, loadSiem, loadSyslog, loadVulns } from "../../directions";
import { homeCopy } from "../../home-copy";

export default async function Security({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  if (!(await currentSession())?.username) redirect(`/${locale}/sign-in`);
  const k = homeCopy[locale].securityKpi;
  const [incidents, vulns, syslog, siem] = await Promise.all([loadIncidents(), loadVulns(), loadSyslog(), loadSiem()]);
  const received = syslog.state === "ok" ? syslog.data.last_24h.reduce((a, b) => a + b, 0) : 0;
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
          <div className="sec-kpi tone-critical"><dt>{k.siemAttacks}</dt><dd><Value locale={locale} got={siem} pick={() => siem.state === "ok" && Object.values(siem.data.counts.attack).reduce((a, b) => a + b, 0)} /></dd></div>
          <div className="sec-kpi tone-high"><dt>{k.siemAttackers}</dt><dd><Value locale={locale} got={siem} pick={() => siem.state === "ok" && siem.data.attackers.length} /></dd></div>
          <div className="sec-kpi tone-medium"><dt>{k.siemProblems}</dt><dd><Value locale={locale} got={siem} pick={() => siem.state === "ok" && siem.data.open_problems.length} /></dd></div>
        </dl>
        <p><Link href={`/${locale}/siem`}>{k.siemLink} →</Link></p>
        {syslog.state === "ok" && received === 0 && <p className="banner stale" role="status"><strong>{k.telemetry}:</strong> {k.siemMissing}</p>}
      </Direction>
    </AppShell>
  );
}
