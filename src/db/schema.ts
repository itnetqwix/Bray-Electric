import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  real,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

/* Shared enums (kept as text columns + TS unions so migrations stay trivial) */
export const USER_ROLES = ["owner", "staff"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const PROJECT_TYPES = ["residential", "commercial"] as const;
export type ProjectType = (typeof PROJECT_TYPES)[number];

export const LEAD_STATUSES = ["new", "contacted", "estimate_sent", "won", "lost"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const CONTACT_STATUSES = ["prospect", "contacted", "customer", "inactive"] as const;
export type ContactStatus = (typeof CONTACT_STATUSES)[number];

export const ACTIVITY_TYPES = [
  "created",
  "note",
  "call",
  "email",
  "status_change",
  "estimate_sent",
] as const;
export type ActivityType = (typeof ACTIVITY_TYPES)[number];

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  role: text("role").$type<UserRole>().notNull().default("staff"),
  passwordHash: text("password_hash").notNull(),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
});

export const contacts = pgTable(
  "contacts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    email: text("email").notNull().default(""),
    phone: text("phone").notNull().default(""),
    company: text("company").notNull().default(""),
    type: text("type").$type<ProjectType>().notNull().default("residential"),
    address: text("address").notNull().default(""),
    city: text("city").notNull().default(""),
    tags: text("tags").array().notNull().default([]),
    notes: text("notes").notNull().default(""),
    status: text("status").$type<ContactStatus>().notNull().default("prospect"),
    source: text("source").notNull().default("website"),
    lifetimeValueCents: integer("lifetime_value_cents").notNull().default(0),
    lastContactedAt: timestamp("last_contacted_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("contacts_status_idx").on(t.status), index("contacts_email_idx").on(t.email)]
);

export const leads = pgTable(
  "leads",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ref: text("ref").notNull().unique(),
    contactId: uuid("contact_id").references(() => contacts.id, { onDelete: "set null" }),
    projectType: text("project_type").$type<ProjectType>().notNull(),
    service: text("service").notNull(),
    serviceLabel: text("service_label").notNull(),
    city: text("city").notNull().default(""),
    timeline: text("timeline").notNull().default(""),
    notes: text("notes").notNull().default(""),
    name: text("name").notNull(),
    email: text("email").notNull().default(""),
    phone: text("phone").notNull().default(""),
    company: text("company").notNull().default(""),
    urgent: boolean("urgent").notNull().default(false),
    source: text("source").notNull().default("direct"),
    medium: text("medium").notNull().default("none"),
    campaign: text("campaign").notNull().default(""),
    landingPath: text("landing_path").notNull().default(""),
    status: text("status").$type<LeadStatus>().notNull().default("new"),
    valueCents: integer("value_cents").notNull().default(0),
    lostReason: text("lost_reason").notNull().default(""),
    assigneeId: uuid("assignee_id").references(() => users.id, { onDelete: "set null" }),
    firstContactedAt: timestamp("first_contacted_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("leads_status_idx").on(t.status),
    index("leads_created_idx").on(t.createdAt),
    index("leads_contact_idx").on(t.contactId),
  ]
);

export const activities = pgTable(
  "activities",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    leadId: uuid("lead_id").references(() => leads.id, { onDelete: "cascade" }),
    contactId: uuid("contact_id").references(() => contacts.id, { onDelete: "set null" }),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    type: text("type").$type<ActivityType>().notNull(),
    body: text("body").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("activities_lead_idx").on(t.leadId), index("activities_contact_idx").on(t.contactId)]
);

export const tasks = pgTable(
  "tasks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    leadId: uuid("lead_id").references(() => leads.id, { onDelete: "cascade" }),
    contactId: uuid("contact_id").references(() => contacts.id, { onDelete: "cascade" }),
    assigneeId: uuid("assignee_id").references(() => users.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    dueAt: timestamp("due_at", { withTimezone: true }),
    doneAt: timestamp("done_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("tasks_due_idx").on(t.dueAt), index("tasks_lead_idx").on(t.leadId)]
);

export const events = pgTable(
  "events",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    ts: timestamp("ts", { withTimezone: true }).notNull(),
    sessionId: text("session_id").notNull(),
    path: text("path").notNull(),
    device: text("device").notNull(),
    source: text("source").notNull().default("direct"),
    medium: text("medium").notNull().default("none"),
    campaign: text("campaign"),
    properties: jsonb("properties").$type<Record<string, string | number | boolean | null>>().notNull().default({}),
  },
  (t) => [index("events_ts_idx").on(t.ts), index("events_name_idx").on(t.name)]
);

export const webVitals = pgTable(
  "web_vitals",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    value: real("value").notNull(),
    rating: text("rating").notNull(),
    path: text("path").notNull(),
    ts: timestamp("ts", { withTimezone: true }).notNull(),
  },
  (t) => [index("web_vitals_ts_idx").on(t.ts)]
);

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").$type<unknown>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type User = typeof users.$inferSelect;
export type Contact = typeof contacts.$inferSelect;
export type Lead = typeof leads.$inferSelect;
export type Activity = typeof activities.$inferSelect;
export type Task = typeof tasks.$inferSelect;
