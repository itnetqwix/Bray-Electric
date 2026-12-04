"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import {
  Check,
  CheckCircle2,
  Circle,
  Loader2,
  Mail,
  MessageSquare,
  PhoneCall,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { formatDate, formatDateTime, timeAgo, toDateInput } from "@/lib/format";
import type { ActionResult } from "@/lib/admin/actions";
import type { TaskItem, TimelineItem } from "@/lib/admin/queries";

/* ----------------------------- Badges ----------------------------- */

export function Badge({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide",
        className
      )}
    >
      {children}
    </span>
  );
}

export function Card({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn("rounded-2xl border border-[#E2E4E6] bg-white p-5 shadow-sm sm:p-6", className)}>
      {children}
    </section>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display-brand text-2xl text-[#196C2B] sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-[#5C6268]">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export const btn = {
  primary:
    "inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#E86439] px-4 text-xs font-extrabold uppercase tracking-wider text-white transition-colors hover:bg-[#D94F1F] disabled:opacity-60",
  secondary:
    "inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#D4D8DC] bg-white px-4 text-xs font-bold text-[#231F20] transition-colors hover:border-[#231F20] disabled:opacity-60",
  danger:
    "inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#F3C6B8] bg-white px-4 text-xs font-bold text-[#B83E14] transition-colors hover:bg-[#FFF3EE] disabled:opacity-60",
};

export const inputCls =
  "h-10 w-full rounded-lg border border-[#D4D8DC] bg-white px-3 text-sm text-[#231F20] placeholder:text-[#8A9096] focus:border-[#E86439] focus:outline-none focus:ring-2 focus:ring-[#E86439]/15";

/* ------------------------------ Drawer ----------------------------- */

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close panel"
        onClick={onClose}
        className="absolute inset-0 bg-[#0C1115]/50"
      />
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative flex h-full w-full max-w-xl flex-col bg-[#F7F7F7] shadow-2xl outline-none"
      >
        <header className="flex items-start justify-between gap-3 border-b border-[#E2E4E6] bg-white px-5 py-4">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-extrabold text-[#231F20]">{title}</h2>
            {subtitle && <div className="mt-1 text-xs text-[#5C6268]">{subtitle}</div>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-md p-1.5 text-[#5C6268] hover:bg-[#F1F2F3]"
          >
            <X className="h-5 w-5" />
          </button>
        </header>
        <div className="flex-1 space-y-5 overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button type="button" aria-label="Close dialog" onClick={onClose} className="absolute inset-0 bg-[#0C1115]/50" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-extrabold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-md p-1.5 hover:bg-[#F1F2F3]">
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ------------------------- Inline editable field ------------------------- */

type FieldType = "text" | "textarea" | "email" | "tel" | "number" | "select";

export function EditableField({
  label,
  value,
  type = "text",
  options,
  prefix,
  placeholder,
  onSave,
  className,
}: {
  label: string;
  value: string | number;
  type?: FieldType;
  options?: Array<{ value: string; label: string }>;
  prefix?: string;
  placeholder?: string;
  onSave: (value: string) => Promise<ActionResult>;
  className?: string;
}) {
  const [draft, setDraft] = useState(String(value));
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState("");
  const lastSaved = useRef(String(value));

  // Re-sync when the server value changes (after refresh)
  useEffect(() => {
    setDraft(String(value));
    lastSaved.current = String(value);
  }, [value]);

  const commit = async (next: string) => {
    if (next === lastSaved.current) return;
    setState("saving");
    setError("");
    const res = await onSave(next);
    if (res.ok) {
      lastSaved.current = next;
      setState("saved");
      setTimeout(() => setState((s) => (s === "saved" ? "idle" : s)), 1500);
    } else {
      setState("error");
      setError(res.error);
      setDraft(lastSaved.current);
    }
  };

  const common = {
    id: `f-${label}`,
    value: draft,
    placeholder,
    "aria-invalid": state === "error",
    onBlur: () => void commit(draft),
  };

  return (
    <div className={className}>
      <label htmlFor={`f-${label}`} className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#5C6268]">
        <span>{label}</span>
        <span aria-live="polite" className="normal-case tracking-normal">
          {state === "saving" && <Loader2 className="h-3 w-3 animate-spin text-[#5C6268]" />}
          {state === "saved" && <Check className="h-3.5 w-3.5 text-[#196C2B]" />}
        </span>
      </label>
      <div className="mt-1 flex items-center gap-1.5">
        {prefix && <span className="text-sm font-semibold text-[#5C6268]">{prefix}</span>}
        {type === "textarea" ? (
          <textarea
            {...common}
            rows={4}
            onChange={(e) => setDraft(e.target.value)}
            className={cn(inputCls, "h-auto py-2.5")}
          />
        ) : type === "select" ? (
          <select
            {...common}
            onChange={(e) => {
              setDraft(e.target.value);
              void commit(e.target.value);
            }}
            className={inputCls}
          >
            {options?.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        ) : (
          <input
            {...common}
            type={type}
            min={type === "number" ? 0 : undefined}
            step={type === "number" ? "any" : undefined}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") (e.target as HTMLInputElement).blur();
              if (e.key === "Escape") setDraft(lastSaved.current);
            }}
            className={inputCls}
          />
        )}
      </div>
      {state === "error" && (
        <p role="alert" className="mt-1 text-xs font-semibold text-[#B83E14]">
          {error}
        </p>
      )}
    </div>
  );
}

/* ----------------------------- Tag editor ----------------------------- */

export function TagEditor({
  tags,
  onChange,
}: {
  tags: string[];
  onChange: (tags: string[]) => Promise<ActionResult>;
}) {
  const [value, setValue] = useState("");
  const [local, setLocal] = useState(tags);
  const [error, setError] = useState("");
  useEffect(() => setLocal(tags), [tags]);

  const save = async (next: string[]) => {
    const previous = local;
    setLocal(next);
    const res = await onChange(next);
    if (!res.ok) {
      setLocal(previous);
      setError(res.error);
    } else setError("");
  };

  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C6268]">Tags</p>
      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
        {local.map((t) => (
          <span key={t} className="inline-flex items-center gap-1 rounded-full bg-[#ECF6EE] px-2.5 py-1 text-xs font-bold text-[#196C2B]">
            {t}
            <button
              type="button"
              aria-label={`Remove tag ${t}`}
              onClick={() => void save(local.filter((x) => x !== t))}
              className="rounded-full hover:text-[#B83E14]"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === ",") && value.trim()) {
              e.preventDefault();
              const tag = value.trim().toLowerCase();
              if (!local.includes(tag)) void save([...local, tag]);
              setValue("");
            }
          }}
          placeholder="Add tag + Enter"
          aria-label="Add tag"
          className="h-8 w-36 rounded-full border border-dashed border-[#B8BEC3] bg-white px-3 text-xs focus:border-[#E86439] focus:outline-none"
        />
      </div>
      {error && <p className="mt-1 text-xs font-semibold text-[#B83E14]">{error}</p>}
    </div>
  );
}

/* ----------------------------- Activity log ----------------------------- */

const ACTIVITY_ICON = {
  note: MessageSquare,
  call: PhoneCall,
  email: Mail,
  status_change: CheckCircle2,
  estimate_sent: CheckCircle2,
  created: Plus,
} as const;

export function LogForm({
  onLog,
}: {
  onLog: (type: "note" | "call" | "email", body: string) => Promise<ActionResult>;
}) {
  const [type, setType] = useState<"note" | "call" | "email">("note");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => {
          const res = await onLog(type, body);
          if (res.ok) {
            setBody("");
            setError("");
          } else setError(res.error);
        });
      }}
      className="space-y-2"
    >
      <div className="flex gap-1.5" role="group" aria-label="Entry type">
        {(
          [
            ["note", "Note", MessageSquare],
            ["call", "Call", PhoneCall],
            ["email", "Email", Mail],
          ] as const
        ).map(([value, label, Icon]) => (
          <button
            key={value}
            type="button"
            aria-pressed={type === value}
            onClick={() => setType(value)}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-bold",
              type === value ? "border-[#E86439] bg-[#FFF3EE] text-[#B83E14]" : "border-[#D4D8DC] bg-white text-[#5C6268]"
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={2}
        placeholder={type === "call" ? "What was discussed?" : type === "email" ? "What did you send?" : "Add a note..."}
        aria-label="Activity details"
        className={cn(inputCls, "h-auto py-2")}
      />
      {error && <p className="text-xs font-semibold text-[#B83E14]">{error}</p>}
      <button type="submit" disabled={pending || !body.trim()} className={btn.primary}>
        {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
        Log {type}
      </button>
    </form>
  );
}

export function Timeline({ items }: { items: TimelineItem[] }) {
  if (items.length === 0) return <p className="text-sm text-[#5C6268]">No activity yet.</p>;
  return (
    <ol className="space-y-3">
      {items.map((a) => {
        const Icon = ACTIVITY_ICON[a.type] ?? Circle;
        return (
          <li key={a.id} className="flex gap-3">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-[#E86439] ring-1 ring-[#E2E4E6]">
              <Icon className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="whitespace-pre-wrap break-words text-sm text-[#231F20]">{a.body}</p>
              <p className="mt-0.5 text-[11px] text-[#777777]" title={formatDateTime(a.createdAt)} suppressHydrationWarning>
                <span className="capitalize">{a.type.replace("_", " ")}</span>
                {a.userName ? ` · ${a.userName}` : ""} · {timeAgo(a.createdAt)}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* ----------------------------- Tasks ----------------------------- */

export function TaskPanel({
  tasks,
  onCreate,
  onToggle,
  onDelete,
}: {
  tasks: TaskItem[];
  onCreate: (title: string, dueAt: string) => Promise<ActionResult>;
  onToggle: (id: string, done: boolean) => Promise<ActionResult>;
  onDelete: (id: string) => Promise<ActionResult>;
}) {
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <div className="space-y-3">
      <ul className="space-y-1.5">
        {tasks.length === 0 && <li className="text-sm text-[#5C6268]">No follow-ups scheduled.</li>}
        {tasks.map((t) => {
          const overdue = !t.doneAt && t.dueAt && new Date(t.dueAt).getTime() < Date.now();
          return (
            <li key={t.id} className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 ring-1 ring-[#E2E4E6]">
              <button
                type="button"
                aria-label={t.doneAt ? "Mark as not done" : "Mark as done"}
                onClick={() => startTransition(async () => void (await onToggle(t.id, !t.doneAt)))}
                className={cn("shrink-0", t.doneAt ? "text-[#196C2B]" : "text-[#9AA1A6] hover:text-[#196C2B]")}
              >
                {t.doneAt ? <CheckCircle2 className="h-5 w-5" /> : <Circle className="h-5 w-5" />}
              </button>
              <span className={cn("min-w-0 flex-1 text-sm", t.doneAt && "text-[#9AA1A6] line-through")}>{t.title}</span>
              {t.dueAt && (
                <span className={cn("shrink-0 text-[11px] font-bold", overdue ? "text-[#B83E14]" : "text-[#5C6268]")} suppressHydrationWarning>
                  {formatDate(t.dueAt)}
                </span>
              )}
              <button
                type="button"
                aria-label="Delete task"
                onClick={() => startTransition(async () => void (await onDelete(t.id)))}
                className="shrink-0 text-[#9AA1A6] hover:text-[#B83E14]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          );
        })}
      </ul>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          startTransition(async () => {
            const res = await onCreate(title, due);
            if (res.ok) {
              setTitle("");
              setDue("");
              setError("");
            } else setError(res.error);
          });
        }}
        className="flex flex-col gap-2 sm:flex-row"
      >
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Follow up in..."
          aria-label="Follow-up title"
          className={inputCls}
        />
        <input
          type="date"
          value={due}
          min={toDateInput(new Date())}
          onChange={(e) => setDue(e.target.value)}
          aria-label="Due date"
          className={cn(inputCls, "sm:w-40")}
        />
        <button type="submit" disabled={pending || !title.trim()} className={btn.secondary}>
          <Plus className="h-4 w-4" /> Add
        </button>
      </form>
      {error && <p className="text-xs font-semibold text-[#B83E14]">{error}</p>}
    </div>
  );
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#196C2B]">{title}</h3>
      {children}
    </section>
  );
}
