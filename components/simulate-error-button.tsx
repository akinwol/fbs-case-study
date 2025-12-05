"use client";

import { useTransition } from "react";
import { simulateJobError } from "@/app/actions/jobs";
import { toast } from "sonner";

export function SimulateErrorButton() {
  const [isPending, startTransition] = useTransition();

  const handleSimulateError = () => {
    startTransition(async () => {
      const result = await simulateJobError(2025);

      if (result.success && result.job) {
        toast.success("Failed job created!", {
          description: `Error: "${result.job.errorMessage}"`,
        });
      } else {
        toast.error("Failed to simulate error", {
          description: result.error || "An unknown error occurred",
        });
      }
    });
  };

  return (
    <button
      onClick={handleSimulateError}
      disabled={isPending}
      className={`
        px-6 py-3 rounded-lg font-medium transition-all
        ${
          isPending
            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
            : "bg-red-600 text-white hover:bg-red-700 active:bg-red-800"
        }
      `}
    >
      {isPending ? "Simulating Error..." : "Simulate Job Error"}
    </button>
  );
}
