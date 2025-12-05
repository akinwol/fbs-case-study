import { Suspense } from "react";
import JobsTable from "@/components/jobs-table";
import TablePlaceholder from "@/components/table-placeholder";

export const dynamic = "force-dynamic";

interface HomeProps {
  searchParams: { page?: string };
}

export default function Home({ searchParams }: HomeProps) {
  return (
    <main className="container mx-auto px-4 py-8">
      <div className="w-full">
        <Suspense fallback={<TablePlaceholder />}>
          <JobsTable page={searchParams.page} />
        </Suspense>
      </div>
    </main>
  );
}
