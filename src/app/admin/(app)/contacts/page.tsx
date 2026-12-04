import type { Metadata } from "next";
import { z } from "zod";
import { requireUser } from "@/lib/auth/session";
import { getContactDetail, listContacts } from "@/lib/admin/queries";
import { ContactsClient } from "@/components/admin/ContactsClient";

export const metadata: Metadata = { title: "Contacts" };
export const dynamic = "force-dynamic";

export default async function ContactsPage({
  searchParams,
}: {
  searchParams: Promise<{ contact?: string }>;
}) {
  const user = await requireUser();
  const { contact } = await searchParams;
  const contactId = z.uuid().safeParse(contact).success ? contact : undefined;
  const [contacts, detail] = await Promise.all([
    listContacts(),
    contactId ? getContactDetail(contactId) : Promise.resolve(null),
  ]);
  return <ContactsClient contacts={contacts} detail={detail} isOwner={user.role === "owner"} />;
}
