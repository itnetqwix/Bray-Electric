import "server-only";
import { and, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import {
  activities,
  contacts,
  getDb,
  leads,
  tasks,
  users,
  type Activity,
  type Contact,
  type Lead,
  type Task,
} from "@/db";

export interface LeadRow extends Lead {
  assigneeName: string | null;
}

export interface TimelineItem extends Activity {
  userName: string | null;
}

export interface TaskItem extends Task {
  leadName: string | null;
  contactName: string | null;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
}

export async function listTeam(): Promise<TeamMember[]> {
  return getDb()
    .select({ id: users.id, name: users.name, role: users.role })
    .from(users)
    .where(eq(users.active, true))
    .orderBy(users.name);
}

export async function listLeads(limit = 600): Promise<LeadRow[]> {
  const rows = await getDb()
    .select({ lead: leads, assigneeName: users.name })
    .from(leads)
    .leftJoin(users, eq(leads.assigneeId, users.id))
    .orderBy(desc(leads.createdAt))
    .limit(limit);
  return rows.map((r) => ({ ...r.lead, assigneeName: r.assigneeName }));
}

async function timeline(where: ReturnType<typeof eq>): Promise<TimelineItem[]> {
  const rows = await getDb()
    .select({ activity: activities, userName: users.name })
    .from(activities)
    .leftJoin(users, eq(activities.userId, users.id))
    .where(where)
    .orderBy(desc(activities.createdAt))
    .limit(200);
  return rows.map((r) => ({ ...r.activity, userName: r.userName }));
}

async function taskList(where: ReturnType<typeof eq>): Promise<TaskItem[]> {
  const rows = await getDb()
    .select({ task: tasks, leadName: leads.name, contactName: contacts.name })
    .from(tasks)
    .leftJoin(leads, eq(tasks.leadId, leads.id))
    .leftJoin(contacts, eq(tasks.contactId, contacts.id))
    .where(where)
    .orderBy(sql`${tasks.doneAt} is not null`, tasks.dueAt);
  return rows.map((r) => ({ ...r.task, leadName: r.leadName, contactName: r.contactName }));
}

export interface LeadDetail {
  lead: LeadRow;
  contact: Contact | null;
  activities: TimelineItem[];
  tasks: TaskItem[];
}

export async function getLeadDetail(id: string): Promise<LeadDetail | null> {
  const db = getDb();
  const [row] = await db
    .select({ lead: leads, assigneeName: users.name })
    .from(leads)
    .leftJoin(users, eq(leads.assigneeId, users.id))
    .where(eq(leads.id, id))
    .limit(1);
  if (!row) return null;
  const [contact] = row.lead.contactId
    ? await db.select().from(contacts).where(eq(contacts.id, row.lead.contactId)).limit(1)
    : [];
  return {
    lead: { ...row.lead, assigneeName: row.assigneeName },
    contact: contact ?? null,
    activities: await timeline(eq(activities.leadId, id)),
    tasks: await taskList(eq(tasks.leadId, id)),
  };
}

export interface ContactRow extends Contact {
  leadCount: number;
  wonCents: number;
}

export async function listContacts(limit = 2000): Promise<ContactRow[]> {
  const db = getDb();
  const rows = await db.select().from(contacts).orderBy(desc(contacts.updatedAt)).limit(limit);
  if (rows.length === 0) return [];
  const stats = await db
    .select({
      contactId: leads.contactId,
      total: sql<number>`count(*)::int`,
      won: sql<number>`coalesce(sum(case when ${leads.status} = 'won' then ${leads.valueCents} else 0 end), 0)::int`,
    })
    .from(leads)
    .where(inArray(leads.contactId, rows.map((r) => r.id)))
    .groupBy(leads.contactId);
  const byId = new Map(stats.map((s) => [s.contactId, s]));
  return rows.map((c) => ({
    ...c,
    leadCount: byId.get(c.id)?.total ?? 0,
    wonCents: byId.get(c.id)?.won ?? 0,
  }));
}

export interface ContactDetail {
  contact: Contact;
  leads: Lead[];
  activities: TimelineItem[];
  tasks: TaskItem[];
}

export async function getContactDetail(id: string): Promise<ContactDetail | null> {
  const db = getDb();
  const [contact] = await db.select().from(contacts).where(eq(contacts.id, id)).limit(1);
  if (!contact) return null;
  return {
    contact,
    leads: await db.select().from(leads).where(eq(leads.contactId, id)).orderBy(desc(leads.createdAt)),
    activities: await timeline(eq(activities.contactId, id)),
    tasks: await taskList(eq(tasks.contactId, id)),
  };
}

export async function listOpenTasks(limit = 12): Promise<TaskItem[]> {
  const rows = await getDb()
    .select({ task: tasks, leadName: leads.name, contactName: contacts.name })
    .from(tasks)
    .leftJoin(leads, eq(tasks.leadId, leads.id))
    .leftJoin(contacts, eq(tasks.contactId, contacts.id))
    .where(and(isNull(tasks.doneAt)))
    .orderBy(sql`${tasks.dueAt} asc nulls last`)
    .limit(limit);
  return rows.map((r) => ({ ...r.task, leadName: r.leadName, contactName: r.contactName }));
}
