"use client";

import { useTransition } from "react";
import { sendPendingEmails } from "@/app/actions/emails";
import { toast } from "sonner";

export function SendPendingEmailsButton() {
  const [isPending, startTransition] = useTransition();

  const handleSendEmails = () => {
    startTransition(async () => {
      const result = await sendPendingEmails();
      if (result.success) {
        if (result.sentCount === 0 && result.failedCount === 0) {
          toast.info(result.message);
        } else {
          toast.success(result.message, {
            description:
              result?.failedCount && result.failedCount > 0
                ? `${result.sentCount} sent, ${result.failedCount} failed`
                : `Successfully sent ${result.sentCount} emails`,
          });
        }
      } else {
        toast.error("Failed to send emails", {
          description: result.error || "An unknown error occurred",
        });
      }
    });
  };

  return (
    <button
      onClick={handleSendEmails}
      disabled={isPending}
      className={`
        px-4 py-2 rounded-lg font-medium transition-all text-sm
        ${
          isPending
            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
            : "bg-green-600 text-white hover:bg-green-700 active:bg-green-800"
        }
      `}
    >
      {isPending ? "Sending..." : "Send Pending Emails"}
    </button>
  );
}
