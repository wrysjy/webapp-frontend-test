"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Modal } from "@/components/ui/Modal";
import { Link, useRouter } from "@/i18n/navigation";
import {
  hasErrors,
  validateContactForm,
  type ContactFormErrors,
  type ContactFormValues,
} from "@/lib/validation";

const EMPTY_FORM: ContactFormValues = {
  firstName: "",
  lastName: "",
  age: "",
};

type Result =
  | { status: "success"; name: string }
  | { status: "error"; messageKey: string };

export function ContactForm() {
  const t = useTranslations("contactForm");
  const tCommon = useTranslations("common");
  const router = useRouter();

  const [values, setValues] = useState<ContactFormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  function update(field: keyof ContactFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    // Clear the field's error as soon as the user starts correcting it.
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validateContactForm(values);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        setResult({ status: "error", messageKey: "submitFailed" });
        return;
      }

      setResult({
        status: "success",
        name: `${values.firstName.trim()} ${values.lastName.trim()}`,
      });
      setValues(EMPTY_FORM);
    } catch {
      setResult({ status: "error", messageKey: "submitFailed" });
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleModalClose() {
    const wasSuccess = result?.status === "success";
    setResult(null);
    if (wasSuccess) router.push("/contact/list");
  }

  const fields = [
    {
      name: "firstName" as const,
      label: t("firstName"),
      placeholder: t("firstNamePlaceholder"),
      type: "text",
      inputMode: "text" as const,
    },
    {
      name: "lastName" as const,
      label: t("lastName"),
      placeholder: t("lastNamePlaceholder"),
      type: "text",
      inputMode: "text" as const,
    },
    {
      name: "age" as const,
      label: t("age"),
      placeholder: t("agePlaceholder"),
      type: "text",
      inputMode: "numeric" as const,
    },
  ];

  return (
    <section className="mx-auto max-w-xl">
      <h1 className="text-2xl font-semibold">{t("title")}</h1>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-4 flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 shadow-sm md:p-6"
      >
        {fields.map((field) => {
          const errorKey = errors[field.name];
          const errorId = `${field.name}-error`;
          return (
            <div key={field.name} className="flex flex-col gap-1">
              <label
                htmlFor={field.name}
                className="text-sm font-medium text-foreground"
              >
                {field.label}
              </label>
              <input
                id={field.name}
                name={field.name}
                type={field.type}
                inputMode={field.inputMode}
                value={values[field.name]}
                placeholder={field.placeholder}
                onChange={(event) => update(field.name, event.target.value)}
                aria-invalid={Boolean(errorKey)}
                aria-describedby={errorKey ? errorId : undefined}
                className={`rounded-lg border bg-surface px-3 py-2 text-sm outline-none transition focus:border-brand ${
                  errorKey ? "border-danger" : "border-border"
                }`}
              />
              {errorKey && (
                <p id={errorId} role="alert" className="text-xs text-danger">
                  {t(`errors.${errorKey}`)}
                </p>
              )}
            </div>
          );
        })}

        <div className="mt-2 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-brand px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? t("submitting") : t("submit")}
          </button>
          <Link
            href="/contact/list"
            className="rounded-lg border border-border px-5 py-2 text-sm font-medium transition hover:bg-brand-soft"
          >
            {t("backToList")}
          </Link>
        </div>
      </form>

      <Modal
        open={result !== null}
        tone={result?.status === "success" ? "success" : "error"}
        title={result?.status === "success" ? t("successTitle") : t("errorTitle")}
        onClose={handleModalClose}
        actions={
          <button
            type="button"
            onClick={handleModalClose}
            className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-strong"
          >
            {tCommon("ok")}
          </button>
        }
      >
        {result?.status === "success"
          ? t("successMessage", { name: result.name })
          : result
            ? t(`errors.${result.messageKey}`)
            : null}
      </Modal>
    </section>
  );
}
