"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Mail, Phone, Trash2 } from "lucide-react";
import { CONTACT_STATUSES } from "@/db/schema";
import { CONTACT_STATUS_META, LEAD_STATUS_META, SOURCE_OPTIONS } from "@/lib/admin/constants";
import {
  createTaskAction,
  deleteContactAction,
  deleteTaskAction,
  logActivityAction,
  toggleTaskAction,
  updateContactAction,
} from "@/lib/admin/actions";
import type { ContactDetail } from "@/lib/admin/queries";
import { formatDate, formatDateTime, formatMoney } from "@/lib/format";
import { Badge, Drawer, EditableField, LogForm, Section, TagEditor, TaskPanel, Timeline, btn } from "./ui";

export function ContactDrawer({
  detail,
  isOwner,
  onClose,
}: {
  detail: ContactDetail;
  isOwner: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const { contact } = detail;
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const field = (key: string, transform?: (v: string) => unknown) => async (v: string) => {
    const res = await updateContactAction(contact.id, { [key]: transform ? transform(v) : v });
    if (res.ok) router.refresh();
    return res;
  };
  const refreshed = async <T extends { ok: boolean }>(p: Promise<T>) => {
    const res = await p;
    if (res.ok) router.refresh();
    return res;
  };

  return (
    <Drawer
      open
      onClose={onClose}
      title={contact.name}
      subtitle={
        <span suppressHydrationWarning>
          Added {formatDate(contact.createdAt)}
          {contact.lastContactedAt ? ` · last contacted ${formatDateTime(contact.lastContactedAt)}` : " · not contacted yet"}
        </span>
      }
    >
      <div className="flex flex-wrap gap-2">
        {contact.phone && (
          <a href={`tel:${contact.phone}`} className={btn.primary}>
            <Phone className="h-3.5 w-3.5" /> Call
          </a>
        )}
        {contact.email && (
          <a href={`mailto:${contact.email}`} className={btn.secondary}>
            <Mail className="h-3.5 w-3.5" /> Email
          </a>
        )}
      </div>

      <Section title="Details">
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E2E4E6] bg-white p-4 sm:grid-cols-2">
          <EditableField label="Name" value={contact.name} onSave={field("name")} />
          <EditableField label="Company" value={contact.company} onSave={field("company")} />
          <EditableField label="Phone" type="tel" value={contact.phone} onSave={field("phone")} />
          <EditableField label="Email" type="email" value={contact.email} onSave={field("email")} />
          <EditableField label="Address" value={contact.address} onSave={field("address")} className="sm:col-span-2" />
          <EditableField label="City" value={contact.city} onSave={field("city")} />
          <EditableField
            label="Type"
            type="select"
            value={contact.type}
            options={[
              { value: "residential", label: "Residential" },
              { value: "commercial", label: "Commercial" },
            ]}
            onSave={field("type")}
          />
          <EditableField
            label="Relationship"
            type="select"
            value={contact.status}
            options={CONTACT_STATUSES.map((s) => ({ value: s, label: CONTACT_STATUS_META[s].label }))}
            onSave={field("status")}
          />
          <EditableField
            label="How they found us"
            type="select"
            value={contact.source}
            options={
              SOURCE_OPTIONS.some((o) => o.value === contact.source)
                ? SOURCE_OPTIONS
                : [...SOURCE_OPTIONS, { value: contact.source, label: contact.source }]
            }
            onSave={field("source")}
          />
          <EditableField
            label="Lifetime value"
            type="number"
            prefix="$"
            value={contact.lifetimeValueCents / 100}
            onSave={field("lifetimeValueDollars", (v) => Number(v || 0))}
          />
          <div className="sm:col-span-2">
            <TagEditor
              tags={contact.tags}
              onChange={(tags) => refreshed(updateContactAction(contact.id, { tags }))}
            />
          </div>
          <EditableField label="Notes" type="textarea" value={contact.notes} onSave={field("notes")} className="sm:col-span-2" />
        </div>
      </Section>

      <Section title={`Jobs and requests (${detail.leads.length})`}>
        {detail.leads.length === 0 ? (
          <p className="text-sm text-[#5C6268]">No leads linked to this contact yet.</p>
        ) : (
          <ul className="space-y-2">
            {detail.leads.map((l) => (
              <li key={l.id}>
                <Link
                  href={`/leads?lead=${l.id}`}
                  className="flex items-center justify-between gap-3 rounded-lg bg-white px-3 py-2.5 ring-1 ring-[#E2E4E6] hover:ring-[#E86439]"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold">{l.serviceLabel}</span>
                    <span className="text-xs text-[#5C6268]" suppressHydrationWarning>
                      {l.ref} · {formatDate(l.createdAt)}
                      {l.valueCents ? ` · ${formatMoney(l.valueCents)}` : ""}
                    </span>
                  </span>
                  <Badge className={LEAD_STATUS_META[l.status].badge}>{LEAD_STATUS_META[l.status].label}</Badge>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Follow-ups">
        <TaskPanel
          tasks={detail.tasks}
          onCreate={(title, dueAt) => refreshed(createTaskAction({ contactId: contact.id, title, dueAt }))}
          onToggle={(id, done) => refreshed(toggleTaskAction(id, done))}
          onDelete={(id) => refreshed(deleteTaskAction(id))}
        />
      </Section>

      <Section title="Activity">
        <LogForm onLog={(type, body) => refreshed(logActivityAction({ contactId: contact.id, type, body }))} />
        <div className="mt-4">
          <Timeline items={detail.activities} />
        </div>
      </Section>

      {isOwner && (
        <Section title="Danger zone">
          <button
            type="button"
            className={btn.danger}
            onClick={() => {
              if (!window.confirm(`Delete ${contact.name}? Linked leads stay but lose their contact link.`)) return;
              startTransition(async () => {
                const res = await deleteContactAction(contact.id);
                if (res.ok) {
                  onClose();
                  router.refresh();
                } else setError(res.error);
              });
            }}
            disabled={pending}
          >
            <Trash2 className="h-4 w-4" /> Delete contact
          </button>
          {error && <p className="mt-2 text-xs font-semibold text-[#B83E14]">{error}</p>}
        </Section>
      )}
    </Drawer>
  );
}
