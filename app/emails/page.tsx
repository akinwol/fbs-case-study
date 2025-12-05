import { Suspense } from "react";
import EmailsTable from "@/components/emails-table";
import EmailFilters from "@/components/email-filters";

export const dynamic = "force-dynamic";

interface EmailsPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function EmailsPage({ searchParams }: EmailsPageProps) {
  const params = await searchParams;
  const page =
    typeof params.page === "string" ? params.page : undefined;
  const status =
    typeof params.status === "string" ? params.status : undefined;

  return (
    <main className="container mx-auto px-4 py-8">
      <EmailFilters />
      <Suspense
        fallback={
          <div className="bg-white/30 p-12 shadow-xl ring-1 ring-gray-900/5 rounded-lg backdrop-blur-lg text-center">
            <p className="text-gray-600">Loading email records...</p>
          </div>
        }
      >
        <EmailsTable page={page} status={status} />
      </Suspense>
    </main>
  );
}
