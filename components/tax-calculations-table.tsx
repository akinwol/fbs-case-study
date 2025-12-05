import { db } from "@/lib/drizzle";
import { taxCalculations, emails } from "@/lib/schema";
import { desc, sql, eq, or, ilike } from "drizzle-orm";
import PaginationControls from "./pagination-controls";
import TaxCalcDetailsRow from "./tax-calc-details-row";
import { SetupEmailsButton } from "./setup-emails-button";

const PAGE_SIZE = 10;

interface TaxCalculationsTableProps {
  page?: string;
  jobId?: string;
  search?: string;
}

export default async function TaxCalculationsTable({
  page = "1",
  jobId,
  search,
}: TaxCalculationsTableProps) {
  const currentPage = Math.max(1, parseInt(page) || 1);
  const offset = (currentPage - 1) * PAGE_SIZE;

  const startTime = Date.now();

  // Build where conditions
  const whereConditions = [];

  if (jobId) {
    whereConditions.push(eq(taxCalculations.jobId, jobId));
  }

  if (search) {
    const searchPattern = `%${search}%`;
    whereConditions.push(
      or(
        ilike(taxCalculations.name, searchPattern),
        ilike(taxCalculations.email, searchPattern),
        ilike(taxCalculations.customerId, searchPattern)
      )
    );
  }

  // Fetch tax calculations with email status via LEFT JOIN
  let query = db
    .select({
      id: taxCalculations.id,
      jobId: taxCalculations.jobId,
      type: taxCalculations.type,
      customerId: taxCalculations.customerId,
      email: taxCalculations.email,
      name: taxCalculations.name,
      taxYear: taxCalculations.taxYear,
      totalPaid: taxCalculations.totalPaid,
      eligibleAmount: taxCalculations.eligibleAmount,
      calculatedCredit: taxCalculations.calculatedCredit,
      details: taxCalculations.details,
      createdAt: taxCalculations.createdAt,
      emailStatus: emails.status,
    })
    .from(taxCalculations)
    .leftJoin(emails, eq(taxCalculations.id, emails.taxCalculationId))
    .orderBy(desc(taxCalculations.createdAt));

  if (whereConditions.length > 0) {
    query = query.where(whereConditions.length === 1 ? whereConditions[0] : undefined) as any;
  }

  const calcsData = await query.limit(PAGE_SIZE).offset(offset);

  // Get total count for pagination
  let countQuery = db.select({ value: sql<number>`count(*)::int` }).from(taxCalculations);

  if (whereConditions.length > 0) {
    countQuery = countQuery.where(whereConditions.length === 1 ? whereConditions[0] : undefined) as any;
  }

  const [{ value: totalCount }] = await countQuery;

  const duration = Date.now() - startTime;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  return (
    <div className="bg-white/30 p-8 shadow-xl ring-1 ring-gray-900/5 rounded-lg backdrop-blur-lg w-full mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold">Tax Calculations</h2>
          <p className="text-sm text-gray-500">
            Showing {calcsData.length} of {totalCount} calculations (fetched in{" "}
            {duration}ms)
          </p>
        </div>
        <SetupEmailsButton />
      </div>

      {calcsData.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          No tax calculations found.
          {(jobId || search) && " Try adjusting your filters."}
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-900/10">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Customer
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Email
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Customer ID
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Tax Year
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Total Paid
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Eligible
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Credit
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Job ID
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Email Status
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Created
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-900/5">
                {calcsData.map((calc) => (
                  <TaxCalcDetailsRow key={calc.id} calculation={calc} />
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <PaginationControls
              currentPage={currentPage}
              totalPages={totalPages}
            />
          )}
        </>
      )}
    </div>
  );
}
