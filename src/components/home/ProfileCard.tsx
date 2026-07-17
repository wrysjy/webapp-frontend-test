"use client";

import { useTranslations } from "next-intl";
import { ProfileAvatar } from "@/components/ui/ProfileAvatar";
import { useProfile } from "@/context/ProfileContext";

export function ProfileCard() {
  const t = useTranslations("home");
  const { fullName } = useProfile();

  return (
    <section className="mx-auto max-w-2xl">
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-surface p-6 text-center shadow-sm md:p-10">
        <ProfileAvatar size="lg" />
        <div>
          <p className="text-sm text-muted">{t("welcome")}</p>
          <h1 className="mt-1 text-2xl font-semibold md:text-3xl">{fullName}</h1>
          <p className="mt-2 text-sm text-muted">{t("subtitle")}</p>
        </div>
        <p className="text-xs text-muted">{t("changePhoto")}</p>
      </div>
    </section>
  );
}
