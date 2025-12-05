"use client";

import { useTransition } from "react";
import { createPendingEmails } from "@/app/actions/emails";
import { toast } from "sonner";

export function SetupEmailsButton() {
  const [isPending, startTransition] = useTransition();

  const handleSetupEmails = () => {
    startTransition(async () => {
      const result = await createPendingEmails();

      if (result.success) {
        if (result.count === 0) {
          toast.info(result.message);
        } else {
          toast.success(result.message, {
            description: `${result.count} email records created and ready to send`,
          });
        }
      } else {
        toast.error("Failed to setup emails", {
          description: result.error || "An unknown error occurred",
        });
      }
    });
  };

  return (
    <button
      onClick={handleSetupEmails}
      disabled={isPending}
      className={`
        px-4 py-2 rounded-lg font-medium transition-all text-sm
        ${
          isPending
            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
            : "bg-purple-600 text-white hover:bg-purple-700 active:bg-purple-800"
        }
      `}
    >
      {isPending ? "Setting Up..." : "Setup Emails"}
    </button>
  );
}
