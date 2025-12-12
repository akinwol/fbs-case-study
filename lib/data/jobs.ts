/**
 * Data access layer for jobs
 * Centralizes all database queries related to jobs
 */

import { db } from "@/lib/drizzle";
import { jobs } from "@/lib/schema";
import { desc, sql, eq } from "drizzle-orm";

export interface PaginatedJobsResult {
  data: typeof jobs.$inferSelect[];
  totalCount: number;
  pageSize: number;
  currentPage: number;
  totalPages: number;
}

/**
 * Get paginated jobs
 */
export async function getJobs(
  page: number = 1,
  pageSize: number = 10
): Promise<PaginatedJobsResult> {
  const offset = (page - 1) * pageSize;

  // Fetch jobs with pagination
  const data = await db
    .select()
    .from(jobs)
    .orderBy(desc(jobs.createdAt))
    .limit(pageSize)
    .offset(offset);

  // Get total count for pagination
  const [{ value: totalCount }] = await db
    .select({ value: sql<number>`count(*)::int` })
    .from(jobs);

  const totalPages = Math.ceil(totalCount / pageSize);

  return {
    data,
    totalCount,
    pageSize,
    currentPage: page,
    totalPages,
  };
}

/**
 * Get a single job by ID
 */
export async function getJobById(jobId: string) {
  const [job] = await db.select().from(jobs).where(eq(jobs.id, jobId)).limit(1);
  return job || null;
}

/**
 * Get failed jobs
 */
export async function getFailedJobs() {
  return db
    .select()
    .from(jobs)
    .where(eq(jobs.status, "failed"))
    .orderBy(desc(jobs.createdAt));
}

/**
 * Get completed jobs
 */
export async function getCompletedJobs() {
  return db
    .select()
    .from(jobs)
    .where(eq(jobs.status, "completed"))
    .orderBy(desc(jobs.createdAt));
}
