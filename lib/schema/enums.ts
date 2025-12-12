/**
 * Database enums shared across tables
 */

import { pgEnum } from "drizzle-orm/pg-core";

/** Job processing statuses */
export const jobStatusEnum = pgEnum("job_status", [
  "processing",
  "completed",
  "failed",
]);

/** Types of batch jobs */
export const jobTypeEnum = pgEnum("job_type", ["ofttc"]);

/** Email delivery statuses */
export const emailStatusEnum = pgEnum("email_status", [
  "pending",
  "sent",
  "failed",
]);

/** Email template types */
export const emailTypesEnum = pgEnum("email_types", ["ofttc_notification"]);
