"use client";

import { useLocale, useTranslations } from "next-intl";
import { mailHref, phoneHref, siteConfig } from "@/config/site";
import type { Locale } from "@/i18n/routing";

export function Footer() {
  const t = useTranslations("footer");
  const locale = useLocale() as Locale;

  const linkClass =
    "inline-flex items-center gap-2 rounded-md text-sm text-foreground transition hover:text-brand-strong hover:underline";

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto grid max-w-5xl gap-6 px-4 py-8 sm:grid-cols-2 md:px-6">
        <div>
          <h2 className="text-sm font-semibold text-muted uppercase">
            {t("address")}
          </h2>
          <address className="mt-2 text-sm not-italic">
            {siteConfig.address[locale]}
          </address>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-muted uppercase">
            {t("contactUs")}
          </h2>
          <ul className="mt-2 flex flex-col gap-2">
            <li>
              <a href={phoneHref} className={linkClass}>
                <span aria-hidden="true">📞</span>
                <span className="sr-only">{t("phone")}: </span>
                {siteConfig.phone}
              </a>
            </li>
            <li>
              <a href={mailHref} className={linkClass}>
                <span aria-hidden="true">✉️</span>
                <span className="sr-only">{t("email")}: </span>
                {siteConfig.email}
              </a>
            </li>
            <li>
              <a
                href={siteConfig.lineUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                <span aria-hidden="true">💬</span>
                {t("line")}: @webapp
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border px-4 py-4 text-center text-xs text-muted md:px-6">
        © {new Date().getFullYear()} WebApp — {t("rights")}
      </div>
    </footer>
  );
}
