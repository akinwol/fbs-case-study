"use client";

import { useTransition, useState } from "react";
import { createJob } from "@/app/actions/jobs";

interface RetryJobButtonProps {
  jobId: string;
  taxYear: number;
}

export function RetryJobButton({ jobId, taxYear }: RetryJobButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  const handleRetry = () => {
    setMessage(null);
    startTransition(async () => {
      const result = await createJob(taxYear, jobId);

      if (result.success) {
        setMessage("Job retried successfully!");
      } else {
        setMessage(result.error || "Failed to retry job");
      }
    });
  };

  return (
    <div className="flex flex-col gap-2">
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

      {message && (
        <div className="text-xs text-green-700">{message}</div>
      )}
    </div>
  );
}
