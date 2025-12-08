import { db } from "@/lib/drizzle";
import { jobs } from "@/lib/schema";
import { timeAgo } from "@/lib/utils";
import { desc, sql } from "drizzle-orm";
import PaginationControls from "./pagination-controls";
import { RetryJobButton } from "./retry-job-button";
import Link from "next/link";

const PAGE_SIZE = 5;

interface JobsTableProps {
  page?: string;
}

export default async function JobsTable({ page = "1" }: JobsTableProps) {
  const currentPage = Math.max(1, parseInt(page) || 1);
  const offset = (currentPage - 1) * PAGE_SIZE;

  const startTime = Date.now();

  // Fetch jobs with pagination
  const jobsData = await db
    .select()
    .from(jobs)
    .orderBy(desc(jobs.createdAt))
    .limit(PAGE_SIZE)
    .offset(offset);

  // Get total count for pagination
  const [{ value: totalCount }] = await db
    .select({ value: sql<number>`count(*)::int` })
    .from(jobs);

  const duration = Date.now() - startTime;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  // Status badge styling
  const getStatusBadge = (status: string | null) => {
    if (!status) return null;

    const styles = {
      processing: "bg-blue-100 text-blue-800",
      completed: "bg-green-100 text-green-800",
      failed: "bg-red-100 text-red-800",
    };

    return (
      <span
        className={`px-2 py-1 text-xs font-medium rounded-full ${
          styles[status as keyof typeof styles] || "bg-gray-100 text-gray-800"
        }`}
      >
        {status}
      </span>
    );
  };

  return (
    <div className="bg-white/30 p-8 shadow-xl ring-1 ring-gray-900/5 rounded-lg backdrop-blur-lg w-full max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold">OFTTC Jobs</h2>
          <p className="text-sm text-gray-500">
            Showing {jobsData.length} of {totalCount} jobs (fetched in{" "}
            {duration}ms)
          </p>
        </div>
      </div>

      {jobsData.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          No jobs found. Create your first job to get started.
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-900/10">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Job ID
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Tax Year
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Status
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Progress
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Created
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Completed
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-900/5">
                {jobsData.map((job) => (
                  <tr
                    key={job.id}
                    className="hover:bg-white/20 transition-colors"
                  >
                    <td className="py-3 px-4 text-sm font-mono text-gray-600">
                      {job.id.slice(0, 8)}...
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-900">
                      {job.taxYear}
                    </td>
                    <td className="py-3 px-4 text-sm">
                      <div className="flex flex-col gap-1">
                        {getStatusBadge(job.status)}
                        {job.status === "failed" && job.errorMessage && (
                          <span className="text-xs text-red-600 italic">
                            {job.errorMessage}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-900">
                      {job.processedCount ?? 0} / {job.totalCustomers ?? 0}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-500">
                      {job.createdAt && timeAgo(job.createdAt)}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-500">
                      {job.completedAt ? timeAgo(job.completedAt) : "-"}
                    </td>
                    <td className="py-3 px-4 text-sm">
                      <div className="flex gap-2">
                        {job.status === "failed" && (
                          <RetryJobButton
                            jobId={job.id}
                            taxYear={job.taxYear}
                          />
                        )}
                        {job.status === "completed" &&
                          job.processedCount &&
                          job.processedCount > 0 && (
                            <Link
                              href={`/calculations?jobId=${job.id}`}
                              className="px-3 py-1 text-xs rounded-md font-medium transition-colors bg-blue-600 text-white hover:bg-blue-700"
                            >
                              View {job.processedCount} Calcs →
                            </Link>
                          )}
                      </div>
                    </td>
                  </tr>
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
