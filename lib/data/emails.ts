/**
 * Data access layer for emails
 * Centralizes all database queries related to emails
 */

import { db } from "@/lib/drizzle";
import { emails, taxCalculations } from "@/lib/schema";
import { desc, sql, eq } from "drizzle-orm";

export interface PaginatedEmailsResult {
  data: any[];
  totalCount: number;
  pageSize: number;
  currentPage: number;
  totalPages: number;
  pendingCount: number;
}

export interface GetEmailsOptions {
  page?: number;
  pageSize?: number;
  status?: string;
}

/**
 * Get paginated emails with optional status filter
 */
export async function getEmails(
  options: GetEmailsOptions = {}
): Promise<PaginatedEmailsResult> {
  const { page = 1, pageSize = 10, status } = options;
  const offset = (page - 1) * pageSize;

  // Fetch emails with their related tax calculation data
  let query = db
    .select({
      id: emails.id,
      type: emails.type,
      taxCalculationId: emails.taxCalculationId,
      recipientEmail: emails.recipientEmail,
      recipientName: emails.recipientName,
      status: emails.status,
      sentAt: emails.sentAt,
      errorMessage: emails.errorMessage,
      createdAt: emails.createdAt,
      updatedAt: emails.updatedAt,
      taxYear: taxCalculations.taxYear,
      customerName: taxCalculations.name,
      customerId: taxCalculations.customerId,
      calculatedCredit: taxCalculations.calculatedCredit,
    })
    .from(emails)
    .innerJoin(taxCalculations, eq(emails.taxCalculationId, taxCalculations.id))
    .orderBy(desc(emails.createdAt));

  if (status) {
    query = query.where(eq(emails.status, status as any)) as any;
  }

  const data = await query.limit(pageSize).offset(offset);

  // Get total count based on filter
  let countQuery = db
    .select({ value: sql<number>`count(*)::int` })
    .from(emails);

  if (status) {
    countQuery = countQuery.where(eq(emails.status, status as any)) as any;
  }

  const [{ value: totalCount }] = await countQuery;

  // Get pending count
  const [{ value: pendingCount }] = await db
    .select({ value: sql<number>`count(*)::int` })
    .from(emails)
    .where(eq(emails.status, "pending"));

  const totalPages = Math.ceil(totalCount / pageSize);

  return {
    data,
    totalCount,
    pageSize,
    currentPage: page,
    totalPages,
    pendingCount,
  };
}

/**
 * Get a single email by ID
 */
export async function getEmailById(id: string) {
  const [email] = await db.select().from(emails).where(eq(emails.id, id)).limit(1);
  return email || null;
}

/**
 * Get pending emails
 */
export async function getPendingEmails() {
  return db
    .select()
    .from(emails)
    .where(eq(emails.status, "pending"))
    .orderBy(desc(emails.createdAt));
}

/**
 * Get failed emails
 */
export async function getFailedEmails() {
  return db
    .select()
    .from(emails)
    .where(eq(emails.status, "failed"))
    .orderBy(desc(emails.createdAt));
}
