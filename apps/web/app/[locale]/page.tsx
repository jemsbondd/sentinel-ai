import Link from "next/link";
import { notFound } from "next/navigation";
import { Brand, LanguageSwitch } from "../chrome";
import { inventoryCopy } from "../inventory";
import { monitoringCopy } from "../monitoring-copy";
import { isLocale, messages } from "../messages";
import { currentSession, signOut } from "../session";
import { Submit } from "../submit";

const siteCounts = [12, 8, 4];
const activity = [2, 4, 3, 6, 4, 2, 3];

export default async function Home({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const t = messages[locale];
  const account = await currentSession();
  const { error } = await searchParams;
  const metrics = [
    { name: t.sites, value: siteCounts.length, description: t.monitored, icon: "▦" },
    { name: t.assets, value: siteCounts.reduce((total, count) => total + count, 0), description: t.inventoried, icon: "◇" },
    { name: t.alertMetric, value: t.alertNames.length, description: t.requiresReview, icon: "!" },
  ];

  return (
    <div className="shell">
      <a className="skip" href="#main">{t.skip}</a>
      <aside className="rail">
        <Link href={`/${locale}`}><Brand /></Link>
        <nav aria-label={t.nav}>
          <a href="#overview"><span aria-hidden="true">◫</span>{t.overview}</a>
          <a href="#sites"><span aria-hidden="true">▦</span>{t.sites}</a>
          <a href="#alerts"><span aria-hidden="true">◉</span>{t.alerts}</a>
          <Link href={`/${locale}/assets`}>{inventoryCopy[locale].title}</Link>
          <Link href={`/${locale}/topology`}>{inventoryCopy[locale].topology}</Link>
          <Link href={`/${locale}/monitoring`}>{monitoringCopy[locale].title}</Link>
        </nav>
      </aside>
      <main id="main" tabIndex={-1}>
        <div className="toolbar">
          <LanguageSwitch locale={locale} />
          {account ? (
            <form action={signOut.bind(null, locale)} className="account">
              {account.username && <span className="username">{account.username}</span>}
              <Submit label={t.signOut} pending={t.pending} />
            </form>
          ) : <Link className="button" href={`/${locale}/sign-in`}>{t.signIn}</Link>}
        </div>
        {(error === "unavailable" || account?.unavailable) && <p className="error" role="alert">{t.unavailable}</p>}
        <header className="hero" id="overview">
          <h1>{t.title}</h1>
          <p>{t.intro}</p>
          <p className="demo"><strong>{t.demo}</strong><span>{t.demoDetail}</span></p>
        </header>
        <dl className="metrics">
          {metrics.map(({ name, value, description, icon }) => (
            <div className="panel metric" key={name}>
              <dt>{name}</dt>
              <dd>
                <span className="metric-value">{value}</span>
                <span className="metric-description">{description}</span>
                <span className="metric-icon" aria-hidden="true">{icon}</span>
              </dd>
            </div>
          ))}
        </dl>
        <div className="content-grid">
          <section className="panel chart" aria-labelledby="activity-title">
            <h2 id="activity-title">{t.trend}</h2>
            <p className="period">{t.period}</p>
            <ol className="bars">
              {activity.map((count, index) => (
                <li key={t.days[index]}>
                  <span className="bar-track" aria-hidden="true">
                    <span className="bar" style={{ height: `${count / 6 * 100}%` }} />
                  </span>
                  <span className="day">{t.days[index]}</span>
                  <span className="sr-only"> {count}</span>
                </li>
              ))}
            </ol>
          </section>
          <section className="panel" id="alerts" aria-labelledby="alerts-title">
            <h2 id="alerts-title">{t.activeAlerts}</h2>
            <ul className="alerts">
              {t.alertNames.map((name) => (
                <li key={name}>
                  <span className="alert-icon" aria-hidden="true">!</span>
                  <div><strong>{name}</strong><span>{t.siteNames[1]}</span></div>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <section className="panel" id="sites" aria-labelledby="sites-title">
          <h2 id="sites-title">{t.sites}</h2>
          <ul className="sites">
            {t.siteNames.map((name, index) => (
              <li key={name}>
                <strong>{name}</strong>
                <span>{siteCounts[index]} {t.assets.toLocaleLowerCase(locale)}</span>
                <span className={`status ${index === 1 ? "attention" : ""}`}>
                  {index === 1 ? t.attention : t.operational}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
