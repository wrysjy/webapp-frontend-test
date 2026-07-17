"use client";

import { useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useProfile } from "@/context/ProfileContext";

const sizeClasses = {
  sm: "h-10 w-10 text-sm",
  lg: "h-28 w-28 text-3xl",
} as const;

/**
 * Shared by the navbar and the Home page — both read and write the same
 * ProfileContext, so changing the photo in one place updates the other.
 */
export function ProfileAvatar({
  size = "sm",
  editable = true,
}: {
  size?: keyof typeof sizeClasses;
  editable?: boolean;
}) {
  const t = useTranslations("nav");
  const { imageUrl, initials, fullName, setImageFromFile } = useProfile();
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const [isBusy, setIsBusy] = useState(false);

  async function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setIsBusy(true);
    try {
      await setImageFromFile(file);
    } finally {
      setIsBusy(false);
      // Reset so picking the same file again still fires onChange.
      event.target.value = "";
    }
  }

  const avatar = (
    <span
      className={`${sizeClasses[size]} relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-soft font-semibold text-brand-strong ring-2 ring-white`}
    >
      {imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- FileReader data URLs can't be optimized by next/image
        <img
          src={imageUrl}
          alt={fullName}
          className="h-full w-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{initials}</span>
      )}
      {isBusy && (
        <span className="absolute inset-0 animate-pulse bg-black/20" />
      )}
    </span>
  );

  if (!editable) return avatar;

  return (
    <>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        aria-controls={inputId}
        title={t("changePhoto")}
        className="group relative cursor-pointer rounded-full transition hover:opacity-90"
      >
        {avatar}
        <span
          className={`absolute inset-0 flex items-center justify-center rounded-full bg-black/45 opacity-0 transition group-hover:opacity-100 ${
            size === "lg" ? "text-2xl" : "text-xs"
          }`}
          aria-hidden="true"
        >
          ✏️
        </span>
        <span className="sr-only">{t("changePhoto")}</span>
      </button>
      <input
        id={inputId}
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleChange}
      />
    </>
  );
}
