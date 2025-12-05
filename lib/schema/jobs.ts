import {
  pgTable,
  uuid,
  text,
  integer,
  decimal,
  timestamp,
  jsonb,
  pgEnum,
} from "drizzle-orm/pg-core";
import { users } from "./users";

export const jobStatusEnum = pgEnum("job_status", [
  "processing",
  "completed",
  "failed",
]);

export const jobTypeEnum = pgEnum("job_type", ["ofttc"]);

export const emailStatusEnum = pgEnum("email_status", [
  "pending",
  "sent",
  "failed",
]);

export const emailTypesEnum = pgEnum("email_types", ["ofttc_notification"]);

export const jobs = pgTable("jobs", {
  id: uuid("id").primaryKey().defaultRandom(),
  type: jobTypeEnum("type").notNull(),
  taxYear: integer("tax_year").notNull(),
  status: jobStatusEnum("status"),
  triggeredBy: integer("triggered_by").references(() => users.id, {
    onDelete: "set null",
  }),
  lastCursor: text("last_cursor"),
  totalCustomers: integer("total_customers"),
  processedCount: integer("processed_count").default(0),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const taxCalculations = pgTable("tax_calculations", {
  id: uuid("id").primaryKey().defaultRandom(),
  jobId: uuid("job_id").references(() => jobs.id),
  type: jobTypeEnum("type").notNull(),
  customerId: text("customer_id").notNull(),
  email: text("email").notNull(),
  name: text("name"),
  taxYear: integer("tax_year").notNull(),
  totalPaid: decimal("total_paid", { precision: 10, scale: 2 }),
  eligibleAmount: decimal("eligible_amount", { precision: 10, scale: 2 }),
  calculatedCredit: decimal("calculated_credit", { precision: 10, scale: 2 }),
  details: jsonb("details"), // category breakdown
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const emails = pgTable("emails", {
  id: uuid("id").primaryKey().defaultRandom(),
  type: emailTypesEnum("type").notNull(), // 'ofttc_notification'
  referenceId: uuid("reference_id"),
  referenceType: text("reference_type"), // 'tax_calculation'
  customerId: text("customer_id"),
  recipientEmail: text("recipient_email").notNull(),
  recipientName: text("recipient_name"),
  templateId: text("template_id"),
  status: emailStatusEnum("status").notNull(), // 'pending', 'sent', 'failed'
  errorMessage: text("error_message"),
  sentAt: timestamp("sent_at"),
  resendMessageId: text("resend_message_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  taxCalculationId: uuid("tax_calculation_id").references(
    () => taxCalculations.id
  ),
});

export const secureTokens = pgTable("secure_tokens", {
  id: uuid("id").primaryKey().defaultRandom(),
  token: text("token").notNull().unique(),
  taxCalculationId: uuid("tax_calculation_id")
    .notNull()
    .references(() => taxCalculations.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  usedAt: timestamp("used_at"),
  isRevoked: integer("is_revoked").default(0).notNull(), // 0 = false, 1 = true (SQLite compatible)
});
