"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { Download, Loader2, Plus, Search } from "lucide-react";
import { CONTACT_STATUSES, type ContactStatus } from "@/db/schema";
import { CONTACT_STATUS_META, SOURCE_OPTIONS } from "@/lib/admin/constants";
import { createContactAction } from "@/lib/admin/actions";
import type { ContactDetail, ContactRow } from "@/lib/admin/queries";
import { downloadText, formatDate, formatMoney, timeAgo, toCsv } from "@/lib/format";
import { cn } from "@/lib/cn";
import { ContactDrawer } from "./ContactDrawer";
import { Badge, Card, Modal, PageHeader, btn, inputCls } from "./ui";

export function ContactsClient({
  contacts,
  detail,
  isOwner,
}: {
  contacts: ContactRow[];
  detail: ContactDetail | null;
  isOwner: boolean;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | ContactStatus>("all");
  const [type, setType] = useState<"all" | "residential" | "commercial">("all");
  const [tag, setTag] = useState("all");
  const [showNew, setShowNew] = useState(false);

  const allTags = useMemo(
    () => Array.from(new Set(contacts.flatMap((c) => c.tags))).sort(),
    [contacts]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return contacts.filter((c) => {
      if (status !== "all" && c.status !== status) return false;
      if (type !== "all" && c.type !== type) return false;
      if (tag !== "all" && !c.tags.includes(tag)) return false;
      if (!q) return true;
      return [c.name, c.email, c.phone, c.company, c.city, c.address, c.tags.join(" ")]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [contacts, query, status, type, tag]);

  const totals = useMemo(() => {
    const customers = contacts.filter((c) => c.status === "customer").length;
    const contacted = contacts.filter((c) => c.lastContactedAt).length;
    return { total: contacts.length, customers, contacted };
  }, [contacts]);

  const open = useCallback((id: string) => router.push(`/contacts?contact=${id}`, { scroll: false }), [router]);
  const close = useCallback(() => router.replace("/contacts", { scroll: false }), [router]);

  useEffect(() => {
    if (tag !== "all" && !allTags.includes(tag)) setTag("all");
  }, [allTags, tag]);

  const exportCsv = () =>
    downloadText(
      `bray-contacts-${new Date().toISOString().slice(0, 10)}.csv`,
      toCsv(
        filtered.map((c) => ({
          name: c.name,
          company: c.company,
          phone: c.phone,
          email: c.email,
          type: c.type,
          status: c.status,
          city: c.city,
          address: c.address,
          tags: c.tags.join("; "),
          source: c.source,
          requests: c.leadCount,
          won_value_usd: c.wonCents / 100,
          lifetime_value_usd: c.lifetimeValueCents / 100,
          last_contacted: c.lastContactedAt ? new Date(c.lastContactedAt).toISOString() : "",
          notes: c.notes,
        }))
      )
    );

  return (
    <>
      <PageHeader
        title="Contacts"
        description="Everyone you have been in touch with, whether they came through the website, the phone or a referral. Click a row to edit or log a conversation."
        actions={
          <>
            <button type="button" onClick={exportCsv} className={btn.secondary}>
              <Download className="h-4 w-4" /> Export CSV
            </button>
            <button type="button" onClick={() => setShowNew(true)} className={btn.primary}>
              <Plus className="h-4 w-4" /> Add contact
            </button>
          </>
        }
      />

      <dl className="mb-5 grid grid-cols-3 gap-3">
        {[
          ["Total contacts", totals.total],
          ["Contacted", totals.contacted],
          ["Customers", totals.customers],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border border-[#E2E4E6] bg-white p-4">
            <dt className="text-[11px] font-bold uppercase tracking-wider text-[#5C6268]">{label}</dt>
            <dd className="mt-1 font-mono text-2xl font-extrabold">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A9096]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, company, phone, email, tag..."
            aria-label="Search contacts"
            className={cn(inputCls, "pl-9")}
          />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} aria-label="Filter by relationship" className={cn(inputCls, "lg:w-44")}>
          <option value="all">All relationships</option>
          {CONTACT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {CONTACT_STATUS_META[s].label}
            </option>
          ))}
        </select>
        <select value={type} onChange={(e) => setType(e.target.value as typeof type)} aria-label="Filter by type" className={cn(inputCls, "lg:w-40")}>
          <option value="all">All types</option>
          <option value="residential">Residential</option>
          <option value="commercial">Commercial</option>
        </select>
        {allTags.length > 0 && (
          <select value={tag} onChange={(e) => setTag(e.target.value)} aria-label="Filter by tag" className={cn(inputCls, "lg:w-40")}>
            <option value="all">All tags</option>
            {allTags.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        )}
      </div>

      <Card className="overflow-hidden p-0 sm:p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-[#F7F7F7] text-[11px] uppercase tracking-wider text-[#5C6268]">
              <tr>
                {["Contact", "Relationship", "Requests", "Won value", "Last contacted", "Tags"].map((h) => (
                  <th key={h} className="px-4 py-3 font-bold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF0F1]">
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-[#5C6268]">
                    {contacts.length === 0
                      ? "No contacts yet. They appear here automatically when someone requests an estimate."
                      : "No contacts match these filters."}
                  </td>
                </tr>
              )}
              {filtered.map((c) => (
                <tr key={c.id} className="cursor-pointer hover:bg-[#FAFAFA]" onClick={() => open(c.id)}>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        open(c.id);
                      }}
                      className="text-left"
                    >
                      <span className="block font-extrabold text-[#231F20] hover:text-[#E86439]">{c.name}</span>
                      <span className="block text-xs text-[#5C6268]">
                        {[c.company, c.phone || c.email].filter(Boolean).join(" · ")}
                      </span>
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <Badge className={CONTACT_STATUS_META[c.status].badge}>{CONTACT_STATUS_META[c.status].label}</Badge>
                    <span className="ml-1.5 text-[11px] capitalize text-[#5C6268]">{c.type}</span>
                  </td>
                  <td className="px-4 py-3 font-mono text-[13px]">{c.leadCount}</td>
                  <td className="px-4 py-3 font-mono text-[13px]">{c.wonCents ? formatMoney(c.wonCents) : "-"}</td>
                  <td className="px-4 py-3 text-xs text-[#5C6268]" suppressHydrationWarning>
                    {c.lastContactedAt ? (
                      <span title={formatDate(c.lastContactedAt)}>{timeAgo(c.lastContactedAt)}</span>
                    ) : (
                      <span className="font-bold text-[#B83E14]">Never</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {c.tags.slice(0, 3).map((t) => (
                        <span key={t} className="rounded-full bg-[#ECF6EE] px-2 py-0.5 text-[11px] font-bold text-[#196C2B]">
                          {t}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {detail && <ContactDrawer key={detail.contact.id} detail={detail} isOwner={isOwner} onClose={close} />}
      <NewContactModal
        open={showNew}
        onClose={() => setShowNew(false)}
        onCreated={(id) => {
          setShowNew(false);
          router.refresh();
          open(id);
        }}
      />
    </>
  );
}

function NewContactModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (id: string) => void;
}) {
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  return (
    <Modal open={open} onClose={onClose} title="Add a contact">
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          startTransition(async () => {
            const res = await createContactAction({
              name: fd.get("name"),
              phone: fd.get("phone"),
              email: fd.get("email"),
              company: fd.get("company"),
              city: fd.get("city"),
              type: fd.get("type"),
              source: fd.get("source"),
              status: fd.get("status"),
            });
            if (res.ok) onCreated(res.id);
            else setError(res.error);
          });
        }}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="text-xs font-bold uppercase tracking-wider text-[#5C6268]">
            Name *
            <input name="name" required className={cn(inputCls, "mt-1")} />
          </label>
          <label className="text-xs font-bold uppercase tracking-wider text-[#5C6268]">
            Company
            <input name="company" className={cn(inputCls, "mt-1")} />
          </label>
          <label className="text-xs font-bold uppercase tracking-wider text-[#5C6268]">
            Phone
            <input name="phone" type="tel" className={cn(inputCls, "mt-1")} />
          </label>
          <label className="text-xs font-bold uppercase tracking-wider text-[#5C6268]">
            Email
            <input name="email" type="email" className={cn(inputCls, "mt-1")} />
          </label>
          <label className="text-xs font-bold uppercase tracking-wider text-[#5C6268]">
            City
            <input name="city" className={cn(inputCls, "mt-1")} />
          </label>
          <label className="text-xs font-bold uppercase tracking-wider text-[#5C6268]">
            Type
            <select name="type" className={cn(inputCls, "mt-1")}>
              <option value="residential">Residential</option>
              <option value="commercial">Commercial</option>
            </select>
          </label>
          <label className="text-xs font-bold uppercase tracking-wider text-[#5C6268]">
            Relationship
            <select name="status" defaultValue="contacted" className={cn(inputCls, "mt-1")}>
              {CONTACT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {CONTACT_STATUS_META[s].label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-bold uppercase tracking-wider text-[#5C6268]">
            How they found us
            <select name="source" defaultValue="phone" className={cn(inputCls, "mt-1")}>
              {SOURCE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        {error && <p role="alert" className="text-xs font-semibold text-[#B83E14]">{error}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className={btn.secondary}>
            Cancel
          </button>
          <button type="submit" disabled={pending} className={btn.primary}>
            {pending && <Loader2 className="h-4 w-4 animate-spin" />} Save contact
          </button>
        </div>
      </form>
    </Modal>
  );
}
