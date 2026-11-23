import Link from "next/link";
import type { ReactNode } from "react";
import { Brand, LanguageSwitch } from "./chrome";
import { inventoryCopy } from "./inventory";
import { messages, type Locale } from "./messages";

export function InventoryShell({ locale, area, children }: {
  locale: Locale; area: "assets" | "topology"; children: ReactNode;
}) {
  const t = inventoryCopy[locale];
  return (
    <div className="shell">
      <a className="skip" href="#main">{messages[locale].skip}</a>
      <aside className="rail">
        <Link href={`/${locale}`}><Brand /></Link>
        <nav aria-label={messages[locale].nav}>
          <Link href={`/${locale}`}>{t.back}</Link>
          <Link href={`/${locale}/assets`} aria-current={area === "assets" ? "page" : undefined}>{t.title}</Link>
          <Link href={`/${locale}/topology`} aria-current={area === "topology" ? "page" : undefined}>{t.topology}</Link>
        </nav>
      </aside>
      <main id="main" tabIndex={-1} className="inventory">
        <div className="toolbar"><LanguageSwitch locale={locale} path={`/${area}`} /></div>
        <header className="hero">
          <h1>{area === "assets" ? t.title : t.topology}</h1>
          <p>{t.demo}</p>
        </header>
        {children}
      </main>
    </div>
  );
}
