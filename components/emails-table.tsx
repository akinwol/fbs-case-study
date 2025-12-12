import PaginationControls from "./pagination-controls";
import EmailRow from "./email-row";
import { SendPendingEmailsButton } from "./send-pending-emails-button";
import { appConfig } from "@/lib/config";
import { getEmails } from "@/lib/data";

const PAGE_SIZE = appConfig.pagination.defaultPageSize;

interface EmailsTableProps {
  page?: string;
  status?: string;
}

export default async function EmailsTable({
  page = "1",
  status,
}: EmailsTableProps) {
  const currentPage = Math.max(1, parseInt(page) || 1);

  const startTime = Date.now();

  // Fetch emails using data access layer
  const {
    data: emailsData,
    totalCount,
    totalPages,
    pendingCount,
  } = await getEmails({
    page: currentPage,
    pageSize: PAGE_SIZE,
    status,
  });

  const duration = Date.now() - startTime;

  return (
    <div className="bg-white/30 p-8 shadow-xl ring-1 ring-gray-900/5 rounded-lg backdrop-blur-lg w-full mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold">Email Records</h2>
          <p className="text-sm text-gray-500">
            Showing {emailsData.length} of {totalCount} emails (fetched in{" "}
            {duration}ms)
            {pendingCount > 0 && ` • ${pendingCount} pending`}
          </p>
        </div>
        {pendingCount > 0 && <SendPendingEmailsButton />}
      </div>

      {emailsData.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          No email records found.
          {status && " Try adjusting your filters."}
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-900/10">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Recipient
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
                    Credit
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Status
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Sent At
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
                {emailsData.map((email) => (
                  <EmailRow key={email.id} email={email} />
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
