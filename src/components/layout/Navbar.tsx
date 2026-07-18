"use client";

import { useTranslations } from "next-intl";
import { useProfile } from "@/context/ProfileContext";
import { useSidebar } from "@/context/SidebarContext";
import { Link } from "@/i18n/navigation";
import { ProfileAvatar } from "@/components/ui/ProfileAvatar";
import { LocaleSwitcher } from "./LocaleSwitcher";

export function Navbar() {
  const t = useTranslations("nav");
  const { fullName } = useProfile();
  const { isOpen, toggle } = useSidebar();

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface">
      <div className="flex h-16 items-center gap-3 px-4 md:px-6">
        <button
          type="button"
          onClick={toggle}
          aria-label={isOpen ? t("closeMenu") : t("openMenu")}
          aria-expanded={isOpen}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-foreground transition hover:bg-brand-soft"
        >
          <span className="sr-only">{isOpen ? t("closeMenu") : t("openMenu")}</span>
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M3 6h18M3 12h18M3 18h18" />
          </svg>
        </button>

        <Link
          href="/"
          aria-label={t("homeLink")}
          className="flex items-center gap-2 rounded-lg px-1 py-1 transition hover:opacity-80"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-base font-bold text-white">
            A
          </span>
          <span className="text-lg font-semibold tracking-tight">WebApp</span>
        </Link>

        <div className="ml-auto flex items-center gap-2 md:gap-4">
          <LocaleSwitcher />
          <div className="flex items-center gap-2 md:gap-3">
            <span className="hidden text-sm font-medium sm:block">
              {fullName}
            </span>
            <ProfileAvatar size="sm" />
          </div>
        </div>
      </div>
    </header>
  );
}
