"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import {
  Download,
  KanbanSquare,
  Loader2,
  Plus,
  Search,
  Table2,
  Zap,
} from "lucide-react";
import { LEAD_STATUSES, type LeadStatus } from "@/db/schema";
import { LEAD_STATUS_META, SOURCE_OPTIONS } from "@/lib/admin/constants";
import { bulkLeadStatusAction, createLeadAction, setLeadStatusAction } from "@/lib/admin/actions";
import type { LeadDetail, LeadRow, TeamMember } from "@/lib/admin/queries";
import { downloadText, formatDate, formatMoney, timeAgo, toCsv } from "@/lib/format";
import { cn } from "@/lib/cn";
import { LeadDrawer } from "./LeadDrawer";
import { Badge, Card, Modal, PageHeader, btn, inputCls } from "./ui";

type SortKey = "createdAt" | "valueCents" | "name";

export function LeadsClient({
  leads,
  team,
  detail,
  isOwner,
}: {
  leads: LeadRow[];
  team: TeamMember[];
  detail: LeadDetail | null;
  isOwner: boolean;
}) {
  const router = useRouter();
  const [items, setItems] = useState(leads);
  const [view, setView] = useState<"board" | "table">("board");
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "residential" | "commercial">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | LeadStatus>("all");
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: "createdAt", dir: "desc" });
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [dragId, setDragId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<LeadStatus | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [message, setMessage] = useState("");
  const [bulkPending, startBulk] = useTransition();

  useEffect(() => setItems(leads), [leads]);

  const openLead = useCallback(
    (id: string) => router.push(`/leads?lead=${id}`, { scroll: false }),
    [router]
  );
  const closeLead = useCallback(() => router.replace("/leads", { scroll: false }), [router]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((l) => {
      if (typeFilter !== "all" && l.projectType !== typeFilter) return false;
      if (view === "table" && statusFilter !== "all" && l.status !== statusFilter) return false;
      if (!q) return true;
      return [l.name, l.email, l.phone, l.company, l.city, l.serviceLabel, l.ref]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [items, query, typeFilter, statusFilter, view]);

  const sorted = useMemo(() => {
    const dir = sort.dir === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      if (sort.key === "name") return a.name.localeCompare(b.name) * dir;
      if (sort.key === "valueCents") return (a.valueCents - b.valueCents) * dir;
      return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * dir;
    });
  }, [filtered, sort]);

  const moveLead = async (leadId: string, status: LeadStatus) => {
    const lead = items.find((l) => l.id === leadId);
    if (!lead || lead.status === status) return;
    const previous = items;
    setItems((cur) => cur.map((l) => (l.id === leadId ? { ...l, status } : l)));
    const res = await setLeadStatusAction(leadId, status);
    if (!res.ok) {
      setItems(previous);
      setMessage(res.error);
    } else {
      setMessage("");
      router.refresh();
    }
  };

  const exportCsv = () => {
    downloadText(
      `bray-leads-${new Date().toISOString().slice(0, 10)}.csv`,
      toCsv(
        sorted.map((l) => ({
          ref: l.ref,
          received: new Date(l.createdAt).toISOString(),
          status: l.status,
          name: l.name,
          phone: l.phone,
          email: l.email,
          company: l.company,
          type: l.projectType,
          service: l.serviceLabel,
          city: l.city,
          timeline: l.timeline,
          urgent: l.urgent,
          value_usd: l.valueCents / 100,
          source: l.source,
          medium: l.medium,
          assignee: l.assigneeName ?? "",
          notes: l.notes,
        }))
      )
    );
  };

  const toggleSelect = (id: string) =>
    setSelected((cur) => {
      const next = new Set(cur);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const counts = useMemo(() => {
    const c = Object.fromEntries(LEAD_STATUSES.map((s) => [s, 0])) as Record<LeadStatus, number>;
    for (const l of filtered) c[l.status] += 1;
    return c;
  }, [filtered]);

  return (
    <>
      <PageHeader
        title="Leads"
        description="Every estimate request and call-in, from first contact to won job. Drag cards between stages or open one to edit it."
        actions={
          <>
            <button type="button" onClick={exportCsv} className={btn.secondary}>
              <Download className="h-4 w-4" /> Export CSV
            </button>
            <button type="button" onClick={() => setShowNew(true)} className={btn.primary}>
              <Plus className="h-4 w-4" /> Add lead
            </button>
          </>
        }
      />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A9096]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, phone, email, city, service..."
            aria-label="Search leads"
            className={cn(inputCls, "pl-9")}
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as typeof typeFilter)}
          aria-label="Filter by property type"
          className={cn(inputCls, "lg:w-44")}
        >
          <option value="all">All property types</option>
          <option value="residential">Residential</option>
          <option value="commercial">Commercial</option>
        </select>
        {view === "table" && (
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            aria-label="Filter by status"
            className={cn(inputCls, "lg:w-44")}
          >
            <option value="all">All statuses</option>
            {LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>
                {LEAD_STATUS_META[s].label}
              </option>
            ))}
          </select>
        )}
        <div role="group" aria-label="View" className="inline-flex rounded-lg border border-[#D4D8DC] bg-white p-1">
          {(
            [
              ["board", "Board", KanbanSquare],
              ["table", "Table", Table2],
            ] as const
          ).map(([v, label, Icon]) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-bold",
                view === v ? "bg-[#231F20] text-white" : "text-[#5C6268] hover:text-[#231F20]"
              )}
            >
              <Icon className="h-3.5 w-3.5" /> {label}
            </button>
          ))}
        </div>
      </div>

      {message && (
        <p role="alert" className="mb-3 rounded-lg bg-[#FFF3EE] px-4 py-2.5 text-sm font-semibold text-[#B83E14]">
          {message}
        </p>
      )}

      {view === "board" ? (
        <div className="-mx-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
          <div className="grid min-w-[1100px] grid-cols-5 gap-3">
            {LEAD_STATUSES.map((status) => {
              const column = sorted.filter((l) => l.status === status);
              const total = column.reduce((sum, l) => sum + l.valueCents, 0);
              return (
                <div
                  key={status}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDropTarget(status);
                  }}
                  onDragLeave={() => setDropTarget((t) => (t === status ? null : t))}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDropTarget(null);
                    if (dragId) void moveLead(dragId, status);
                    setDragId(null);
                  }}
                  className={cn(
                    "flex min-h-[320px] flex-col rounded-xl border border-[#E2E4E6] border-t-4 bg-[#EDEEF0] p-2.5 transition-colors",
                    LEAD_STATUS_META[status].column,
                    dropTarget === status && "bg-[#FFF3EE] ring-2 ring-[#E86439]/40"
                  )}
                >
                  <div className="mb-2.5 flex items-center justify-between px-1">
                    <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#231F20]">
                      {LEAD_STATUS_META[status].label}{" "}
                      <span className="ml-1 rounded-full bg-white px-2 py-0.5 font-mono text-[11px]">{counts[status]}</span>
                    </h2>
                    {total > 0 && <span className="text-[11px] font-bold text-[#5C6268]">{formatMoney(total)}</span>}
                  </div>
                  <div className="flex flex-1 flex-col gap-2">
                    {column.length === 0 && (
                      <p className="m-auto text-center text-xs text-[#8A9096]">Drop leads here</p>
                    )}
                    {column.map((l) => (
                      <article
                        key={l.id}
                        draggable
                        onDragStart={(e) => {
                          setDragId(l.id);
                          e.dataTransfer.effectAllowed = "move";
                        }}
                        onDragEnd={() => {
                          setDragId(null);
                          setDropTarget(null);
                        }}
                        className={cn(
                          "cursor-grab rounded-lg border border-[#E2E4E6] bg-white p-3 shadow-sm transition-shadow hover:shadow-md active:cursor-grabbing",
                          dragId === l.id && "opacity-50"
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => openLead(l.id)}
                          className="block w-full text-left"
                          aria-label={`Open lead ${l.name}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="truncate text-sm font-extrabold text-[#231F20]">{l.name}</p>
                            {l.urgent && <Zap className="h-4 w-4 shrink-0 text-[#B83E14]" aria-label="Urgent" />}
                          </div>
                          <p className="mt-0.5 line-clamp-2 text-xs text-[#5C6268]">{l.serviceLabel}</p>
                          <div className="mt-2 flex flex-wrap items-center gap-1.5">
                            <Badge className={l.projectType === "commercial" ? "bg-[#ECF6EE] text-[#196C2B]" : "bg-[#FFF3EE] text-[#B83E14]"}>
                              {l.projectType === "commercial" ? "COM" : "RES"}
                            </Badge>
                            {l.city && <span className="text-[11px] text-[#5C6268]">{l.city}</span>}
                            {l.valueCents > 0 && <span className="ml-auto text-[11px] font-bold text-[#231F20]">{formatMoney(l.valueCents)}</span>}
                          </div>
                          <p className="mt-1.5 text-[11px] text-[#8A9096]" suppressHydrationWarning>
                            {timeAgo(l.createdAt)}
                            {l.assigneeName ? ` · ${l.assigneeName}` : ""}
                          </p>
                        </button>
                        <label className="sr-only" htmlFor={`move-${l.id}`}>
                          Move {l.name} to stage
                        </label>
                        <select
                          id={`move-${l.id}`}
                          value={l.status}
                          onChange={(e) => void moveLead(l.id, e.target.value as LeadStatus)}
                          className="mt-2 h-8 w-full rounded-md border border-[#E2E4E6] bg-[#FAFAFA] px-2 text-xs font-semibold text-[#333333] lg:hidden"
                        >
                          {LEAD_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {LEAD_STATUS_META[s].label}
                            </option>
                          ))}
                        </select>
                      </article>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <Card className="overflow-hidden p-0 sm:p-0">
          {selected.size > 0 && (
            <div className="flex flex-wrap items-center gap-2 border-b border-[#E2E4E6] bg-[#FFF3EE] px-4 py-2.5 text-sm">
              <strong>{selected.size} selected</strong>
              <span className="text-[#5C6268]">Move to</span>
              {LEAD_STATUSES.map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={bulkPending}
                  className="h-8 rounded-full border border-[#D4D8DC] bg-white px-3 text-xs font-bold hover:border-[#231F20]"
                  onClick={() =>
                    startBulk(async () => {
                      const res = await bulkLeadStatusAction(Array.from(selected), s);
                      if (res.ok) {
                        setSelected(new Set());
                        router.refresh();
                      } else setMessage(res.error);
                    })
                  }
                >
                  {LEAD_STATUS_META[s].label}
                </button>
              ))}
              {bulkPending && <Loader2 className="h-4 w-4 animate-spin" />}
              <button type="button" className="ml-auto text-xs font-bold underline" onClick={() => setSelected(new Set())}>
                Clear
              </button>
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-[#F7F7F7] text-[11px] uppercase tracking-wider text-[#5C6268]">
                <tr>
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      aria-label="Select all leads"
                      checked={sorted.length > 0 && sorted.every((l) => selected.has(l.id))}
                      onChange={(e) => setSelected(e.target.checked ? new Set(sorted.map((l) => l.id)) : new Set())}
                    />
                  </th>
                  {(
                    [
                      ["name", "Lead"],
                      [null, "Service"],
                      [null, "Stage"],
                      ["valueCents", "Value"],
                      [null, "Source"],
                      ["createdAt", "Received"],
                    ] as const
                  ).map(([key, label]) => (
                    <th key={label} className="px-3 py-3 font-bold" aria-sort={key && sort.key === key ? (sort.dir === "asc" ? "ascending" : "descending") : undefined}>
                      {key ? (
                        <button
                          type="button"
                          onClick={() => setSort((s) => ({ key, dir: s.key === key && s.dir === "desc" ? "asc" : "desc" }))}
                          className="inline-flex items-center gap-1 uppercase tracking-wider hover:text-[#231F20]"
                        >
                          {label}
                          {sort.key === key && <span aria-hidden="true">{sort.dir === "asc" ? "↑" : "↓"}</span>}
                        </button>
                      ) : (
                        label
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF0F1]">
                {sorted.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-[#5C6268]">
                      No leads match these filters.
                    </td>
                  </tr>
                )}
                {sorted.map((l) => (
                  <tr key={l.id} className="hover:bg-[#FAFAFA]">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        aria-label={`Select ${l.name}`}
                        checked={selected.has(l.id)}
                        onChange={() => toggleSelect(l.id)}
                      />
                    </td>
                    <td className="px-3 py-3">
                      <button type="button" onClick={() => openLead(l.id)} className="text-left">
                        <span className="flex items-center gap-1.5 font-extrabold text-[#231F20] hover:text-[#E86439]">
                          {l.name}
                          {l.urgent && <Zap className="h-3.5 w-3.5 text-[#B83E14]" aria-label="Urgent" />}
                        </span>
                        <span className="block text-xs text-[#5C6268]">{l.phone || l.email}</span>
                      </button>
                    </td>
                    <td className="max-w-[220px] px-3 py-3">
                      <span className="line-clamp-2 text-[13px]">{l.serviceLabel}</span>
                      <span className="text-xs text-[#5C6268]">{l.city}</span>
                    </td>
                    <td className="px-3 py-3">
                      <select
                        value={l.status}
                        aria-label={`Stage for ${l.name}`}
                        onChange={(e) => void moveLead(l.id, e.target.value as LeadStatus)}
                        className={cn("h-8 rounded-full border-0 px-2.5 text-xs font-extrabold", LEAD_STATUS_META[l.status].badge)}
                      >
                        {LEAD_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {LEAD_STATUS_META[s].label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-3 font-mono text-[13px]">{l.valueCents ? formatMoney(l.valueCents) : "-"}</td>
                    <td className="px-3 py-3 text-xs text-[#5C6268]">{l.source}</td>
                    <td className="px-3 py-3 text-xs text-[#5C6268]" suppressHydrationWarning>
                      {formatDate(l.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {detail && <LeadDrawer key={detail.lead.id} detail={detail} team={team} isOwner={isOwner} onClose={closeLead} />}
      <NewLeadModal
        open={showNew}
        onClose={() => setShowNew(false)}
        onCreated={(id) => {
          setShowNew(false);
          router.refresh();
          openLead(id);
        }}
      />
    </>
  );
}

function NewLeadModal({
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
    <Modal open={open} onClose={onClose} title="Add a lead">
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          startTransition(async () => {
            const res = await createLeadAction({
              name: fd.get("name"),
              phone: fd.get("phone"),
              email: fd.get("email"),
              company: fd.get("company"),
              city: fd.get("city"),
              projectType: fd.get("projectType"),
              serviceLabel: fd.get("serviceLabel"),
              source: fd.get("source"),
              notes: fd.get("notes"),
              valueDollars: Number(fd.get("valueDollars") || 0),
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
            Phone
            <input name="phone" type="tel" className={cn(inputCls, "mt-1")} />
          </label>
          <label className="text-xs font-bold uppercase tracking-wider text-[#5C6268]">
            Email
            <input name="email" type="email" className={cn(inputCls, "mt-1")} />
          </label>
          <label className="text-xs font-bold uppercase tracking-wider text-[#5C6268]">
            Company
            <input name="company" className={cn(inputCls, "mt-1")} />
          </label>
          <label className="text-xs font-bold uppercase tracking-wider text-[#5C6268]">
            City
            <input name="city" className={cn(inputCls, "mt-1")} />
          </label>
          <label className="text-xs font-bold uppercase tracking-wider text-[#5C6268]">
            Property type
            <select name="projectType" className={cn(inputCls, "mt-1")}>
              <option value="residential">Residential</option>
              <option value="commercial">Commercial</option>
            </select>
          </label>
          <label className="text-xs font-bold uppercase tracking-wider text-[#5C6268] sm:col-span-2">
            Service *
            <input name="serviceLabel" required placeholder="e.g. Panel upgrade" className={cn(inputCls, "mt-1")} />
          </label>
          <label className="text-xs font-bold uppercase tracking-wider text-[#5C6268]">
            How did they reach you?
            <select name="source" className={cn(inputCls, "mt-1")} defaultValue="phone">
              {SOURCE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-bold uppercase tracking-wider text-[#5C6268]">
            Estimate value ($)
            <input name="valueDollars" type="number" min={0} step="any" className={cn(inputCls, "mt-1")} />
          </label>
          <label className="text-xs font-bold uppercase tracking-wider text-[#5C6268] sm:col-span-2">
            Notes
            <textarea name="notes" rows={3} className={cn(inputCls, "mt-1 h-auto py-2")} />
          </label>
        </div>
        {error && <p role="alert" className="text-xs font-semibold text-[#B83E14]">{error}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className={btn.secondary}>
            Cancel
          </button>
          <button type="submit" disabled={pending} className={btn.primary}>
            {pending && <Loader2 className="h-4 w-4 animate-spin" />} Save lead
          </button>
        </div>
      </form>
    </Modal>
  );
}
