import { Suspense } from "react";
import EmailsTable from "@/components/emails-table";
import EmailFilters from "@/components/email-filters";
import { GenericTableSkeleton } from "@/components/generic-table-skeleton";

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
      <Suspense fallback={<GenericTableSkeleton rows={10} columns={9} />}>
        <EmailsTable page={page} status={status} />
      </Suspense>
    </main>
  );
}
