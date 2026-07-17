"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useSidebar } from "@/context/SidebarContext";
import { Link, usePathname } from "@/i18n/navigation";

const CONTACT_LINKS = [
  { href: "/contact/list", key: "contactList" },
  { href: "/contact/create", key: "contactCreate" },
] as const;

export function Sidebar() {
  const t = useTranslations("sidebar");
  const { isOpen, close, closeOnMobile } = useSidebar();
  const pathname = usePathname();

  const isContactSection = pathname.startsWith("/contact");
  const [locationError, setLocationError] = useState<string | null>(null);

  // `null` means untouched, so the submenu follows the route: expanded while
  // on a contact page. Clicking the header pins it either way.
  const [contactOverride, setContactOverride] = useState<boolean | null>(null);
  const contactExpanded = contactOverride ?? isContactSection;

  function handleCurrentLocation() {
    setLocationError(null);

    if (!("geolocation" in navigator)) {
      setLocationError(t("locationUnsupported"));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        window.open(
          `https://www.google.com/maps?q=${coords.latitude},${coords.longitude}`,
          "_blank",
          "noopener,noreferrer",
        );
        closeOnMobile();
      },
      () => setLocationError(t("locationDenied")),
    );
  }

  const linkClass = (active: boolean) =>
    `block rounded-lg px-3 py-2 text-sm font-medium transition ${
      active
        ? "bg-brand text-white"
        : "text-foreground hover:bg-brand-soft hover:text-brand-strong"
    }`;

  return (
    <>
      {/* Backdrop only exists on mobile, where the sidebar floats over content. */}
      {isOpen && (
        <div
          className="fixed inset-0 top-16 z-20 bg-black/40 md:hidden"
          onClick={close}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed top-16 bottom-0 left-0 z-20 w-64 shrink-0 overflow-y-auto border-r border-border bg-surface p-3 transition-transform duration-200 md:sticky md:top-16 md:h-[calc(100vh-4rem)] ${
          isOpen ? "translate-x-0" : "-translate-x-full md:hidden"
        }`}
        aria-hidden={!isOpen}
      >
        <nav>
          <ul className="flex flex-col gap-1">
            <li>
              <Link
                href="/"
                onClick={closeOnMobile}
                className={linkClass(pathname === "/")}
              >
                {t("home")}
              </Link>
            </li>

            <li>
              <button
                type="button"
                onClick={() => setContactOverride(!contactExpanded)}
                aria-expanded={contactExpanded}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isContactSection
                    ? "text-brand-strong"
                    : "text-foreground hover:bg-brand-soft"
                }`}
              >
                {t("contact")}
                <span
                  aria-hidden="true"
                  className={`transition-transform ${contactExpanded ? "rotate-90" : ""}`}
                >
                  ›
                </span>
              </button>
              {contactExpanded && (
                <ul className="mt-1 ml-3 flex flex-col gap-1 border-l border-border pl-3">
                  {CONTACT_LINKS.map(({ href, key }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        onClick={closeOnMobile}
                        className={linkClass(pathname === href)}
                      >
                        {t(key)}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>

            <li>
              <button
                type="button"
                onClick={handleCurrentLocation}
                className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-foreground transition hover:bg-brand-soft hover:text-brand-strong"
              >
                {t("currentLocation")}
              </button>
              {locationError && (
                <p role="alert" className="px-3 py-1 text-xs text-danger">
                  {locationError}
                </p>
              )}
            </li>
          </ul>
        </nav>
      </aside>
    </>
  );
}
