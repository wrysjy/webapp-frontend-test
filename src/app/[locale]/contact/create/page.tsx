import { setRequestLocale } from "next-intl/server";
import { ContactForm } from "@/components/contact/ContactForm";

export default async function ContactCreatePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <ContactForm />;
}
