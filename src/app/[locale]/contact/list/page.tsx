import { setRequestLocale } from "next-intl/server";
import { ContactList } from "@/components/contact/ContactList";

export default async function ContactListPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <ContactList />;
}
