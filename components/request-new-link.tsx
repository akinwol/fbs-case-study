"use client";

import { useTransition } from "react";
import { requestNewLink } from "@/app/actions/tokens";
import { toast } from "sonner";

interface RequestNewLinkProps {
  email: string;
  oldToken: string;
  patientName: string;
}

export default function RequestNewLink({
  email,
  oldToken,
  patientName,
}: RequestNewLinkProps) {
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    startTransition(async () => {
      const result = await requestNewLink(email, oldToken);

      if (result.success) {
        toast.success("New link sent!", {
          description: `Check ${email} for your new secure link`,
        });
      } else {
        toast.error("Failed to send new link", {
          description: result.error || "Please try again",
        });
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Email Address
        </label>
        <div className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-700">
          {email}
        </div>
        <p className="mt-1 text-xs text-gray-500">
          A new secure link will be sent to this email address
        </p>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className={`w-full px-6 py-3 rounded-lg font-medium transition-all ${
          isPending
            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
            : "bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800"
        }`}
      >
        {isPending ? "Sending..." : "Request New Link"}
      </button>
    </form>
  );
}
