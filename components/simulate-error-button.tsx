"use client";

import { useTransition, useState } from "react";
import { simulateJobError } from "@/app/actions/jobs";

export function SimulateErrorButton() {
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleSimulateError = () => {
    setMessage(null);
    startTransition(async () => {
      const result = await simulateJobError(2025);

      if (result.success && result.job) {
        setMessage({
          type: "success",
          text: `Failed job created! Error: "${result.job.errorMessage}"`,
        });
      } else {
        setMessage({
          type: "error",
          text: result.error || "Failed to simulate error",
        });
      }
    });
  };

  return (
    <div className="flex flex-col gap-4">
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

      {message && (
        <div
          className={`
            p-4 rounded-lg text-sm
            ${
              message.type === "success"
                ? "bg-orange-50 text-orange-800 border border-orange-200"
                : "bg-red-50 text-red-800 border border-red-200"
            }
          `}
        >
          {message.text}
        </div>
      )}
    </div>
  );
}
