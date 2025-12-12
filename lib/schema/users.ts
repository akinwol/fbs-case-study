import {
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  boolean,
} from "drizzle-orm/pg-core";
import { InferSelectModel, InferInsertModel } from "drizzle-orm";

/**
 * Users table (stored as "profiles" in database for legacy compatibility)
 *
 * Stores admin user accounts who can trigger OFTTC calculation jobs.
 * Note: Table name is "profiles" in the database but exported as "users"
 * for better semantic clarity in the codebase.
 */
export const users = pgTable(
  "profiles",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    image: text("image"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    isAdmin: boolean("is_admin").default(false).notNull(),
  },
  (table) => {
    return {
      uniqueIdx: uniqueIndex("unique_idx").on(table.email),
    };
  }
);

/** Type for selecting user records from database */
export type User = InferSelectModel<typeof users>;

/** Type for inserting new user records */
export type NewUser = InferInsertModel<typeof users>;
