import Link from "next/link";
import { locales, messages, type Locale } from "./messages";

export function Brand() {
  return (
    <span className="brand">
      <span className="mark" aria-hidden="true"><span>⌁</span></span>
      Sentinel AI
    </span>
  );
}

export function LanguageSwitch({ locale, path = "" }: { locale: Locale; path?: string }) {
  return (
    <nav className="languages" aria-label={messages[locale].language}>
      {locales.map((language) => (
        <Link
          key={language}
          href={`/${language}${path}`}
          hrefLang={language}
          lang={language}
          aria-label={language === "uz" ? "O‘zbekcha" : "English"}
          aria-current={locale === language ? "page" : undefined}
        >
          {language.toUpperCase()}
        </Link>
      ))}
    </nav>
  );
}
