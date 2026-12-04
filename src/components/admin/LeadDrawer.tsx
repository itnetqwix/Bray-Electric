"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ExternalLink, Mail, Phone, Trash2, UserRound } from "lucide-react";
import { CONTACT_DATA } from "@/data/contact";
import { LEAD_STATUS_META } from "@/lib/admin/constants";
import {
  createTaskAction,
  deleteLeadAction,
  deleteTaskAction,
  logActivityAction,
  setLeadStatusAction,
  toggleTaskAction,
  updateLeadAction,
} from "@/lib/admin/actions";
import type { LeadDetail, TeamMember } from "@/lib/admin/queries";
import { LEAD_STATUSES, type LeadStatus } from "@/db/schema";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/cn";
import { Badge, Drawer, EditableField, LogForm, Section, TaskPanel, Timeline, btn } from "./ui";

export function LeadDrawer({
  detail,
  team,
  isOwner,
  onClose,
}: {
  detail: LeadDetail;
  team: TeamMember[];
  isOwner: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const { lead } = detail;
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  const field = (key: string, transform?: (v: string) => unknown) => async (v: string) => {
    const res = await updateLeadAction(lead.id, { [key]: transform ? transform(v) : v });
    if (res.ok) router.refresh();
    return res;
  };

  const setStatus = (status: LeadStatus) =>
    startTransition(async () => {
      const res = await setLeadStatusAction(lead.id, status);
      if (!res.ok) setError(res.error);
      else {
        setError("");
        router.refresh();
      }
    });

  const refreshed = async <T extends { ok: boolean }>(p: Promise<T>) => {
    const res = await p;
    if (res.ok) router.refresh();
    return res;
  };

  return (
    <Drawer
      open
      onClose={onClose}
      title={lead.name}
      subtitle={
        <span suppressHydrationWarning>
          {lead.ref} · received {formatDateTime(lead.createdAt)}
          {lead.urgent && <Badge className="ml-2 bg-[#B83E14] text-white">Urgent</Badge>}
        </span>
      }
    >
      <div className="flex flex-wrap gap-2">
        {lead.phone && (
          <a href={`tel:${lead.phone}`} className={btn.primary}>
            <Phone className="h-3.5 w-3.5" /> Call
          </a>
        )}
        {lead.email && (
          <a href={`mailto:${lead.email}`} className={btn.secondary}>
            <Mail className="h-3.5 w-3.5" /> Email
          </a>
        )}
        {detail.contact && (
          <Link href={`/contacts?contact=${detail.contact.id}`} className={btn.secondary}>
            <UserRound className="h-3.5 w-3.5" /> Contact record
          </Link>
        )}
      </div>

      <Section title="Pipeline stage">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Lead status">
          {LEAD_STATUSES.map((s) => (
            <button
              key={s}
              type="button"
              disabled={pending}
              aria-pressed={lead.status === s}
              onClick={() => setStatus(s)}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold transition-colors",
                lead.status === s
                  ? "border-transparent bg-[#231F20] text-white"
                  : "border-[#D4D8DC] bg-white text-[#333333] hover:border-[#231F20]"
              )}
            >
              <span className={cn("h-2 w-2 rounded-full", LEAD_STATUS_META[s].dot)} />
              {LEAD_STATUS_META[s].label}
            </button>
          ))}
        </div>
        {error && <p className="mt-2 text-xs font-semibold text-[#B83E14]">{error}</p>}
      </Section>

      <Section title="Details">
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E2E4E6] bg-white p-4 sm:grid-cols-2">
          <EditableField label="Name" value={lead.name} onSave={field("name")} />
          <EditableField label="Phone" type="tel" value={lead.phone} onSave={field("phone")} />
          <EditableField label="Email" type="email" value={lead.email} onSave={field("email")} />
          <EditableField label="Company" value={lead.company} onSave={field("company")} />
          <EditableField label="City" value={lead.city} onSave={field("city")} />
          <EditableField
            label="Property type"
            type="select"
            value={lead.projectType}
            options={[
              { value: "residential", label: "Residential" },
              { value: "commercial", label: "Commercial" },
            ]}
            onSave={field("projectType")}
          />
          <EditableField
            label="Service"
            value={lead.serviceLabel}
            onSave={field("serviceLabel")}
            className="sm:col-span-2"
          />
          <EditableField
            label="Timeline"
            type="select"
            value={lead.timeline}
            options={[{ value: "", label: "Not set" }, ...CONTACT_DATA.formOptions.timelines.map((t) => ({ value: t.value, label: t.label }))]}
            onSave={field("timeline")}
          />
          <EditableField
            label="Estimate value"
            type="number"
            prefix="$"
            value={lead.valueCents / 100}
            onSave={field("valueDollars", (v) => Number(v || 0))}
          />
          <EditableField
            label="Assigned to"
            type="select"
            value={lead.assigneeId ?? ""}
            options={[{ value: "", label: "Unassigned" }, ...team.map((m) => ({ value: m.id, label: m.name }))]}
            onSave={field("assigneeId", (v) => v || null)}
          />
          {lead.status === "lost" && (
            <EditableField label="Lost reason" value={lead.lostReason} onSave={field("lostReason")} />
          )}
          <EditableField
            label="Project notes"
            type="textarea"
            value={lead.notes}
            onSave={field("notes")}
            className="sm:col-span-2"
          />
        </div>
        <p className="mt-2 text-[11px] text-[#777777]">
          Source: {lead.source} / {lead.medium}
          {lead.campaign ? ` / ${lead.campaign}` : ""}
          {lead.landingPath ? ` · landed on ${lead.landingPath}` : ""}
        </p>
      </Section>

      <Section title="Follow-ups">
        <TaskPanel
          tasks={detail.tasks}
          onCreate={(title, dueAt) => refreshed(createTaskAction({ leadId: lead.id, title, dueAt }))}
          onToggle={(id, done) => refreshed(toggleTaskAction(id, done))}
          onDelete={(id) => refreshed(deleteTaskAction(id))}
        />
      </Section>

      <Section title="Activity">
        <LogForm onLog={(type, body) => refreshed(logActivityAction({ leadId: lead.id, type, body }))} />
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
              if (!window.confirm(`Delete lead ${lead.ref} (${lead.name})? This cannot be undone.`)) return;
              startTransition(async () => {
                const res = await deleteLeadAction(lead.id);
                if (res.ok) {
                  onClose();
                  router.refresh();
                } else setError(res.error);
              });
            }}
          >
            <Trash2 className="h-4 w-4" /> Delete lead
          </button>
        </Section>
      )}
      <p className="pb-2 text-center text-[11px] text-[#9AA1A6]">
        <ExternalLink className="mr-1 inline h-3 w-3" />
        Changes save automatically.
      </p>
    </Drawer>
  );
}
