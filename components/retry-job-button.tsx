"use client";

import { useTransition } from "react";
import { createJob } from "@/app/actions/jobs";
import { toast } from "sonner";

interface RetryJobButtonProps {
  jobId: string;
  taxYear: number;
}

export function RetryJobButton({ jobId, taxYear }: RetryJobButtonProps) {
  const [isPending, startTransition] = useTransition();

  const handleRetry = () => {
    startTransition(async () => {
      const result = await createJob(taxYear, jobId);

      if (result.success) {
        toast.success("Job retried successfully!", {
          description: `Job ID: ${jobId.slice(0, 8)}...`,
        });
      } else {
        toast.error("Failed to retry job", {
          description: result.error || "An unknown error occurred",
        });
      }
    });
  };

  return (
    <button
      onClick={handleRetry}
      disabled={isPending}
      className={`
        px-3 py-1 text-sm rounded-md font-medium transition-all
        ${
          isPending
            ? "bg-gray-100 text-gray-400 cursor-not-allowed"
            : "bg-green-600 text-white hover:bg-green-700"
        }
      `}
    >
      {isPending ? "Retrying..." : "Retry"}
    </button>
  );
}
