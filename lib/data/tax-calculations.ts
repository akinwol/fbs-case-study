/**
 * Data access layer for tax calculations
 * Centralizes all database queries related to tax calculations
 */

import { db } from "@/lib/drizzle";
import { taxCalculations, emails } from "@/lib/schema";
import { desc, sql, eq, or, ilike } from "drizzle-orm";

export interface PaginatedTaxCalculationsResult {
  data: any[];
  totalCount: number;
  pageSize: number;
  currentPage: number;
  totalPages: number;
}

export interface GetTaxCalculationsOptions {
  page?: number;
  pageSize?: number;
  jobId?: string;
  search?: string;
}

/**
 * Get paginated tax calculations with optional filters
 */
export async function getTaxCalculations(
  options: GetTaxCalculationsOptions = {}
): Promise<PaginatedTaxCalculationsResult> {
  const { page = 1, pageSize = 10, jobId, search } = options;
  const offset = (page - 1) * pageSize;

  // Build where conditions
  const whereConditions = [];

  if (jobId) {
    whereConditions.push(eq(taxCalculations.jobId, jobId));
  }

  if (search) {
    whereConditions.push(
      or(
        ilike(taxCalculations.name, `%${search}%`),
        ilike(taxCalculations.email, `%${search}%`)
      )
    );
  }

  // Build query
  let query = db
    .select({
      id: taxCalculations.id,
      jobId: taxCalculations.jobId,
      customerId: taxCalculations.customerId,
      name: taxCalculations.name,
      email: taxCalculations.email,
      taxYear: taxCalculations.taxYear,
      totalPaid: taxCalculations.totalPaid,
      eligibleAmount: taxCalculations.eligibleAmount,
      calculatedCredit: taxCalculations.calculatedCredit,
      details: taxCalculations.details,
      createdAt: taxCalculations.createdAt,
      emailStatus: emails.status,
    })
    .from(taxCalculations)
    .leftJoin(emails, eq(emails.taxCalculationId, taxCalculations.id))
    .orderBy(desc(taxCalculations.createdAt));

  if (whereConditions.length > 0) {
    query = query.where(
      whereConditions.length === 1 ? whereConditions[0] : or(...whereConditions)
    ) as any;
  }

  const data = await query.limit(pageSize).offset(offset);

  // Get total count
  let countQuery = db
    .select({ value: sql<number>`count(*)::int` })
    .from(taxCalculations);

  if (whereConditions.length > 0) {
    countQuery = countQuery.where(
      whereConditions.length === 1 ? whereConditions[0] : or(...whereConditions)
    ) as any;
  }

  const [{ value: totalCount }] = await countQuery;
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
 * Get a single tax calculation by ID
 */
export async function getTaxCalculationById(id: string) {
  const [result] = await db
    .select()
    .from(taxCalculations)
    .where(eq(taxCalculations.id, id))
    .limit(1);
  return result || null;
}

/**
 * Get tax calculations for a specific job
 */
export async function getTaxCalculationsByJobId(jobId: string) {
  return db
    .select()
    .from(taxCalculations)
    .where(eq(taxCalculations.jobId, jobId))
    .orderBy(desc(taxCalculations.createdAt));
}
