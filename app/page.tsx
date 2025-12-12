import { Suspense } from "react";
import JobsTable from "@/components/jobs-table";
import { GenericTableSkeleton } from "@/components/generic-table-skeleton";

export const dynamic = "force-dynamic";

interface HomeProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function Home({ searchParams }: HomeProps) {
  const { page } = await searchParams;

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="w-full">
        <Suspense fallback={<GenericTableSkeleton rows={5} columns={7} />}>
          <JobsTable page={page} />
        </Suspense>
      </div>
    </main>
  );
}
