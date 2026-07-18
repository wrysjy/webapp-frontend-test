import type { Metadata } from "next";
import { Geist, Noto_Sans_Thai } from "next/font/google";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { profileDefaults } from "@/config/site";
import { ProfileProvider } from "@/context/ProfileContext";
import { SidebarProvider } from "@/context/SidebarContext";
import { routing, type Locale } from "@/i18n/routing";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const notoSansThai = Noto_Sans_Thai({
  variable: "--font-noto-thai",
  subsets: ["thai", "latin"],
});

export const metadata: Metadata = {
  title: "WebApp Website Test",
  description: "WebApp front-end test — Next.js, next-intl, Tailwind CSS",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const typedLocale = locale as Locale;

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${notoSansThai.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <NextIntlClientProvider>
          <ProfileProvider
            firstName={profileDefaults.firstName[typedLocale]}
            lastName={profileDefaults.lastName[typedLocale]}
          >
            <SidebarProvider>
              <AppShell>{children}</AppShell>
            </SidebarProvider>
          </ProfileProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
