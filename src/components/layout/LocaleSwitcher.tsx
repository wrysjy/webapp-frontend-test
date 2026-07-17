"use client";

import { useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";

const labelKeys: Record<Locale, "thai" | "english"> = {
  th: "thai",
  en: "english",
};

const shortLabels: Record<Locale, string> = {
  th: "TH",
  en: "EN",
};

export function LocaleSwitcher() {
  const t = useTranslations("nav");
  const activeLocale = useLocale() as Locale;
  const router = useRouter();
  // `usePathname` from next-intl returns the path without the locale prefix,
  // so replacing with a new locale keeps the user on the same page.
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  function switchTo(locale: Locale) {
    if (locale === activeLocale) return;
    startTransition(() => {
      router.replace(pathname, { locale });
    });
  }

  return (
    <div
      role="group"
      aria-label={t("language")}
      className={`flex items-center rounded-lg border border-border p-0.5 ${
        isPending ? "opacity-60" : ""
      }`}
    >
      {routing.locales.map((locale) => {
        const isActive = locale === activeLocale;
        return (
          <button
            key={locale}
            type="button"
            onClick={() => switchTo(locale)}
            aria-pressed={isActive}
            title={t(labelKeys[locale])}
            className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
              isActive
                ? "bg-brand text-white"
                : "text-muted hover:bg-brand-soft hover:text-brand-strong"
            }`}
          >
            {shortLabels[locale]}
            <span className="sr-only"> — {t(labelKeys[locale])}</span>
          </button>
        );
      })}
    </div>
  );
}
