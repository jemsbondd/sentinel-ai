import { notFound, redirect } from "next/navigation";
import { isLocale, type Locale } from "../../messages";
import { currentSession } from "../../session";
import { AppShell } from "../../shell/AppShell";
import { cookies } from "next/headers";
import { Direction } from "../../directions";
import { EasyDashboard } from "../../dashboards/EasyDashboard";
import { ExpertDashboard } from "../../dashboards/ExpertDashboard";
import { ProDashboard } from "../../dashboards/ProDashboard";
import { loadDashboard } from "../../dashboards/data";
import { modeCookie, parseMode } from "../../preferences";
import { ServersPanel } from "../../servers-panel";

/** Systems status: the mode-specific infrastructure dashboard, then the modules it gathers. */
export default async function Status({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  if (!(await currentSession())?.username) redirect(`/${locale}/sign-in`);
  const mode = parseMode((await cookies()).get(modeCookie)?.value);
  const data = await loadDashboard({ history: mode === "professional", topology: mode === "expert", mode });
  return (
    <AppShell locale={locale as Locale}>
      {mode === "easy" ? <EasyDashboard locale={locale} d={data} />
        : mode === "expert" ? <ExpertDashboard locale={locale} d={data} />
        : <ProDashboard locale={locale} d={data} />}
      <div className="direction-tail"><ServersPanel locale={locale} /></div>
      <div className="direction-tail"><Direction locale={locale} id="status" /></div>
    </AppShell>
  );
}
