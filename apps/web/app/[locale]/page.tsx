import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { loadAccess } from "../api";
import { DemoDashboard } from "../dashboards/DemoDashboard";
import { EasyDashboard } from "../dashboards/EasyDashboard";
import { ExpertDashboard } from "../dashboards/ExpertDashboard";
import { ProDashboard } from "../dashboards/ProDashboard";
import { loadDashboard } from "../dashboards/data";
import { isLocale } from "../messages";
import { modeCookie, parseMode } from "../preferences";
import { currentSession } from "../session";
import { AppShell } from "../shell/AppShell";
import { copy } from "../ui-copy";

export default async function Home({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { error } = await searchParams;
  const account = await currentSession();
  const mode = parseMode((await cookies()).get(modeCookie)?.value);

  if (!account?.username) {
    return <AppShell locale={locale}><DemoDashboard locale={locale} unavailable={error === "unavailable" || Boolean(account?.unavailable)} /></AppShell>;
  }

  const access = await loadAccess();
  if (access.state === "forbidden") {
    const t = copy[locale];
    return (
      <AppShell locale={locale}>
        <div className="dash"><header className="page-head"><div><h1>{t.dash.noOrgTitle}</h1></div></header>
          <p className="banner forbidden" role="alert">{t.states.forbidden}<br />{t.dash.noOrg}</p></div>
      </AppShell>
    );
  }
  const data = await loadDashboard({ history: mode === "professional", topology: mode === "expert" });
  return (
    <AppShell locale={locale}>
      {mode === "easy" ? <EasyDashboard locale={locale} d={data} />
        : mode === "expert" ? <ExpertDashboard locale={locale} d={data} />
        : <ProDashboard locale={locale} d={data} />}
    </AppShell>
  );
}
