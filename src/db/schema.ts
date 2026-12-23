import { relations, sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const SUBSCRIPTION_STATUSES = [
  "active",
  "inactive",
  "past_due",
  "canceled",
  "unpaid",
  "trialing",
  "incomplete",
] as const;
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

export const SUGGESTION_STATUSES = ["approved", "in_progress", "done"] as const;
export type SuggestionStatus = (typeof SUGGESTION_STATUSES)[number];

export const VOTE_ELEMENT_TYPES = ["suggestion", "comment"] as const;
export type VoteElementType = (typeof VOTE_ELEMENT_TYPES)[number];

const timestamptz = (name: string) =>
  timestamp(name, { withTimezone: true, mode: "date" });

export const projects = pgTable("projects", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  logoPath: varchar("logo_path", { length: 500 }),
  color: varchar("color", { length: 7 }).notNull().default("#3B82F6"),
  stripeCustomerId: varchar("stripe_customer_id", { length: 100 }),
  stripeSubscriptionId: varchar("stripe_subscription_id", { length: 100 }),
  subscriptionStatus: varchar("subscription_status", { length: 20 })
    .$type<SubscriptionStatus>()
    .notNull()
    .default("inactive"),
  createdAt: timestamptz("created_at").notNull().defaultNow(),
  updatedAt: timestamptz("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const suggestions = pgTable(
  "suggestions",
  {
    id: serial("id").primaryKey(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description"),
    voteCount: integer("vote_count").notNull().default(0),
    status: varchar("status", { length: 20 }).$type<SuggestionStatus>(),
    dueDate: timestamptz("due_date"),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
  },
  (t) => [
    index("suggestions_project_votes_idx").on(t.projectId, t.voteCount.desc()),
    index("suggestions_project_created_idx").on(t.projectId, t.createdAt.desc()),
    check(
      "suggestions_status_check",
      sql`${t.status} IS NULL OR ${t.status} IN ('approved', 'in_progress', 'done')`,
    ),
  ],
);

export const comments = pgTable(
  "comments",
  {
    id: serial("id").primaryKey(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    suggestionId: integer("suggestion_id")
      .notNull()
      .references(() => suggestions.id, { onDelete: "cascade" }),
    description: text("description").notNull(),
    voteCount: integer("vote_count").notNull().default(0),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
  },
  (t) => [
    index("comments_suggestion_idx").on(t.suggestionId, t.createdAt.desc()),
    index("comments_project_idx").on(t.projectId),
  ],
);

export const votes = pgTable(
  "votes",
  {
    id: serial("id").primaryKey(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    elementType: varchar("element_type", { length: 20 })
      .$type<VoteElementType>()
      .notNull(),
    elementId: integer("element_id").notNull(),
    ipAddress: varchar("ip_address", { length: 45 }).notNull(),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
  },
  (t) => [
    // Garante um voto por IP por elemento.
    uniqueIndex("votes_unique_ip_per_element").on(
      t.projectId,
      t.elementType,
      t.elementId,
      t.ipAddress,
    ),
    // Busca/limpeza de votos de um elemento (ex.: exclusão em cascata pela aplicação).
    index("votes_element_idx").on(t.elementType, t.elementId),
    check(
      "votes_element_type_check",
      sql`${t.elementType} IN ('suggestion', 'comment')`,
    ),
  ],
);

export const projectsRelations = relations(projects, ({ many }) => ({
  suggestions: many(suggestions),
  comments: many(comments),
  votes: many(votes),
}));

export const suggestionsRelations = relations(suggestions, ({ one, many }) => ({
  project: one(projects, {
    fields: [suggestions.projectId],
    references: [projects.id],
  }),
  comments: many(comments),
}));

export const commentsRelations = relations(comments, ({ one }) => ({
  project: one(projects, {
    fields: [comments.projectId],
    references: [projects.id],
  }),
  suggestion: one(suggestions, {
    fields: [comments.suggestionId],
    references: [suggestions.id],
  }),
}));

export const votesRelations = relations(votes, ({ one }) => ({
  project: one(projects, {
    fields: [votes.projectId],
    references: [projects.id],
  }),
}));

export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;
export type Suggestion = typeof suggestions.$inferSelect;
export type NewSuggestion = typeof suggestions.$inferInsert;
export type Comment = typeof comments.$inferSelect;
export type NewComment = typeof comments.$inferInsert;
export type Vote = typeof votes.$inferSelect;
export type NewVote = typeof votes.$inferInsert;
