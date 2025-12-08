import { Suspense } from "react";
import JobsTable from "@/components/jobs-table";
import { GenericTableSkeleton } from "@/components/generic-table-skeleton";

export const dynamic = "force-dynamic";

interface HomeProps {
  searchParams: { page?: string };
}

export default function Home({ searchParams }: HomeProps) {
  return (
    <main className="container mx-auto px-4 py-8">
      <div className="w-full">
        <Suspense fallback={<GenericTableSkeleton rows={5} columns={7} />}>
          <JobsTable page={searchParams.page} />
        </Suspense>
      </div>
    </main>
  );
}
