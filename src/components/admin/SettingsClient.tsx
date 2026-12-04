"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { KeyRound, Loader2, Plus } from "lucide-react";
import {
  changeOwnPasswordAction,
  createUserAction,
  resetUserPasswordAction,
  saveNotificationSettingsAction,
  saveSiteSettingsAction,
  updateOwnNameAction,
  updateUserAction,
} from "@/lib/admin/settings-actions";
import type { ActionResult } from "@/lib/admin/actions";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/cn";
import { Badge, Card, EditableField, Modal, btn, inputCls } from "./ui";

interface TeamUser {
  id: string;
  name: string;
  email: string;
  role: "owner" | "staff";
  active: boolean;
  lastLoginAt: Date | null;
}

interface SiteForm {
  phoneDisplay: string;
  email: string;
  hours: string;
  hoursShort: string;
  serviceSummary: string;
  announcement: string;
}

function Message({ result }: { result: ActionResult | null }) {
  if (!result) return null;
  return result.ok ? (
    <p role="status" className="text-xs font-semibold text-[#196C2B]">
      Saved.
    </p>
  ) : (
    <p role="alert" className="text-xs font-semibold text-[#B83E14]">
      {result.error}
    </p>
  );
}

export function SettingsClient({
  me,
  isOwner,
  team,
  site,
  defaults,
  leadEmails,
  emailConfigured,
}: {
  me: { id: string; name: string; email: string; role: string };
  isOwner: boolean;
  team: TeamUser[];
  site: SiteForm;
  defaults: Omit<SiteForm, "announcement">;
  leadEmails: string;
  emailConfigured: boolean;
}) {
  const router = useRouter();

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <AccountCard me={me} onSaved={() => router.refresh()} />
      {isOwner && <SiteCard site={site} defaults={defaults} />}
      {isOwner && <AlertsCard leadEmails={leadEmails} emailConfigured={emailConfigured} />}
      {isOwner && <TeamCard team={team} meId={me.id} onChanged={() => router.refresh()} />}
    </div>
  );
}

function AccountCard({ me, onSaved }: { me: { name: string; email: string; role: string }; onSaved: () => void }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <Card>
      <h2 className="font-display-brand text-lg text-[#196C2B]">Your account</h2>
      <p className="mt-1 text-xs text-[#5C6268]">
        Signed in as {me.email} ({me.role})
      </p>
      <div className="mt-4 space-y-4">
        <EditableField
          label="Display name"
          value={me.name}
          onSave={async (v) => {
            const res = await updateOwnNameAction(v);
            if (res.ok) onSaved();
            return res;
          }}
        />
        <form
          className="space-y-3 border-t border-[#EEF0F1] pt-4"
          onSubmit={(e) => {
            e.preventDefault();
            startTransition(async () => {
              const res = await changeOwnPasswordAction(current, next);
              setResult(res);
              if (res.ok) {
                setCurrent("");
                setNext("");
              }
            });
          }}
        >
          <h3 className="text-sm font-extrabold">Change password</h3>
          <input
            type="password"
            autoComplete="current-password"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            placeholder="Current password"
            aria-label="Current password"
            className={inputCls}
          />
          <input
            type="password"
            autoComplete="new-password"
            value={next}
            onChange={(e) => setNext(e.target.value)}
            placeholder="New password (10+ characters)"
            aria-label="New password"
            className={inputCls}
          />
          <div className="flex items-center gap-3">
            <button type="submit" disabled={pending || !current || !next} className={btn.secondary}>
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />} Update password
            </button>
            <Message result={result} />
          </div>
        </form>
      </div>
    </Card>
  );
}

function SiteCard({ site, defaults }: { site: SiteForm; defaults: Omit<SiteForm, "announcement"> }) {
  const [form, setForm] = useState(site);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();
  const set = (key: keyof SiteForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const field = (key: keyof SiteForm, label: string, placeholder?: string) => (
    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6268]">
      {label}
      <input value={form[key]} onChange={set(key)} placeholder={placeholder} className={cn(inputCls, "mt-1 font-normal normal-case tracking-normal")} />
    </label>
  );

  return (
    <Card>
      <h2 className="font-display-brand text-lg text-[#196C2B]">Public website details</h2>
      <p className="mt-1 text-xs text-[#5C6268]">
        Edit what visitors see in the header, footer and contact areas. Leave a field blank to use the built-in default.
      </p>
      <form
        className="mt-4 space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          startTransition(async () => setResult(await saveSiteSettingsAction(form)));
        }}
      >
        {field("announcement", "Announcement banner", "e.g. Holiday hours: closed Dec 25")}
        {field("phoneDisplay", "Phone number", defaults.phoneDisplay)}
        {field("email", "Contact email", defaults.email)}
        {field("hours", "Office hours (long)", defaults.hours)}
        {field("hoursShort", "Office hours (short)", defaults.hoursShort)}
        {field("serviceSummary", "Service area tagline", defaults.serviceSummary)}
        <div className="flex items-center gap-3">
          <button type="submit" disabled={pending} className={btn.primary}>
            {pending && <Loader2 className="h-4 w-4 animate-spin" />} Save website details
          </button>
          <Message result={result} />
        </div>
      </form>
    </Card>
  );
}

function AlertsCard({ leadEmails, emailConfigured }: { leadEmails: string; emailConfigured: boolean }) {
  const [value, setValue] = useState(leadEmails);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();
  return (
    <Card>
      <h2 className="font-display-brand text-lg text-[#196C2B]">New lead alerts</h2>
      <p className="mt-1 text-xs text-[#5C6268]">Who gets an email the moment someone requests an estimate.</p>
      {!emailConfigured && (
        <p className="mt-3 rounded-lg bg-[#FFF8E1] px-3 py-2 text-xs font-semibold text-[#8A6100]">
          Email sending is not connected yet. Add <code>RESEND_API_KEY</code> in Vercel to turn alerts on. Addresses saved here are used once it is.
        </p>
      )}
      <form
        className="mt-4 space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          startTransition(async () => setResult(await saveNotificationSettingsAction(value)));
        }}
      >
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="owner@example.com, office@example.com"
          aria-label="Alert recipients"
          className={inputCls}
        />
        <div className="flex items-center gap-3">
          <button type="submit" disabled={pending} className={btn.primary}>
            {pending && <Loader2 className="h-4 w-4 animate-spin" />} Save recipients
          </button>
          <Message result={result} />
        </div>
      </form>
    </Card>
  );
}

function TeamCard({ team, meId, onChanged }: { team: TeamUser[]; meId: string; onChanged: () => void }) {
  const [showNew, setShowNew] = useState(false);
  const [resetFor, setResetFor] = useState<TeamUser | null>(null);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const update = (id: string, patch: { role?: string; active?: boolean }) =>
    startTransition(async () => {
      const res = await updateUserAction(id, patch);
      if (!res.ok) setError(res.error);
      else {
        setError("");
        onChanged();
      }
    });

  return (
    <Card className="xl:col-span-2">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display-brand text-lg text-[#196C2B]">Team</h2>
          <p className="mt-1 text-xs text-[#5C6268]">Owners can manage everything. Staff can work leads and contacts but cannot delete or change settings.</p>
        </div>
        <button type="button" onClick={() => setShowNew(true)} className={btn.primary}>
          <Plus className="h-4 w-4" /> Add user
        </button>
      </div>
      {error && <p role="alert" className="mt-3 text-sm font-semibold text-[#B83E14]">{error}</p>}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="text-[11px] uppercase tracking-wider text-[#5C6268]">
            <tr>
              <th className="py-2 pr-3">User</th>
              <th className="py-2 pr-3">Role</th>
              <th className="py-2 pr-3">Last sign-in</th>
              <th className="py-2 pr-3">Status</th>
              <th className="py-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF0F1]">
            {team.map((u) => (
              <tr key={u.id}>
                <td className="py-3 pr-3">
                  <span className="block font-extrabold">
                    {u.name}
                    {u.id === meId && <span className="ml-1.5 text-[11px] font-bold text-[#5C6268]">(you)</span>}
                  </span>
                  <span className="text-xs text-[#5C6268]">{u.email}</span>
                </td>
                <td className="py-3 pr-3">
                  <select
                    value={u.role}
                    disabled={pending}
                    aria-label={`Role for ${u.name}`}
                    onChange={(e) => update(u.id, { role: e.target.value })}
                    className="h-9 rounded-lg border border-[#D4D8DC] bg-white px-2 text-xs font-bold"
                  >
                    <option value="owner">Owner</option>
                    <option value="staff">Staff</option>
                  </select>
                </td>
                <td className="py-3 pr-3 text-xs text-[#5C6268]" suppressHydrationWarning>
                  {u.lastLoginAt ? formatDateTime(u.lastLoginAt) : "Never"}
                </td>
                <td className="py-3 pr-3">
                  <Badge className={u.active ? "bg-[#ECF6EE] text-[#196C2B]" : "bg-[#EEF0F1] text-[#5C6268]"}>
                    {u.active ? "Active" : "Disabled"}
                  </Badge>
                </td>
                <td className="py-3 text-right">
                  <div className="flex justify-end gap-2">
                    <button type="button" className={btn.secondary} onClick={() => setResetFor(u)}>
                      Reset password
                    </button>
                    <button type="button" disabled={pending} className={btn.secondary} onClick={() => update(u.id, { active: !u.active })}>
                      {u.active ? "Disable" : "Enable"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <NewUserModal open={showNew} onClose={() => setShowNew(false)} onCreated={() => { setShowNew(false); onChanged(); }} />
      <ResetModal user={resetFor} onClose={() => setResetFor(null)} />
    </Card>
  );
}

function NewUserModal({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: () => void }) {
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  return (
    <Modal open={open} onClose={onClose} title="Add a team member">
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          startTransition(async () => {
            const res = await createUserAction({
              name: fd.get("name"),
              email: fd.get("email"),
              role: fd.get("role"),
              password: fd.get("password"),
            });
            if (res.ok) onCreated();
            else setError(res.error);
          });
        }}
      >
        <input name="name" required placeholder="Full name" aria-label="Full name" className={inputCls} />
        <input name="email" type="email" required placeholder="Email" aria-label="Email" className={inputCls} />
        <select name="role" defaultValue="staff" aria-label="Role" className={inputCls}>
          <option value="staff">Staff</option>
          <option value="owner">Owner</option>
        </select>
        <input name="password" type="password" required minLength={10} autoComplete="new-password" placeholder="Temporary password (10+ characters)" aria-label="Temporary password" className={inputCls} />
        {error && <p role="alert" className="text-xs font-semibold text-[#B83E14]">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={btn.secondary}>Cancel</button>
          <button type="submit" disabled={pending} className={btn.primary}>
            {pending && <Loader2 className="h-4 w-4 animate-spin" />} Create user
          </button>
        </div>
      </form>
    </Modal>
  );
}

function ResetModal({ user, onClose }: { user: TeamUser | null; onClose: () => void }) {
  const [value, setValue] = useState("");
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();
  return (
    <Modal open={Boolean(user)} onClose={onClose} title={`Reset password for ${user?.name ?? ""}`}>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!user) return;
          startTransition(async () => {
            const res = await resetUserPasswordAction(user.id, value);
            setResult(res);
            if (res.ok) setValue("");
          });
        }}
      >
        <input
          type="password"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          minLength={10}
          autoComplete="new-password"
          placeholder="New password (10+ characters)"
          aria-label="New password"
          className={inputCls}
        />
        <Message result={result} />
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={btn.secondary}>Close</button>
          <button type="submit" disabled={pending || value.length < 10} className={btn.primary}>
            {pending && <Loader2 className="h-4 w-4 animate-spin" />} Set password
          </button>
        </div>
      </form>
    </Modal>
  );
}
