import { Suspense } from "react";
import TaxCalculationsTable from "@/components/tax-calculations-table";
import TaxCalcFilters from "@/components/tax-calc-filters";
import TablePlaceholder from "@/components/table-placeholder";

export const dynamic = "force-dynamic";

interface CalculationsPageProps {
  searchParams: {
    page?: string;
    jobId?: string;
    search?: string;
  };
}

export default function CalculationsPage({
  searchParams,
}: CalculationsPageProps) {
  return (
    <main className="container mx-auto px-4 py-8">
      <div className="w-full space-y-6">
        <TaxCalcFilters />

        <Suspense fallback={<TablePlaceholder />}>
          <TaxCalculationsTable
            page={searchParams.page}
            jobId={searchParams.jobId}
            search={searchParams.search}
          />
        </Suspense>
      </div>
    </main>
  );
}
